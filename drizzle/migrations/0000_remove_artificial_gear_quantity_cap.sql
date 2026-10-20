CREATE OR REPLACE FUNCTION public.validate_profile_gear()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  k TEXT;
  n NUMERIC;
  out jsonb := '{}'::jsonb;
BEGIN
  IF NEW.gear IS NULL OR jsonb_typeof(NEW.gear) <> 'object' THEN
    NEW.gear := '{}'::jsonb;
  END IF;
  FOREACH k IN ARRAY ARRAY['heal_beacon','smoke_grenade','emp','flashbang','barricade','energy_shield'] LOOP
    BEGIN
      n := floor(COALESCE((NEW.gear->>k)::numeric, 0));
    EXCEPTION WHEN OTHERS THEN n := 0;
    END;
    IF n > 0 AND n <= 9007199254740991 THEN out := out || jsonb_build_object(k, n); END IF;
  END LOOP;
  NEW.gear := out;
  RETURN NEW;
END;
$$;