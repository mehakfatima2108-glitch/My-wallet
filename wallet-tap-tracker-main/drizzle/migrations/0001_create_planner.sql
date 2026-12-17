CREATE TABLE public.planner_sections (
  user_id uuid NOT NULL DEFAULT auth.uid(),
  section text NOT NULL,
  amount numeric(14,2) NOT NULL DEFAULT 0 CHECK (amount >= 0),
  PRIMARY KEY (user_id, section)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.planner_sections TO authenticated;
GRANT ALL ON public.planner_sections TO service_role;
ALTER TABLE public.planner_sections ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own planner sections" ON public.planner_sections FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Users add own planner sections" ON public.planner_sections FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users update own planner sections" ON public.planner_sections FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users delete own planner sections" ON public.planner_sections FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.planner_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  section text NOT NULL,
  name text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX planner_items_user_created_idx ON public.planner_items (user_id, created_at);
GRANT SELECT, INSERT, DELETE ON public.planner_items TO authenticated;
GRANT ALL ON public.planner_items TO service_role;
ALTER TABLE public.planner_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users read own planner items" ON public.planner_items FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Users add own planner items" ON public.planner_items FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users delete own planner items" ON public.planner_items FOR DELETE TO authenticated USING (user_id = (select auth.uid()));