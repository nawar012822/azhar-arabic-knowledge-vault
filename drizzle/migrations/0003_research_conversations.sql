CREATE TABLE public.research_conversations (
 user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
 messages jsonb NOT NULL DEFAULT '[]'::jsonb,
 active_run uuid,
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.research_conversations TO authenticated;
GRANT ALL ON public.research_conversations TO service_role;
ALTER TABLE public.research_conversations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Owners read research conversation" ON public.research_conversations FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Owners create research conversation" ON public.research_conversations FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners update research conversation" ON public.research_conversations FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Owners delete research conversation" ON public.research_conversations FOR DELETE TO authenticated USING (user_id = (select auth.uid()));