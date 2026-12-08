ALTER TABLE public.calibration_clips ADD COLUMN break_steps integer[];
COMMENT ON COLUMN public.calibration_clips.break_steps IS 'Coach teaching step numbers, one-based from first post-snap foot strike. Ordered break list; hand-labelled ground_truth_events retain priority during validation.';
CREATE FUNCTION public.validate_break_steps() RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  IF NEW.break_steps IS NOT NULL AND EXISTS (SELECT 1 FROM unnest(NEW.break_steps) WITH ORDINALITY AS s(value, ord) WHERE value IS NULL OR value < 1 OR (ord > 1 AND value <= NEW.break_steps[ord::integer - 1])) THEN
    RAISE EXCEPTION 'break_steps must contain positive strictly increasing step numbers';
  END IF;
  RETURN NEW;
END;
$$;
CREATE TRIGGER validate_calibration_break_steps BEFORE INSERT OR UPDATE OF break_steps ON public.calibration_clips FOR EACH ROW EXECUTE FUNCTION public.validate_break_steps();
UPDATE public.calibration_clips c SET break_steps = v.steps FROM (VALUES
('932b91df-48e8-4d2e-8640-b2182d2a1b6c'::uuid, ARRAY[3]),
('0ea0a41b-4496-453d-ba55-e1949bb2b570'::uuid, ARRAY[5]),
('df3391ed-cbdb-4f61-b5bf-95edd78cd2b9'::uuid, ARRAY[5]),
('1178b1f1-18be-4f7f-8552-ce2ce5920d49'::uuid, ARRAY[8]),
('f9ccd82e-15bf-471b-a7f5-a0ea57b09c42'::uuid, ARRAY[8]),
('22ef8c45-5393-4fd0-89be-39fc3ea112b5'::uuid, ARRAY[8]),
('c4618525-8756-4eb1-aded-475031989f99'::uuid, ARRAY[8]),
('567a18c8-5fb0-4098-9f87-a349413bf47d'::uuid, ARRAY[1,3]),
('498dc5e9-8910-492f-919d-4e0ef34cf9b4'::uuid, ARRAY[4,7]),
('eb58f793-49fd-4de2-95e7-a22ce0a1a37d'::uuid, ARRAY[]::integer[])) AS v(id, steps) WHERE c.id = v.id;