-- Rename the "Dehydrated Foods" category. The slug stays the same so existing
-- links, the sitemap and supplier mappings keep working.
UPDATE public.categories
SET name = 'Dehydrated and Freeze-Dried Products'
WHERE slug = 'dehydrated-foods';
