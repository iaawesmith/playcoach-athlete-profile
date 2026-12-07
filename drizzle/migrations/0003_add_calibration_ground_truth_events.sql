ALTER TABLE public.calibration_clips
  ADD COLUMN ground_truth_events jsonb;

COMMENT ON COLUMN public.calibration_clips.ground_truth_events IS
  'Optional hand-labelled zero-based frame indices into the stored clip at 30 fps: {"snap": 10, "breaks": [46], "catch": 87}. breaks is ordered; an empty array means no break. Used only for calibration-library run anchoring and detector comparison.';

CREATE OR REPLACE FUNCTION public.validate_calibration_clip()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'public'
AS $$
DECLARE
  element jsonb;
  previous_frame integer := -1;
  current_frame integer;
BEGIN
  IF NEW.expected_calibration_source NOT IN ('dynamic','height_based','body_based','static','unknown') THEN
    RAISE EXCEPTION 'expected_calibration_source must be dynamic, height_based, body_based, static or unknown';
  END IF;
  IF NEW.camera_setup NOT IN ('tripod','handheld') THEN
    RAISE EXCEPTION 'camera_setup must be tripod or handheld';
  END IF;
  IF NEW.storage_path NOT LIKE 'calibration-library/%' THEN
    RAISE EXCEPTION 'storage_path must be under calibration-library/';
  END IF;
  IF NEW.ground_truth_events IS NOT NULL THEN
    IF jsonb_typeof(NEW.ground_truth_events) <> 'object'
      OR NOT (NEW.ground_truth_events ?& ARRAY['snap', 'breaks', 'catch'])
      OR jsonb_typeof(NEW.ground_truth_events->'snap') <> 'number'
      OR NEW.ground_truth_events->>'snap' !~ '^[0-9]+$'
      OR jsonb_typeof(NEW.ground_truth_events->'breaks') <> 'array'
      OR jsonb_typeof(NEW.ground_truth_events->'catch') NOT IN ('number', 'null')
      OR (jsonb_typeof(NEW.ground_truth_events->'catch') = 'number' AND NEW.ground_truth_events->>'catch' !~ '^[0-9]+$') THEN
      RAISE EXCEPTION 'ground_truth_events must contain non-negative integer snap/catch frames and an ordered breaks array';
    END IF;
    FOR element IN SELECT value FROM jsonb_array_elements(NEW.ground_truth_events->'breaks')
    LOOP
      IF jsonb_typeof(element) <> 'number' OR element::text !~ '^[0-9]+$' THEN
        RAISE EXCEPTION 'ground_truth_events break frames must be non-negative integers';
      END IF;
      current_frame := (element::text)::integer;
      IF current_frame <= previous_frame THEN
        RAISE EXCEPTION 'ground_truth_events break frames must be strictly increasing';
      END IF;
      previous_frame := current_frame;
    END LOOP;
  END IF;
  RETURN NEW;
END;
$$;

UPDATE public.calibration_clips SET ground_truth_events = '{"snap":10,"breaks":[46],"catch":87}'::jsonb WHERE id = '932b91df-48e8-4d2e-8640-b2182d2a1b6c' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":11,"breaks":[49],"catch":86}'::jsonb WHERE id = '0ea0a41b-4496-453d-ba55-e1949bb2b570' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":11,"breaks":[47],"catch":89}'::jsonb WHERE id = 'df3391ed-cbdb-4f61-b5bf-95edd78cd2b9' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":11,"breaks":[72],"catch":97}'::jsonb WHERE id = '1178b1f1-18be-4f7f-8552-ce2ce5920d49' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":8,"breaks":[74],"catch":112}'::jsonb WHERE id = 'f9ccd82e-15bf-471b-a7f5-a0ea57b09c42' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":10,"breaks":[54],"catch":116}'::jsonb WHERE id = '22ef8c45-5393-4fd0-89be-39fc3ea112b5' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":14,"breaks":[63],"catch":122}'::jsonb WHERE id = 'c4618525-8756-4eb1-aded-475031989f99' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":7,"breaks":[19,44],"catch":79}'::jsonb WHERE id = '567a18c8-5fb0-4098-9f87-a349413bf47d' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":37,"breaks":[80,110],"catch":182}'::jsonb WHERE id = '498dc5e9-8910-492f-919d-4e0ef34cf9b4' AND camera_angle = 'sideline';
UPDATE public.calibration_clips SET ground_truth_events = '{"snap":8,"breaks":[],"catch":100}'::jsonb WHERE id = 'eb58f793-49fd-4de2-95e7-a22ce0a1a37d' AND camera_angle = 'sideline';