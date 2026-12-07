ALTER TABLE public.calibration_clips ADD COLUMN reference_speeds jsonb;

COMMENT ON COLUMN public.calibration_clips.reference_speeds IS 'Coach-measured reference speeds (mph) for validation diagnostics only. Never used for scoring. Shape: {unit, source, coach_range_mph:{min,max}, speeds:{top|release|stem|out_of_break|after_turn: number}}';

UPDATE public.calibration_clips SET reference_speeds = jsonb_build_object(
  'unit', 'mph', 'source', 'coach_measured', 'coach_range_mph', jsonb_build_object('min', 8, 'max', 12), 'speeds', v.speeds)
FROM (VALUES
  ('eb58f793-49fd-4de2-95e7-a22ce0a1a37d'::uuid, '{"top":12,"release":6}'::jsonb),
  ('498dc5e9-8910-492f-919d-4e0ef34cf9b4'::uuid, '{"after_turn":12,"stem":8}'::jsonb),
  ('932b91df-48e8-4d2e-8640-b2182d2a1b6c'::uuid, '{"top":10,"out_of_break":8}'::jsonb),
  ('0ea0a41b-4496-453d-ba55-e1949bb2b570'::uuid, '{"top":11,"out_of_break":8}'::jsonb),
  ('df3391ed-cbdb-4f61-b5bf-95edd78cd2b9'::uuid, '{"top":11,"out_of_break":9}'::jsonb),
  ('1178b1f1-18be-4f7f-8552-ce2ce5920d49'::uuid, '{"top":11,"out_of_break":5}'::jsonb),
  ('22ef8c45-5393-4fd0-89be-39fc3ea112b5'::uuid, '{"top":12,"out_of_break":11}'::jsonb),
  ('c4618525-8756-4eb1-aded-475031989f99'::uuid, '{"top":12,"out_of_break":10}'::jsonb),
  ('f9ccd82e-15bf-471b-a7f5-a0ea57b09c42'::uuid, '{"top":11,"out_of_break":9}'::jsonb),
  ('567a18c8-5fb0-4098-9f87-a349413bf47d'::uuid, '{"top":11,"out_of_break":9}'::jsonb)
) AS v(id, speeds)
WHERE public.calibration_clips.id = v.id;