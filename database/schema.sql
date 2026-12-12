-- TravelPlanner Supabase schema
-- Run this file in Supabase Dashboard -> SQL Editor -> New query.
-- It creates application tables and policies; it does not configure project keys
-- or migrate the local SQLite database.
-- Intended for a fresh Supabase project. If the previous schema was already run
-- in Supabase, use a migration rather than applying this over those tables.

-- User profile data is linked to Supabase Auth. Passwords belong in auth.users,
-- never in this application schema.

CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
    email TEXT,
    name TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_lower_uidx
    ON public.profiles (lower(email))
    WHERE email IS NOT NULL;

CREATE TABLE IF NOT EXISTS public.preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES public.profiles (id) ON DELETE CASCADE,
    theme TEXT NOT NULL DEFAULT 'light',
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    settings JSONB NOT NULL DEFAULT '{"notifications": true}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT preferences_settings_object CHECK (jsonb_typeof(settings) = 'object')
);

CREATE TABLE IF NOT EXISTS public.trips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
    destination TEXT NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT trips_valid_dates CHECK (end_date >= start_date),
    CONSTRAINT trips_preferences_object CHECK (jsonb_typeof(preferences) = 'object'),
    -- Supports a composite saved_places foreign key that keeps ownership aligned.
    CONSTRAINT trips_id_user_unique UNIQUE (id, user_id)
);

CREATE INDEX IF NOT EXISTS trips_user_created_idx
    ON public.trips (user_id, created_at DESC);

CREATE TABLE IF NOT EXISTS public.itineraries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL UNIQUE REFERENCES public.trips (id) ON DELETE CASCADE,
    destination TEXT NOT NULL,
    duration_days INTEGER NOT NULL CHECK (duration_days > 0),
    total_estimated_cost NUMERIC(12, 2) NOT NULL DEFAULT 0 CHECK (total_estimated_cost >= 0),
    itinerary_days JSONB NOT NULL DEFAULT '[]'::jsonb,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT itineraries_days_array CHECK (jsonb_typeof(itinerary_days) = 'array')
);

CREATE INDEX IF NOT EXISTS itineraries_created_idx
    ON public.itineraries (created_at DESC);

