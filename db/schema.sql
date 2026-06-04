-- ============================================================================
-- VLR MANAGER - SCRIPT DE RECONSTRUCTION COMPLÈTE DE LA BASE DE DONNÉES
-- Projet : EGLISE_GMS (Supabase ref: enmfptrzmqjofgetcxnr)
-- ============================================================================
-- INSTRUCTIONS :
--   1. Copiez CE SCRIPT ENTIER dans l'éditeur SQL de votre Supabase
--      (Dashboard → SQL Editor → New Query)
--   2. Exécutez-le (Run All)
--   3. Les tables seront créées avec toutes leurs politiques RLS
-- ============================================================================


-- ─────────────────────────────────────────────────────────────────────────────
-- ÉTAPE 0 : NETTOYAGE (au cas où certaines tables existent partiellement)
-- ─────────────────────────────────────────────────────────────────────────────
DROP TABLE IF EXISTS public.archives          CASCADE;
DROP TABLE IF EXISTS public.notifs            CASCADE;
DROP TABLE IF EXISTS public.active_categories CASCADE;
DROP TABLE IF EXISTS public.group_reports     CASCADE;
DROP TABLE IF EXISTS public.cult_reports      CASCADE;
DROP TABLE IF EXISTS public.evang             CASCADE;
DROP TABLE IF EXISTS public.members           CASCADE;
DROP TABLE IF EXISTS public.offerings         CASCADE;
DROP TABLE IF EXISTS public.profiles          CASCADE;
DROP TABLE IF EXISTS public.access_codes      CASCADE;


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 1 : profiles
-- Liée à auth.users (créée automatiquement par Supabase Auth au sign-up)
-- Colonnes : id, nom, role, qg, phone, groupe, push_token, created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  nom         TEXT,
  role        TEXT NOT NULL DEFAULT 'utilisateur'
                CHECK (role IN ('utilisateur','baptise','berger','admin_financier','admin_secretariat','super_admin','admin_national')),
  qg          TEXT NOT NULL DEFAULT 'Fès'
                CHECK (qg IN ('Fès','Rabat','Meknès','Casablanca','NATIONAL')),
  phone       TEXT,
  groupe      TEXT,                        -- Nom du PGFC (pour les bergers)
  push_token  TEXT,                        -- Token FCM pour les notifs push
  is_active   BOOLEAN DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Trigger : crée automatiquement un profil à chaque inscription Supabase Auth
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, nom, role, qg, phone, groupe)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data ->> 'nom',
    COALESCE(NEW.raw_user_meta_data ->> 'role', 'utilisateur'),
    COALESCE(NEW.raw_user_meta_data ->> 'qg', 'Fès'),
    NEW.raw_user_meta_data ->> 'phone',
    NEW.raw_user_meta_data ->> 'groupe'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture publique des profils"
  ON public.profiles FOR SELECT
  USING (true);

CREATE POLICY "Utilisateur modifie son profil"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Super admin modifie tout"
  ON public.profiles FOR UPDATE
  USING (
    (SELECT role FROM public.profiles WHERE id = auth.uid()) = 'super_admin'
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 2 : offerings (Offrandes)
-- Colonnes : id, qg, userId, type, montant, donateur, jour, semaine,
--            user_archived, admin_archived, created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.offerings (
  id             BIGSERIAL PRIMARY KEY,
  qg             TEXT NOT NULL,
  "userId"       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  type           TEXT NOT NULL,
  montant        NUMERIC(12, 2) DEFAULT 0,
  donateur       TEXT,                         -- Nom du donateur (optionnel)
  jour           TEXT,                         -- Ex: 'Mercredi', 'Dimanche'
  semaine        TEXT,                         -- Ex: 'S23-2026'
  "userName"     TEXT,
  "date"         TEXT,
  "isGroupe"     BOOLEAN,
  "groupeName"   TEXT,
  "isDimanche"   BOOLEAN,
  "dimType"      TEXT,
  "adminEntry"   BOOLEAN DEFAULT FALSE,
  "responsabilite" TEXT,
  user_archived        BOOLEAN DEFAULT FALSE,
  admin_archived       BOOLEAN DEFAULT FALSE,
  financier_archived   BOOLEAN DEFAULT FALSE,
  super_admin_archived BOOLEAN DEFAULT FALSE,
  created_at           TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.offerings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture offerings du même QG"
  ON public.offerings FOR SELECT
  USING (
    qg = (SELECT p.qg FROM public.profiles p WHERE p.id = auth.uid())
    OR
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'admin_national'))
  );

