import { initializeApp, cert } from 'npm:firebase-admin/app';
import { getMessaging } from 'npm:firebase-admin/messaging';
import { createClient } from 'npm:@supabase/supabase-js';

const serviceAccount = JSON.parse(Deno.env.get('FIREBASE_SERVICE_ACCOUNT') || '{}');
initializeApp({ credential: cert(serviceAccount) });

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
);

// Rôles qui ne reçoivent PAS les messages "faithful_only"
const ADMIN_ROLES = ["admin_financier", "admin_secretariat", "super_admin"];

const buildMessage = (token: string, body: string) => ({
  notification: {
    title: "🔔 VLR Manager",
    body,
  },
  android: { priority: 'high' as const },
  apns: {
    payload: { aps: { sound: 'default', badge: 1 } },
  },
  token,
});

Deno.serve(async (req) => {
  try {
    const payload = await req.json();
    const record = payload.record;

    if (!record || !record.message) {
      return new Response('Données manquantes', { status: 400 });
    }

    const messaging = getMessaging();

    // ─────────────────────────────────────────────────────────────
    // CAS 1 : Message diffusé à tous (envoi depuis le PC / appli)
    // --------------------------------------------------------------------------------------------------------------------
    if (!record.userId || record.userId === 'all') {
      // Récupère tous les profils du même QG qui ont un push_token
      const { data: profiles, error } = await supabase
        .from('profiles')
        .select('id, push_token, role')
        .eq('qg', record.qg)
        .not('push_token', 'is', null);

      if (error) {
        console.error('Erreur récupération profils:', error);
        return new Response(JSON.stringify({ error: error.message }), { status: 500 });
      }

      if (!profiles || profiles.length === 0) {
        return new Response('Aucun token enregistré dans ce QG', { status: 200 });
      }

      // Filtre : si le message est "faithful_only", on exclut les admins
      const rawTargets = profiles.filter(p => {
        if (!p.push_token) return false;
        if (record.recipientType === 'faithful_only' && ADMIN_ROLES.includes(p.role)) return false;
        return true;
      });

      // Dédoublonnage des tokens (si un même téléphone s'est connecté à plusieurs comptes)
      const seenTokens = new Set<string>();
      const targets = rawTargets.filter(p => {
        if (seenTokens.has(p.push_token)) return false;
        seenTokens.add(p.push_token);
        return true;
      });

      if (targets.length === 0) {
        return new Response('Aucun destinataire éligible', { status: 200 });
      }

      // Envoi en parallèle (Promise.allSettled pour ne pas bloquer sur un token invalide)
      const results = await Promise.allSettled(
        targets.map(p => messaging.send(buildMessage(p.push_token, record.message)))
      );

      const succeeded = results.filter(r => r.status === 'fulfilled').length;
      const failed    = results.filter(r => r.status === 'rejected').length;

      console.log(`Push broadcast : ${succeeded} succès, ${failed} échec(s) sur ${targets.length} cibles`);
      return new Response(JSON.stringify({ success: true, sent: succeeded, failed }), { status: 200 });
    }

    // ─────────────────────────────────────────────────────────────
    // CAS 2 : Message ciblé vers un utilisateur précis
    // ─────────────────────────────────────────────────────────────
    const { data: profile, error } = await supabase
      .from('profiles')
      .select('push_token')
      .eq('id', record.userId)
      .single();

    if (error || !profile?.push_token) {
      console.log('Pas de token pour userId:', record.userId);
      return new Response('Aucun token pour cet utilisateur', { status: 200 });
    }

    await messaging.send(buildMessage(profile.push_token, record.message));
    return new Response(JSON.stringify({ success: true }), { status: 200 });

  } catch (error) {
    console.error('Erreur Push globale:', error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500 });
  }
});