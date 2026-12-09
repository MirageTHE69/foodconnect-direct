ALTER TABLE public.directory_vendors
  ADD COLUMN IF NOT EXISTS product_offerings text,
  ADD COLUMN IF NOT EXISTS source_url text;