CREATE POLICY "Insertion offerings authentifiée"
  ON public.offerings FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Update offerings (admin ou propriétaire)"
  ON public.offerings FOR UPDATE
  USING (
    auth.uid() = "userId"
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_financier','super_admin')
    )
  );

CREATE POLICY "Suppression offerings (admin)"
  ON public.offerings FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_financier','super_admin')
    )
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 3 : evang (Évangélisations)
-- Colonnes : id, qg, userId, nom, semaine, ames_gagnees, personnes_touchees,
--            user_archived, admin_archived, created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.evang (
  id                 BIGSERIAL PRIMARY KEY,
  qg                 TEXT NOT NULL,
  "userId"           UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  nom                TEXT,                        -- Nom de l'évangéliste
  semaine            TEXT,                        -- Ex: 'S23-2026'
  ames_gagnees       INTEGER DEFAULT 0,
  personnes_touchees INTEGER DEFAULT 0,
  "userName"         TEXT,
  "date"             TEXT,
  "prenom"           TEXT,
  "tel"              TEXT,
  "nationalite"      TEXT,
  "lieuResidence"    TEXT,
  "lieuEvang"        TEXT,
  "a_confesse"       BOOLEAN DEFAULT FALSE,
  user_archived      BOOLEAN DEFAULT FALSE,
  admin_archived     BOOLEAN DEFAULT FALSE,
  created_at         TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.evang ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture evang du même QG"
  ON public.evang FOR SELECT
  USING (
    qg = (SELECT p.qg FROM public.profiles p WHERE p.id = auth.uid())
    OR
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'admin_national'))
  );

CREATE POLICY "Insertion evang authentifiée"
  ON public.evang FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Update evang (admin ou propriétaire)"
  ON public.evang FOR UPDATE
  USING (
    auth.uid() = "userId"
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );

CREATE POLICY "Suppression evang (admin)"
  ON public.evang FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 4 : members (Membres / Fidèles)
-- Colonnes : id, qg, userId, nom, phone, groupe, created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.members (
  id               BIGSERIAL PRIMARY KEY,
  qg               TEXT NOT NULL,
  "userId"         UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  nom              TEXT,
  phone            TEXT,
  groupe           TEXT,
  "prenom"         TEXT,
  "responsabilite" TEXT,
  "tel"            TEXT,
  "profession"     TEXT,
  "dateNaissance"  TEXT,
  "lieuResidence"  TEXT,
  created_at       TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture members du même QG"
  ON public.members FOR SELECT
  USING (
    qg = (SELECT p.qg FROM public.profiles p WHERE p.id = auth.uid())
    OR
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'admin_national'))
  );

CREATE POLICY "Insertion members authentifiée"
  ON public.members FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Update members (admin)"
  ON public.members FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );

CREATE POLICY "Suppression members (admin)"
  ON public.members FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 5 : notifs (Notifications)
-- Colonnes : id, qg, message, auteur, date, userId, recipientType,
--            admin_archived, created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.notifs (
  id              BIGSERIAL PRIMARY KEY,
  qg              TEXT NOT NULL,
  message         TEXT NOT NULL,
  auteur          TEXT,
  date            TEXT,                         -- Heure envoi (ex: '14:35')
  "userId"        TEXT DEFAULT 'all',           -- UUID spécifique ou 'all'
  "recipientType" TEXT DEFAULT 'all',           -- 'all', 'faithful_only', etc.
  admin_archived  BOOLEAN DEFAULT FALSE,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.notifs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture notifs du même QG ou personnelles"
  ON public.notifs FOR SELECT
  USING (
    qg = (SELECT p.qg FROM public.profiles p WHERE p.id = auth.uid())
    OR "userId" = auth.uid()::TEXT
    OR "userId" = 'all'
  );

CREATE POLICY "Insertion notifs (admin)"
  ON public.notifs FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_financier','admin_secretariat','super_admin')
    )
    OR auth.uid() IS NOT NULL  -- permet insertion pour le message de bienvenue
  );

