UPDATE public.subscription_plans
SET name = 'North East Startups — 5 Credits/Month',
    description = 'Unlock full details for up to 5 suppliers per month.',
    credits_per_month = 5
WHERE code = 'ne_10';

UPDATE public.subscription_plans
SET name = 'North East Startups — 10 Credits/Month',
    description = 'Unlock full details for up to 10 suppliers per month.',
    credits_per_month = 10
WHERE code = 'ne_20';
