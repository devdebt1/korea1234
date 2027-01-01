-- A non-recursive, caller-scoped helper for active party access.
CREATE OR REPLACE FUNCTION public.can_access_party(_party_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT (select auth.uid()) IS NOT NULL AND (
    EXISTS (
      SELECT 1 FROM public.watch_parties wp
      WHERE wp.id = _party_id
        AND wp.host_id = (select auth.uid())
    )
    OR EXISTS (
      SELECT 1 FROM public.watch_party_participants p
      WHERE p.party_id = _party_id
        AND p.user_id = (select auth.uid())
        AND p.is_active = true
    )
  );
$function$;

REVOKE ALL ON FUNCTION public.can_access_party(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.can_access_party(uuid) TO authenticated;

-- Joining validates the invite code and creates or reactivates the caller's membership.
CREATE OR REPLACE FUNCTION public.join_watch_party(_invite_code text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  uid uuid := auth.uid();
  party public.watch_parties;
  active_count integer;
  existing_active boolean;
BEGIN
  IF uid IS NULL THEN
    RAISE EXCEPTION 'not authenticated';
  END IF;

  IF _invite_code IS NULL OR length(trim(_invite_code)) = 0 THEN
    RAISE EXCEPTION 'invite code required';
  END IF;

  SELECT * INTO party
  FROM public.watch_parties
  WHERE invite_code = trim(_invite_code)
    AND is_active = true;

  IF party.id IS NULL THEN
    RAISE EXCEPTION 'Invalid invite code';
  END IF;

  SELECT is_active INTO existing_active
  FROM public.watch_party_participants
  WHERE party_id = party.id AND user_id = uid;

  IF COALESCE(existing_active, false) THEN
    RETURN party.id;
  END IF;

  SELECT count(*) INTO active_count
  FROM public.watch_party_participants
  WHERE party_id = party.id AND is_active = true;

  IF active_count >= COALESCE(party.max_participants, 10) THEN
    RAISE EXCEPTION 'Party is full';
  END IF;

  INSERT INTO public.watch_party_participants (party_id, user_id, is_active)
  VALUES (party.id, uid, true)
  ON CONFLICT (party_id, user_id) DO UPDATE SET
    is_active = true,
    joined_at = now();

  RETURN party.id;
END;
$function$;

REVOKE ALL ON FUNCTION public.join_watch_party(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.join_watch_party(text) TO authenticated;

-- Direct joins and reactivation through the table are no longer allowed.
DROP POLICY IF EXISTS "Users can join parties" ON public.watch_party_participants;
DROP POLICY IF EXISTS "Users can update own participation" ON public.watch_party_participants;
DROP POLICY IF EXISTS "Members can view participants" ON public.watch_party_participants;
DROP POLICY IF EXISTS "Participants can view party" ON public.watch_parties;
DROP POLICY IF EXISTS "Participants can view messages" ON public.watch_party_messages;

REVOKE INSERT, UPDATE ON public.watch_party_participants FROM PUBLIC, anon, authenticated;
GRANT UPDATE (is_active) ON public.watch_party_participants TO authenticated;

CREATE POLICY "Users can deactivate own participation"
  ON public.watch_party_participants FOR UPDATE TO authenticated
  USING (user_id = (select auth.uid()) AND is_active = true)
  WITH CHECK (user_id = (select auth.uid()) AND is_active = false);

CREATE POLICY "Members can view active participants"
  ON public.watch_party_participants FOR SELECT TO authenticated
  USING (
    is_active = true
    AND public.can_access_party(party_id)
  );

CREATE POLICY "Participants can view party"
  ON public.watch_parties FOR SELECT TO authenticated
  USING (public.can_access_party(id));

CREATE POLICY "Participants can view messages"
  ON public.watch_party_messages FOR SELECT TO authenticated
  USING (public.can_access_party(party_id));

-- Only list owners can add members; private lists cannot be joined by self-insertion.
DROP POLICY IF EXISTS "Users can join via insert" ON public.shared_watchlist_members;