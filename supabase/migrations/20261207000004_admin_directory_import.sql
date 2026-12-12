CREATE FUNCTION public.admin_import_directory(import_rows jsonb, target_subcategory uuid DEFAULT NULL)
RETURNS integer
LANGUAGE plpgsql
SET search_path = ''
AS $$
DECLARE
  entry jsonb;
  parent_id uuid;
  entry_name text;
  entry_slug text;
  added integer := 0;
  inserted integer;
BEGIN
  IF NOT COALESCE(public.has_role(auth.uid(), 'admin'::public.app_role), false) THEN
    RAISE EXCEPTION 'Only administrators can import directory records.' USING ERRCODE = '42501';
  END IF;
  IF jsonb_typeof(import_rows) IS DISTINCT FROM 'array' THEN
    RAISE EXCEPTION 'Provide a list of rows.';
  END IF;
  IF jsonb_array_length(import_rows) NOT BETWEEN 1 AND 1000 THEN
    RAISE EXCEPTION 'Provide 1 to 1,000 rows per import.';
  END IF;

  PERFORM pg_advisory_xact_lock(hashtext('foodadda-directory-import'));
  IF target_subcategory IS NOT NULL AND NOT EXISTS (
    SELECT 1 FROM public.sub_categories s JOIN public.categories c ON c.id = s.category_id
    WHERE s.id = target_subcategory AND s.is_active AND c.is_active
  ) THEN
    RAISE EXCEPTION 'Select an active subcategory.';
  END IF;

  FOR entry IN SELECT value FROM jsonb_array_elements(import_rows) LOOP
    entry_name := btrim(entry ->> 'name');
    IF COALESCE(length(entry_name), 0) NOT BETWEEN 1 AND 200 THEN
      RAISE EXCEPTION 'Every row needs a name of 1 to 200 characters.';
    END IF;

    IF target_subcategory IS NOT NULL THEN
      INSERT INTO public.directory_vendors
        (sub_category_id, name, address, email, phone, product_offerings, source_url)
      SELECT target_subcategory, entry_name, NULLIF(btrim(entry ->> 'address'), ''),
        NULLIF(btrim(entry ->> 'email'), ''), NULLIF(btrim(entry ->> 'phone'), ''),
        NULLIF(btrim(entry ->> 'products'), ''),
        CASE WHEN entry ->> 'source' ~* '^https?://[^[:space:]]+$' THEN entry ->> 'source' END
      WHERE NOT EXISTS (
        SELECT 1 FROM public.directory_vendors v
        WHERE v.sub_category_id = target_subcategory
          AND lower(btrim(v.name)) = lower(entry_name)
      );
      GET DIAGNOSTICS inserted = ROW_COUNT;
      added := added + inserted;
    ELSE
      entry_slug := trim(both '-' from regexp_replace(lower(entry_name), '[^a-z0-9]+', '-', 'g'));
      IF entry_slug = '' THEN
        RAISE EXCEPTION 'Category names need an English letter or digit for the page URL.';
      END IF;
      SELECT id INTO parent_id FROM public.categories
      WHERE slug = entry_slug OR lower(btrim(name)) = lower(entry_name)
      ORDER BY (lower(btrim(name)) = lower(entry_name)) DESC, display_order, id LIMIT 1;
      IF parent_id IS NULL THEN
        INSERT INTO public.categories (name, slug, type, display_order)
        VALUES (entry_name, entry_slug, COALESCE(NULLIF(entry ->> 'type', ''), 'product')::public.category_type,
          (SELECT COALESCE(max(display_order), 0) + 1 FROM public.categories))
        RETURNING id INTO parent_id;
        added := added + 1;
      END IF;
      entry_name := NULLIF(btrim(entry ->> 'subcategory'), '');
      IF entry_name IS NOT NULL THEN
        entry_slug := trim(both '-' from regexp_replace(lower(entry_name), '[^a-z0-9]+', '-', 'g'));
        IF entry_slug = '' OR length(entry_name) > 200 THEN
          RAISE EXCEPTION 'Subcategory names need 1 to 200 characters and an English letter or digit for the page URL.';
        END IF;
        INSERT INTO public.sub_categories (category_id, name, slug, display_order)
        VALUES (parent_id, entry_name, entry_slug,
          (SELECT COALESCE(max(display_order), 0) + 1 FROM public.sub_categories WHERE category_id = parent_id))
        ON CONFLICT (category_id, slug) DO NOTHING;
        GET DIAGNOSTICS inserted = ROW_COUNT;
        added := added + inserted;
      END IF;
    END IF;
  END LOOP;
  RETURN added;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_import_directory(jsonb, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_import_directory(jsonb, uuid) TO authenticated;
