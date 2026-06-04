-- Exécutez ce script dans le SQL Editor de Supabase pour corriger l'erreur d'insertion

-- 1. Autoriser l'insertion (INSERT) pour les utilisateurs authentifiés sur la table offerings
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.offerings;
CREATE POLICY "Enable insert for authenticated users" 
ON public.offerings 
FOR INSERT 
WITH CHECK ( auth.uid() IS NOT NULL );

-- (Optionnel) S'assurer que la même règle existe pour les autres tables si nécessaire
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.evang;
CREATE POLICY "Enable insert for authenticated users" 
ON public.evang 
FOR INSERT 
WITH CHECK ( auth.uid() IS NOT NULL );

DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.group_reports;
CREATE POLICY "Enable insert for authenticated users" 
ON public.group_reports 
FOR INSERT 
WITH CHECK ( auth.uid() IS NOT NULL );

DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.notifs;
CREATE POLICY "Enable insert for authenticated users" 
ON public.notifs 
FOR INSERT 
WITH CHECK ( auth.uid() IS NOT NULL );
