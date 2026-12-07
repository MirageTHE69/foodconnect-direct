-- RFQ progress tracking: admins set a status and a note on each requirement,
-- and buyers can see their own requirements (including inactive ones) in their dashboard.

ALTER TABLE public.hot_requirements
  ADD COLUMN IF NOT EXISTS status text NOT NULL DEFAULT 'submitted',
  ADD COLUMN IF NOT EXISTS admin_note text,
  ADD COLUMN IF NOT EXISTS updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.hot_requirements DROP CONSTRAINT IF EXISTS hot_requirements_status_check;
ALTER TABLE public.hot_requirements ADD CONSTRAINT hot_requirements_status_check
  CHECK (status IN ('submitted', 'under_review', 'sourcing', 'quotes_shared', 'closed'));

DROP POLICY IF EXISTS "Users can view own requirements" ON public.hot_requirements;
CREATE POLICY "Users can view own requirements" ON public.hot_requirements
  FOR SELECT USING (auth.uid() = contact_user_id);

CREATE OR REPLACE FUNCTION public.touch_hot_requirements_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS hot_requirements_touch_updated_at ON public.hot_requirements;
CREATE TRIGGER hot_requirements_touch_updated_at
  BEFORE UPDATE ON public.hot_requirements
  FOR EACH ROW EXECUTE FUNCTION public.touch_hot_requirements_updated_at();
