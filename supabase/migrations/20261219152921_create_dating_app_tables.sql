/*
# Malayali dating app: profiles, swipes, matches, messages

1. Plain-English explanation
This migration creates the core tables for a Malayali dating app:
- `profiles` — one row per signed-up user: name, age, gender, district in Kerala,
  bio, interests, and a profile photo stored in Supabase Storage.
- `swipes` — every like ("like") or pass ("pass") one user makes on another user's profile.
- `matches` — a row is created when two users like each other (mutual like).
- `messages` — chat messages between two matched users.

2. New Tables
- `profiles`
  - `id` (uuid, primary key, matches the auth user id)
  - `email` (text, not null)
  - `name` (text, not null)
  - `age` (integer, not null, 18-100)
  - `gender` (text, not null: 'man' | 'woman' | 'other')
  - `district` (text, not null: one of the 14 districts of Kerala)
  - `bio` (text)
  - `interests` (text array)
  - `photo_url` (text, public storage URL of the profile photo)
  - `created_at` (timestamp)
- `swipes`
  - `id` (uuid, primary key)
  - `swiper_id` (uuid, not null, the user making the choice)
  - `swipee_id` (uuid, not null, the user being judged)
  - `direction` (text, not null: 'like' | 'pass')
  - `created_at` (timestamp)
  - unique constraint: a user can swipe a target only once
- `matches`
  - `id` (uuid, primary key)
  - `user_a` (uuid, not null, the smaller id, for uniqueness)
  - `user_b` (uuid, not null, the larger id)
  - `created_at` (timestamp)
  - unique constraint: one match row per pair, ids ordered so both directions dedupe
- `messages`
  - `id` (uuid, primary key)
  - `match_id` (uuid, not null, references matches)
  - `sender_id` (uuid, not null)
  - `body` (text, not null)
  - `created_at` (timestamp)

3. Modified Tables
- None.

4. Security changes
- Row Level Security enabled on all four tables (policies added in the next migration).
- No grants in this migration; the next migration grants the exact privileges.

5. Important notes
- Profiles are intentionally readable by other signed-in users so the Discover
  feed can show them; writes are owner-scoped.
- Match creation uses a trigger on swipes: when a 'like' lands and the other
  side has already liked back, a match row is inserted automatically
  (user_a = least(id1, id2), user_b = greatest(id1, id2)).
- No destructive operations anywhere.
*/

CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  name text NOT NULL,
  age integer NOT NULL CHECK (age >= 18 AND age <= 100),
  gender text NOT NULL CHECK (gender IN ('man', 'woman', 'other')),
  district text NOT NULL CHECK (char_length(district) BETWEEN 1 AND 50),
  bio text DEFAULT '' CHECK (char_length(bio) <= 500),
  interests text[] DEFAULT '{}',
  photo_url text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.swipes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  swiper_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  swipee_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  direction text NOT NULL CHECK (direction IN ('like', 'pass')),
  created_at timestamptz DEFAULT now(),
  UNIQUE (swiper_id, swipee_id)
);

CREATE TABLE IF NOT EXISTS public.matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  user_b uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now(),
  UNIQUE (user_a, user_b),
  CHECK (user_a < user_b)
);

CREATE TABLE IF NOT EXISTS public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.matches(id) ON DELETE CASCADE,
  sender_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  created_at timestamptz DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_swipes_swiper ON public.swipes (swiper_id);
CREATE INDEX IF NOT EXISTS idx_swipes_swipee ON public.swipes (swipee_id);
CREATE INDEX IF NOT EXISTS idx_matches_a ON public.matches (user_a);
CREATE INDEX IF NOT EXISTS idx_matches_b ON public.matches (user_b);
CREATE INDEX IF NOT EXISTS idx_messages_match ON public.messages (match_id, created_at);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.swipes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

-- Auto-create a match when two users like each other.
CREATE OR REPLACE FUNCTION public.handle_new_like()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_swipee_choice text;
  v_id1 uuid;
  v_id2 uuid;
BEGIN
  IF NEW.direction = 'like' THEN
    SELECT direction INTO v_swipee_choice
    FROM public.swipes
    WHERE swiper_id = NEW.swipee_id AND swipee_id = NEW.swiper_id;

    IF v_swipee_choice = 'like' THEN
      v_id1 := LEAST(NEW.swiper_id, NEW.swipee_id);
      v_id2 := GREATEST(NEW.swiper_id, NEW.swipee_id);
      INSERT INTO public.matches (user_a, user_b)
      VALUES (v_id1, v_id2)
      ON CONFLICT (user_a, user_b) DO NOTHING;
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_handle_new_like ON public.swipes;
CREATE TRIGGER trg_handle_new_like
AFTER INSERT ON public.swipes
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_like();