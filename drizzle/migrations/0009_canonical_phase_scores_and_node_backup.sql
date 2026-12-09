CREATE TABLE public.zz_node_backup_20261209_catch AS SELECT * FROM public.athlete_lab_nodes WHERE position = 'WR';
GRANT ALL ON public.zz_node_backup_20261209_catch TO service_role;
ALTER TABLE public.zz_node_backup_20261209_catch ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.athlete_lab_results ADD COLUMN canonical_phase_scores jsonb;
COMMENT ON COLUMN public.athlete_lab_results.canonical_phase_scores IS 'Additive phase-name mapping to release/stem/break/catch, weighted by active metric weight; unscored keys omitted.';