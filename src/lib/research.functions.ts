import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { researchHistorySchema } from "@/lib/research";

export const loadResearchConversation = createServerFn({ method: "GET" })
 .middleware([requireSupabaseAuth])
 .handler(async ({ context }) => {
  const { data, error } = await context.supabase.from("research_conversations").select("messages, active_run").eq("user_id", context.userId).maybeSingle();
  if (error) throw new Error("تعذر تحميل المحادثة المحفوظة.");
  return { messages: researchHistorySchema.parse(data?.messages ?? []), active: Boolean(data?.active_run) };
 });
