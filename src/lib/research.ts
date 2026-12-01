import { z } from "zod";
import { departments } from "@/data/repository";

export const researchInputSchema = z.object({ text: z.string().trim().min(1).max(16000) });
const textPart = z.object({ type: z.literal("text"), text: z.string() });
const toolPart = z.object({ type: z.literal("dynamic-tool"), toolCallId: z.string(), toolName: z.string(), state: z.enum(["input-available", "output-available", "output-error"]), input: z.string(), output: z.string(), errorText: z.string() });
export const researchMessageSchema = z.object({ id: z.string(), role: z.enum(["user", "assistant"]), parts: z.array(z.union([textPart, toolPart])) });
export type ResearchMessage = z.infer<typeof researchMessageSchema>;
export const researchHistorySchema = z.array(researchMessageSchema);
export const metadataInputSchema = z.object({ title: z.string().trim().max(1000), author: z.string().trim().max(500), text: z.string().trim().min(100, "أضف نصًا لا يقل عن ١٠٠ حرف.").max(100000) });
export const metadataProposalSchema = z.object({ abstract: z.string().trim().min(1).max(12000), keywords: z.array(z.string().trim().min(1).max(200)).min(1).max(20), subjects: z.array(z.string().trim().min(1).max(200)).min(1).max(20), department: z.string().refine((value) => departments.includes(value), "القسم المقترح غير موجود ضمن أقسام الكلية.") });
export type MetadataProposal = z.infer<typeof metadataProposalSchema>;
export const researchEventSchema = z.discriminatedUnion("type", [
 z.object({ type: z.literal("messages"), messages: researchHistorySchema }),
 z.object({ type: z.literal("error"), message: z.string() }),
 z.object({ type: z.literal("done") }),
 z.object({ type: z.literal("delta"), text: z.string() }),
]);

export function messageText(message: ResearchMessage) {
 return message.parts.flatMap((part) => part.type === "text" ? [part.text] : []).join("\n");
}
