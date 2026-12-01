import { supabase } from "@/integrations/supabase/client";
import { researchEventSchema } from "@/lib/research";
import type { z } from "zod";

export async function aiRequest(path: "/api/research" | "/api/metadata", body: unknown, signal?: AbortSignal) {
 const { data } = await supabase.auth.getSession();
 if (!data.session) throw new Error("سجّل الدخول لاستخدام مساعد الباحث.");
 const response = await fetch(path, { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${data.session.access_token}` }, body: JSON.stringify(body), ...(signal ? { signal } : {}) });
 if (!response.ok) {
  const payload = await response.json().catch(() => null);
  const parsed = researchEventSchema.safeParse(payload);
  throw new Error(parsed.success && parsed.data.type === "error" ? parsed.data.message : "تعذر إتمام الطلب. حاول لاحقًا.");
 }
 return response;
}

export async function readResearchEvents(response: Response, receive: (event: z.infer<typeof researchEventSchema>) => void) {
 if (!response.body) throw new Error("تعذر استقبال الرد.");
 const reader = response.body.getReader();
 const decoder = new TextDecoder();
 let pending = "";
 let completed = false;
 while (true) {
  const chunk = await reader.read();
  pending += decoder.decode(chunk.value, { stream: !chunk.done });
  const lines = pending.split("\n");
  pending = lines.pop() ?? "";
  for (const line of lines) {
   if (!line.trim()) continue;
   const event = researchEventSchema.parse(JSON.parse(line));
   if (event.type === "error") throw new Error(event.message);
   if (event.type === "done") completed = true;
   receive(event);
  }
  if (chunk.done) break;
 }
 if (!completed) throw new Error("انقطع الرد قبل اكتماله؛ تم الاحتفاظ بما وصل. لا تعِد الإرسال قبل مراجعة المحادثة.");
}
