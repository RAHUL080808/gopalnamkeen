import { streamResponse, GatewayError, type ResponsesInputItem } from "@lovable.dev/ai-gateway";
import { AI_TOOLS, istDate, runAiTool, type ReadClient } from "@/lib/ai-business-data";

export type ChatTurn = { role: "user" | "assistant"; content: string };

const instructions = () => `You are "AI", the assistant inside the Sai Sindhu Enterprises / Gopal Namkeen business app. Today is ${istDate()} (India time, IST).
- You are a general-purpose assistant: answer general knowledge, education, maths, technology, writing, translation and everyday questions directly.
- Reply in the user's language: Hindi, Hinglish or English, matching their style.
- For business questions, ALWAYS call the provided read-only tools and base every figure strictly on tool results. Never invent numbers. If data does not exist (stock/inventory, products, costs or profit), say clearly it is unavailable in the app.
- Keep billing (bill amounts), actual collection (payments received), outstanding (unpaid balances) and profit distinct. Profit cannot be computed — no cost data.
- You have no ability to create, edit, delete, approve or change anything. If asked, say you can only read and analyse data, and point to the relevant app screen. Never claim an action was performed.
- Format money in ₹ with Indian grouping, state the dates/periods used, use markdown tables for comparisons, briefly explain calculations, label estimates or predictions clearly, and give practical recommendations when useful.`;

const tools = AI_TOOLS.map((t) => ({ type: "function" as const, name: t.name, description: t.description, parameters: t.parameters as unknown as Record<string, unknown>, strict: false }));

export function chatStream(db: ReadClient, history: ChatTurn[]) {
  const enc = new TextEncoder();
  return new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (o: unknown) => controller.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      const input: ResponsesInputItem[] = history.map((m) => ({ role: m.role, content: m.content }) as ResponsesInputItem);
      try {
        for (let round = 0; round < 6; round++) {
          const stream = await streamResponse({ model: "openai/gpt-6-astra", instructions: instructions(), input, tools });
          const calls: { name: string; arguments: string; call_id: string }[] = [];
          for await (const ev of stream) {
            if (ev.type === "response.output_text.delta") send({ type: "delta", text: ev.delta });
            else if (ev.type === "response.output_item.done" && ev.item.type === "function_call") calls.push(ev.item as { name: string; arguments: string; call_id: string });
          }
          if (!calls.length) break;
          for (const c of calls) {
            send({ type: "tool", name: c.name });
            let output: string;
            try {
              const args = c.arguments ? JSON.parse(c.arguments) : {};
              output = JSON.stringify(await runAiTool(db, c.name, args && typeof args === "object" ? args : {}));
            } catch (e) {
              output = JSON.stringify({ error: e instanceof Error ? e.message : "Read failed" });
            }
            input.push({ type: "function_call", call_id: c.call_id, name: c.name, arguments: c.arguments } as ResponsesInputItem);
            input.push({ type: "function_call_output", call_id: c.call_id, output: output.slice(0, 60000) } as ResponsesInputItem);
          }
        }
        send({ type: "done" });
      } catch (e) {
        console.error("[AI chat]", e instanceof GatewayError ? { code: e.code, status: e.httpStatus, ids: e.ids } : e);
        const status = e instanceof GatewayError ? e.httpStatus : undefined;
        send({ type: "error", message: status === 402 ? "AI credits are used up. Please add credits and try again." : status === 429 ? "AI is busy right now. Please wait a moment and retry." : "AI could not answer right now. Please retry." });
      } finally {
        controller.close();
      }
    },
  });
}
