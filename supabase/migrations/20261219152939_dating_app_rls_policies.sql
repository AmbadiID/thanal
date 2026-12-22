/*
# RLS policies and grants for dating app tables

1. Plain-English explanation
This migration locks down the four app tables with Row Level Security and
grants exactly the privileges the app needs:

- `profiles`: every signed-in user can read all profiles (needed for the
  Discover feed). Each user can insert and update only their own profile.
- `swipes`: each user can read swipes that concern them (their own outgoing
  swipes, or swipes made on them), and insert only their own swipes.
- `matches`: each user can read only matches they are part of.
- `messages`: each user can read and send messages only in matches they
  belong to.

2. Modified Tables
- `profiles`, `swipes`, `matches`, `messages` — policies + grants only.

3. Security changes
- RLS policies for the `authenticated` role on all four tables.
- Grants to `authenticated` only; `anon` gets nothing (the app requires sign-in).
- `service_role` granted read/write for administrative/trigger contexts.
- The `handle_new_like` trigger function is SECURITY DEFINER; EXECUTE is
  revoked from the public so it can only fire through the trigger.

4. Important notes
- No anon policies: the app requires sign-in, so the anon-key client never
  needs direct table access before authentication.
- Message INSERT is owner-checked by sender_id; match membership is checked
  through the matches table.
*/

-- ============ PROFILES ============
GRANT SELECT, INSERT, UPDATE ON public.profiles TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.swipes TO authenticated;
GRANT SELECT ON public.matches TO authenticated;
GRANT SELECT, INSERT ON public.messages TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.swipes TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.matches TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.messages TO service_role;

REVOKE EXECUTE ON FUNCTION public.handle_new_like() FROM PUBLIC, anon, authenticated;

DROP POLICY IF EXISTS "profiles_select_authenticated" ON public.profiles;
CREATE POLICY "profiles_select_authenticated"
ON public.profiles FOR SELECT
TO authenticated
USING (true);

DROP POLICY IF EXISTS "profiles_insert_own" ON public.profiles;
CREATE POLICY "profiles_insert_own"
ON public.profiles FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own"
ON public.profiles FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- ============ SWIPES ============
DROP POLICY IF EXISTS "swipes_select_own_or_on_me" ON public.swipes;
CREATE POLICY "swipes_select_own_or_on_me"
ON public.swipes FOR SELECT
TO authenticated
USING (auth.uid() = swiper_id OR auth.uid() = swipee_id);

DROP POLICY IF EXISTS "swipes_insert_own" ON public.swipes;
CREATE POLICY "swipes_insert_own"
ON public.swipes FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = swiper_id);

-- ============ MATCHES ============
DROP POLICY IF EXISTS "matches_select_own" ON public.matches;
CREATE POLICY "matches_select_own"
ON public.matches FOR SELECT
TO authenticated
USING (auth.uid() = user_a OR auth.uid() = user_b);

-- ============ MESSAGES ============
DROP POLICY IF EXISTS "messages_select_own_matches" ON public.messages;
CREATE POLICY "messages_select_own_matches"
ON public.messages FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.matches m
    WHERE m.id = match_id
      AND (m.user_a = auth.uid() OR m.user_b = auth.uid())
  )
);

DROP POLICY IF EXISTS "messages_insert_own_matches" ON public.messages;
CREATE POLICY "messages_insert_own_matches"
ON public.messages FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = sender_id
  AND EXISTS (
    SELECT 1 FROM public.matches m
    WHERE m.id = match_id
      AND (m.user_a = auth.uid() OR m.user_b = auth.uid())
  )
);