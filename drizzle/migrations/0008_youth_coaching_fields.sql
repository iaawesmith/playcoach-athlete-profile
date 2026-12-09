CREATE TABLE public.zz_results_backup_20261209 AS SELECT * FROM public.athlete_lab_results;
GRANT ALL ON public.zz_results_backup_20261209 TO service_role;
ALTER TABLE public.zz_results_backup_20261209 ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.athlete_lab_results
  ADD COLUMN strengths jsonb,
  ADD COLUMN improvements jsonb,
  ADD COLUMN drills jsonb,
  ADD COLUMN coach_message text,
  ADD COLUMN phase_names jsonb;
COMMENT ON COLUMN public.athlete_lab_results.phase_names IS 'Phase UUID -> phase name, parallel to phase_scores keys';