CREATE POLICY "Update notifs (admin)"
  ON public.notifs FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_financier','admin_secretariat','super_admin')
    )
  );

CREATE POLICY "Suppression notifs (admin)"
  ON public.notifs FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_financier','admin_secretariat','super_admin')
    )
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 6 : active_categories (Catégories d'offrandes actives par QG)
-- Colonnes : id, qg, name, created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.active_categories (
  id         BIGSERIAL PRIMARY KEY,
  qg         TEXT NOT NULL,
  name       TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.active_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture categories du même QG"
  ON public.active_categories FOR SELECT
  USING (
    qg = (SELECT p.qg FROM public.profiles p WHERE p.id = auth.uid())
  );

CREATE POLICY "Gestion categories (admin financier)"
  ON public.active_categories FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_financier','super_admin')
    )
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 7 : group_reports (Rapports de culte des petits groupes PGFC)
-- Colonnes : id, qg, userId, berger, groupe, semaine,
--            nb_reguliers, nb_invites, nb_nouveaux, offrande_pgfc,
--            admin_archived, created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.group_reports (
  id             BIGSERIAL PRIMARY KEY,
  qg             TEXT NOT NULL,
  "userId"       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  berger         TEXT,
  groupe         TEXT,
  semaine        TEXT,
  nb_reguliers   INTEGER DEFAULT 0,
  nb_invites     INTEGER DEFAULT 0,
  nb_nouveaux    INTEGER DEFAULT 0,
  offrande_pgfc  NUMERIC(12, 2) DEFAULT 0,
  "userName"     TEXT,
  "groupeName"   TEXT,
  "date"         TEXT,
  "jour"         TEXT,
  "sujet"        TEXT,
  "presences"    INTEGER,
  "offrandes"    NUMERIC(12, 2),
  "nouvelles_personnes_details" JSONB,
  admin_archived BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.group_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture group_reports du même QG"
  ON public.group_reports FOR SELECT
  USING (
    qg = (SELECT p.qg FROM public.profiles p WHERE p.id = auth.uid())
    OR
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'admin_national'))
  );

CREATE POLICY "Insertion group_reports (berger ou admin)"
  ON public.group_reports FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Update group_reports (admin)"
  ON public.group_reports FOR UPDATE
  USING (
    auth.uid() = "userId"
    OR EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );

CREATE POLICY "Suppression group_reports (admin)"
  ON public.group_reports FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 8 : cult_reports (Rapports de culte principal / Culte 120)
-- Colonnes : id, qg, userId, semaine, nb_hommes, nb_femmes, nb_enfants,
--            nb_visiteurs, nb_convertis, offrande, admin_archived, created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.cult_reports (
  id             BIGSERIAL PRIMARY KEY,
  qg             TEXT NOT NULL,
  "userId"       UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  semaine        TEXT,
  nb_hommes      INTEGER DEFAULT 0,
  nb_femmes      INTEGER DEFAULT 0,
  nb_enfants     INTEGER DEFAULT 0,
  nb_visiteurs   INTEGER DEFAULT 0,
  nb_convertis   INTEGER DEFAULT 0,
  offrande       NUMERIC(12, 2) DEFAULT 0,
  admin_archived BOOLEAN DEFAULT FALSE,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.cult_reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture cult_reports du même QG"
  ON public.cult_reports FOR SELECT
  USING (
    qg = (SELECT p.qg FROM public.profiles p WHERE p.id = auth.uid())
    OR
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'admin_national'))
  );

CREATE POLICY "Insertion cult_reports (admin)"
  ON public.cult_reports FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );

CREATE POLICY "Update cult_reports (admin)"
  ON public.cult_reports FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );

CREATE POLICY "Suppression cult_reports (admin)"
  ON public.cult_reports FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_secretariat','super_admin')
    )
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 9 : archives
-- Colonnes : id, qg, type, periode, data (jsonb), created_at
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.archives (
  id         BIGSERIAL PRIMARY KEY,
  qg         TEXT NOT NULL,
  type       TEXT,                         -- 'finances' ou 'evangelisations'
  periode    TEXT,                         -- Ex: 'Semaine S23-2026' ou 'juin 2026'
  data       JSONB,                        -- Données archivées (structure variable)
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.archives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Lecture archives du même QG"
  ON public.archives FOR SELECT
  USING (
    qg = (SELECT p.qg FROM public.profiles p WHERE p.id = auth.uid())
    OR
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'admin_national'))
  );