CREATE TABLE IF NOT EXISTS public.saved_places (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    trip_id UUID NOT NULL,
    user_id UUID NOT NULL,
    name TEXT NOT NULL,
    description TEXT NOT NULL DEFAULT '',
    location_type TEXT,
    latitude DOUBLE PRECISION CHECK (latitude IS NULL OR latitude BETWEEN -90 AND 90),
    longitude DOUBLE PRECISION CHECK (longitude IS NULL OR longitude BETWEEN -180 AND 180),
    estimated_cost NUMERIC(12, 2) CHECK (estimated_cost IS NULL OR estimated_cost >= 0),
    website TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT saved_places_trip_owner_fk
        FOREIGN KEY (trip_id, user_id)
        REFERENCES public.trips (id, user_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS saved_places_user_created_idx
    ON public.saved_places (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS saved_places_trip_idx
    ON public.saved_places (trip_id);

CREATE TABLE IF NOT EXISTS public.history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles (id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    entity_type TEXT,
    entity_id UUID,
    details JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT history_details_object CHECK (jsonb_typeof(details) = 'object')
);

CREATE INDEX IF NOT EXISTS history_user_created_idx
    ON public.history (user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS history_entity_idx
    ON public.history (entity_type, entity_id)
    WHERE entity_id IS NOT NULL;

-- Keep updated_at current on profile, preference, trip, and itinerary edits.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
    NEW.updated_at := now();
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
    BEFORE UPDATE ON public.profiles
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS preferences_set_updated_at ON public.preferences;
CREATE TRIGGER preferences_set_updated_at
    BEFORE UPDATE ON public.preferences
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS trips_set_updated_at ON public.trips;
CREATE TRIGGER trips_set_updated_at
    BEFORE UPDATE ON public.trips
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS itineraries_set_updated_at ON public.itineraries;
CREATE TRIGGER itineraries_set_updated_at
    BEFORE UPDATE ON public.itineraries
    FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- Create a profile and default preferences after a Supabase Auth signup.
CREATE OR REPLACE FUNCTION public.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
    profile_name TEXT;
BEGIN
    profile_name := COALESCE(
        NULLIF(NEW.raw_user_meta_data ->> 'name', ''),
        NULLIF(split_part(COALESCE(NEW.email, ''), '@', 1), ''),
        'Traveler'
    );

    INSERT INTO public.profiles (id, email, name)
    VALUES (NEW.id, NEW.email, profile_name)
    ON CONFLICT (id) DO UPDATE
        SET email = EXCLUDED.email,
            name = EXCLUDED.name;

    INSERT INTO public.preferences (user_id)
    VALUES (NEW.id)
    ON CONFLICT (user_id) DO NOTHING;

    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_auth_user();

-- Enable row-level security on every application table.
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trips ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_places ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.history ENABLE ROW LEVEL SECURITY;

-- Re-runnable policy declarations.
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;
CREATE POLICY profiles_select_own ON public.profiles
    FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
DROP POLICY IF EXISTS profiles_update_own ON public.profiles;
CREATE POLICY profiles_update_own ON public.profiles
    FOR UPDATE TO authenticated
    USING (id = (SELECT auth.uid()))
    WITH CHECK (id = (SELECT auth.uid()));

DROP POLICY IF EXISTS preferences_select_own ON public.preferences;
CREATE POLICY preferences_select_own ON public.preferences
    FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS preferences_insert_own ON public.preferences;
CREATE POLICY preferences_insert_own ON public.preferences
    FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS preferences_update_own ON public.preferences;
CREATE POLICY preferences_update_own ON public.preferences
    FOR UPDATE TO authenticated
    USING (user_id = (SELECT auth.uid()))
    WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS preferences_delete_own ON public.preferences;
CREATE POLICY preferences_delete_own ON public.preferences
    FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS trips_select_own ON public.trips;
CREATE POLICY trips_select_own ON public.trips
    FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS trips_insert_own ON public.trips;
CREATE POLICY trips_insert_own ON public.trips
    FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS trips_update_own ON public.trips;
CREATE POLICY trips_update_own ON public.trips
    FOR UPDATE TO authenticated
    USING (user_id = (SELECT auth.uid()))
    WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS trips_delete_own ON public.trips;
CREATE POLICY trips_delete_own ON public.trips
    FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS itineraries_select_owned_trip ON public.itineraries;
CREATE POLICY itineraries_select_owned_trip ON public.itineraries
    FOR SELECT TO authenticated
    USING (EXISTS (
        SELECT 1 FROM public.trips
        WHERE trips.id = itineraries.trip_id
          AND trips.user_id = (SELECT auth.uid())
    ));

DROP POLICY IF EXISTS saved_places_select_own ON public.saved_places;
CREATE POLICY saved_places_select_own ON public.saved_places
    FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS saved_places_insert_own ON public.saved_places;
CREATE POLICY saved_places_insert_own ON public.saved_places
    FOR INSERT TO authenticated WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS saved_places_update_own ON public.saved_places;
CREATE POLICY saved_places_update_own ON public.saved_places
    FOR UPDATE TO authenticated
    USING (user_id = (SELECT auth.uid()))
    WITH CHECK (user_id = (SELECT auth.uid()));
DROP POLICY IF EXISTS saved_places_delete_own ON public.saved_places;
CREATE POLICY saved_places_delete_own ON public.saved_places
    FOR DELETE TO authenticated USING (user_id = (SELECT auth.uid()));

DROP POLICY IF EXISTS history_select_own ON public.history;
CREATE POLICY history_select_own ON public.history
    FOR SELECT TO authenticated USING (user_id = (SELECT auth.uid()));

-- The browser can only access rows covered by the policies above.
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.preferences TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.trips TO authenticated;
GRANT SELECT ON public.itineraries TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.saved_places TO authenticated;
GRANT SELECT ON public.history TO authenticated;

NOTIFY pgrst, 'reload schema';
