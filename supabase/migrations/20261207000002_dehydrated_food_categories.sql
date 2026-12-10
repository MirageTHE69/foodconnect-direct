INSERT INTO public.categories (name, slug, type, icon, display_order, is_active)
SELECT 'Dehydrated Foods', 'dehydrated-foods', 'product', 'Leaf',
       COALESCE(max(display_order), 0) + 1, true
FROM public.categories
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.sub_categories (category_id, name, slug, display_order, is_active)
SELECT c.id, s.name, s.slug, s.display_order, true
FROM public.categories c
CROSS JOIN (VALUES
  ('Dehydrated Fruits', 'dehydrated-fruits', 1),
  ('Dehydrated Vegetables', 'dehydrated-vegetables', 2),
  ('Dehydrated Leafy Vegetables and Greens', 'dehydrated-leafy-vegetables-and-greens', 3),
  ('Dehydrated Herbs and Aromatic Ingredients', 'dehydrated-herbs-and-aromatic-ingredients', 4),
  ('Dehydrated Mushrooms and Fungi', 'dehydrated-mushrooms-and-fungi', 5),
  ('Dehydrated Roots, Tubers and Rhizomes', 'dehydrated-roots-tubers-and-rhizomes', 6),
  ('Dehydrated Spices and Spice Ingredients', 'dehydrated-spices-and-spice-ingredients', 7),
  ('Dehydrated Pulses and Legumes', 'dehydrated-pulses-and-legumes', 8),
  ('Dehydrated Cereals and Grain-Based Products', 'dehydrated-cereals-and-grain-based-products', 9),
  ('Dehydrated Millets and Traditional Indian Ingredients', 'dehydrated-millets-and-traditional-indian-ingredients', 10),
  ('Dehydrated Dairy Products', 'dehydrated-dairy-products', 11),
  ('Dehydrated Fish and Seafood Products', 'dehydrated-fish-and-seafood-products', 12),
  ('Dehydrated Ready-to-Cook Ingredients', 'dehydrated-ready-to-cook-ingredients', 13),
  ('Dehydrated Ready-to-Eat Products and Snacks', 'dehydrated-ready-to-eat-products-and-snacks', 14),
  ('Dehydrated Food Powders and Functional Ingredients', 'dehydrated-food-powders-and-functional-ingredients', 15),
  ('Dehydrated Beverage Ingredients', 'dehydrated-beverage-ingredients', 16),
  ('Dehydrated Confectionery and Bakery Ingredients', 'dehydrated-confectionery-and-bakery-ingredients', 17),
  ('Dehydrated Seaweed and Algae Products', 'dehydrated-seaweed-and-algae-products', 18),
  ('Dehydrated Speciality and Industrial Food Ingredients', 'dehydrated-speciality-and-industrial-food-ingredients', 19)
) AS s(name, slug, display_order)
WHERE c.slug = 'dehydrated-foods'
ON CONFLICT (category_id, slug) DO NOTHING;