CREATE POLICY "Insertion archives (admin)"
  ON public.archives FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_financier','admin_secretariat','super_admin')
    )
  );

CREATE POLICY "Suppression archives (admin)"
  ON public.archives FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role IN ('admin_financier','admin_secretariat','super_admin')
    )
  );


-- ─────────────────────────────────────────────────────────────────────────────
-- TABLE 10 : access_codes (Codes secrets d'accès par rôle et par QG)
-- ─────────────────────────────────────────────────────────────────────────────
CREATE TABLE public.access_codes (
  id         BIGSERIAL PRIMARY KEY,
  qg         TEXT NOT NULL,
  role       TEXT NOT NULL,
  code       TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(qg, role)
);

ALTER TABLE public.access_codes ENABLE ROW LEVEL SECURITY;

-- Tout le monde peut lire les codes (nécessaire pour la vérification à l'inscription)
CREATE POLICY "Lecture publique des codes d'accès"
  ON public.access_codes FOR SELECT
  USING (true);

-- Seul le Super Admin peut modifier les codes
CREATE POLICY "Modification des codes par Super Admin"
  ON public.access_codes FOR ALL
  USING (
    EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.role IN ('super_admin', 'admin_national'))
  );

-- Insertion des codes par défaut pour chaque QG
INSERT INTO public.access_codes (qg, role, code) VALUES
  ('Fès', 'berger', 'FES-BERGER-2026'),
  ('Fès', 'admin_financier', 'FES-FINANCE-2026'),
  ('Fès', 'admin_secretariat', 'FES-SECRETAIRE-2026'),
  ('Fès', 'super_admin', 'FES-SUPER_ADMIN-2026'),
  ('Rabat', 'berger', 'RABAT-BERGER-2026'),
  ('Rabat', 'admin_financier', 'RABAT-FINANCE-2026'),
  ('Rabat', 'admin_secretariat', 'RABAT-SECRETAIRE-2026'),
  ('Rabat', 'super_admin', 'RABAT-SUPER_ADMIN-2026'),
  ('Meknès', 'berger', 'MEKNES-BERGER-2026'),
  ('Meknès', 'admin_financier', 'MEKNES-FINANCE-2026'),
  ('Meknès', 'admin_secretariat', 'MEKNES-SECRETAIRE-2026'),
  ('Meknès', 'super_admin', 'MEKNES-SUPER_ADMIN-2026'),
  ('Casablanca', 'berger', 'CASA-BERGER-2026'),
  ('Casablanca', 'admin_financier', 'CASA-FINANCE-2026'),
  ('Casablanca', 'admin_secretariat', 'CASA-SECRETAIRE-2026'),
  ('Casablanca', 'super_admin', 'CASA-SUPER_ADMIN-2026');

-- ─────────────────────────────────────────────────────────────────────────────
-- ACTIVATION DES REALTIME SUBSCRIPTIONS (pour les WebSockets)
-- ─────────────────────────────────────────────────────────────────────────────
ALTER PUBLICATION supabase_realtime ADD TABLE public.offerings;
ALTER PUBLICATION supabase_realtime ADD TABLE public.evang;
ALTER PUBLICATION supabase_realtime ADD TABLE public.members;
ALTER PUBLICATION supabase_realtime ADD TABLE public.notifs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.group_reports;
ALTER PUBLICATION supabase_realtime ADD TABLE public.archives;


-- ─────────────────────────────────────────────────────────────────────────────
-- FIN DU SCRIPT
-- ─────────────────────────────────────────────────────────────────────────────
-- ✅ Tables créées : profiles, offerings, evang, members, notifs,
--                   active_categories, group_reports, cult_reports, archives
-- ✅ RLS activé sur toutes les tables
-- ✅ Trigger de création de profil automatique
-- ✅ Realtime activé sur les tables principales
-- ─────────────────────────────────────────────────────────────────────────────
-- ============================================================================
-- VLR MANAGER - FONCTIONS RPC (Transactions Sécurisées)
-- ============================================================================
-- Ce fichier contient les procédures stockées (RPC) pour garantir l'atomicité 
-- des opérations sensibles d'archivage. Copiez-collez ceci dans l'éditeur SQL Supabase.

-- 1. Archivage Sécurisé des Finances
CREATE OR REPLACE FUNCTION archive_and_update_finances(
  p_qg TEXT,
  p_role TEXT,
  p_periode TEXT,
  p_type_archive TEXT,
  p_data JSONB
) RETURNS void AS $$
BEGIN
  -- 1. Insérer l'archive
  INSERT INTO public.archives (qg, type, periode, data)
  VALUES (p_qg, 'finances', p_periode, p_data);

  -- 2. Mettre à jour les offrandes correspondantes (seulement si c'est un archivage mensuel)
  IF p_type_archive = 'mois' THEN
    IF p_role = 'admin_financier' THEN
      UPDATE public.offerings SET financier_archived = true WHERE qg = p_qg AND financier_archived = false;
    ELSIF p_role = 'super_admin' THEN
      UPDATE public.offerings SET super_admin_archived = true WHERE qg = p_qg AND super_admin_archived = false;
    ELSE
      UPDATE public.offerings SET admin_archived = true WHERE qg = p_qg AND admin_archived = false;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


-- 2. Archivage Sécurisé du Secrétariat
CREATE OR REPLACE FUNCTION archive_and_update_secretariat(
  p_qg TEXT,
  p_role TEXT,
  p_periode TEXT,
  p_type_archive TEXT,
  p_semaine TEXT,
  p_data JSONB
) RETURNS void AS $$
BEGIN
  -- 1. Insérer l'archive
  INSERT INTO public.archives (qg, type, periode, data)
  VALUES (p_qg, 'evangelisations', p_periode, p_data);

  -- 2. Mettre à jour les enregistrements
  IF p_type_archive = 'mois' THEN
    IF p_role = 'admin_secretariat' THEN
      UPDATE public.evang SET secretariat_archived = true WHERE qg = p_qg AND secretariat_archived = false;
      UPDATE public.group_reports SET secretariat_archived = true WHERE qg = p_qg AND secretariat_archived = false;
      UPDATE public.cult_reports SET secretariat_archived = true WHERE qg = p_qg AND secretariat_archived = false;
    ELSIF p_role = 'super_admin' THEN
      UPDATE public.evang SET super_admin_archived = true WHERE qg = p_qg AND super_admin_archived = false;
      UPDATE public.group_reports SET super_admin_archived = true WHERE qg = p_qg AND super_admin_archived = false;
      UPDATE public.cult_reports SET super_admin_archived = true WHERE qg = p_qg AND super_admin_archived = false;
    ELSE
      UPDATE public.evang SET admin_archived = true WHERE qg = p_qg AND admin_archived = false;
      UPDATE public.group_reports SET admin_archived = true WHERE qg = p_qg AND admin_archived = false;
      UPDATE public.cult_reports SET admin_archived = true WHERE qg = p_qg AND admin_archived = false;
    END IF;
  ELSE
    -- Archivage Semaine
    IF p_role = 'admin_secretariat' THEN
      UPDATE public.evang SET secretariat_archived = true WHERE qg = p_qg AND semaine = p_semaine AND secretariat_archived = false;
      UPDATE public.group_reports SET secretariat_archived = true WHERE qg = p_qg AND semaine = p_semaine AND secretariat_archived = false;
    ELSIF p_role = 'super_admin' THEN
      UPDATE public.evang SET super_admin_archived = true WHERE qg = p_qg AND semaine = p_semaine AND super_admin_archived = false;
      UPDATE public.group_reports SET super_admin_archived = true WHERE qg = p_qg AND semaine = p_semaine AND super_admin_archived = false;
    ELSE
      UPDATE public.evang SET admin_archived = true WHERE qg = p_qg AND semaine = p_semaine AND admin_archived = false;
      UPDATE public.group_reports SET admin_archived = true WHERE qg = p_qg AND semaine = p_semaine AND admin_archived = false;
    END IF;
  END IF;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
