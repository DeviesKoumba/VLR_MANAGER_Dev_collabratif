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
