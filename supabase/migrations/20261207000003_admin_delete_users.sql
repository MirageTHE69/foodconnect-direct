CREATE FUNCTION public.admin_delete_users(target_user_ids uuid[])
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  caller_id uuid := auth.uid();
  deleted_count integer;
BEGIN
  IF caller_id IS NULL OR NOT public.has_role(caller_id, 'admin'::public.app_role) THEN
    RAISE EXCEPTION 'Only administrators can delete users.' USING ERRCODE = '42501';
  END IF;

  IF COALESCE(cardinality(target_user_ids), 0) NOT BETWEEN 1 AND 1000
    OR array_position(target_user_ids, NULL::uuid) IS NOT NULL THEN
    RAISE EXCEPTION 'Select between 1 and 1000 users.' USING ERRCODE = '22023';
  END IF;

  -- Keep the authorization and protected-account checks valid through the delete.
  LOCK TABLE public.user_roles IN SHARE ROW EXCLUSIVE MODE;
  IF NOT public.has_role(caller_id, 'admin'::public.app_role)
    OR caller_id = ANY(target_user_ids)
    OR EXISTS (
      SELECT 1 FROM public.user_roles
      WHERE user_id = ANY(target_user_ids) AND role = 'admin'::public.app_role
    ) THEN
    RAISE EXCEPTION 'Administrator accounts are protected from deletion.' USING ERRCODE = '42501';
  END IF;

  -- Some production tables predate the foreign keys in the migration history.
  UPDATE public.user_subscriptions SET activated_by = NULL WHERE activated_by = ANY(target_user_ids);
  UPDATE public.blogs SET author_id = NULL WHERE author_id = ANY(target_user_ids);
  DELETE FROM public.hot_requirements WHERE contact_user_id = ANY(target_user_ids);
  DELETE FROM public.messages WHERE sender_id = ANY(target_user_ids);
  DELETE FROM public.conversations WHERE buyer_id = ANY(target_user_ids);
  DELETE FROM public.enquiries WHERE buyer_id = ANY(target_user_ids);
  DELETE FROM public.supplier_profiles WHERE user_id = ANY(target_user_ids);
  DELETE FROM public.registration_profiles WHERE user_id = ANY(target_user_ids);
  DELETE FROM public.profiles WHERE user_id = ANY(target_user_ids);
  DELETE FROM public.user_roles WHERE user_id = ANY(target_user_ids);
  DELETE FROM auth.users WHERE id = ANY(target_user_ids);
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN deleted_count;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_delete_users(uuid[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_delete_users(uuid[]) TO authenticated;
