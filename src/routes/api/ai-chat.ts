import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const body = z.object({ messages: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(8000) })).min(1).max(40) });
const json = (status: number, error: string) => new Response(JSON.stringify({ error }), { status, headers: { "content-type": "application/json", "cache-control": "no-store" } });

export const Route = createFileRoute("/api/ai-chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const token = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
        if (token.split(".").length !== 3) return json(401, "Please sign in again.");
        const parsed = body.safeParse(await request.json().catch(() => null));
        if (!parsed.success) return json(400, "Invalid message.");
        const { createClient } = await import("@supabase/supabase-js");
        const url = process.env["SUPABASE_URL"]!; const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
        // User-scoped client: every AI read runs under the owner's own row access rules; no admin key is used.
        const db = createClient(url, key, {
          auth: { persistSession: false, autoRefreshToken: false },
          global: { headers: { Authorization: `Bearer ${token}` }, fetch: (i, init) => { const h = new Headers(init?.headers); h.set("apikey", key); return fetch(i, { ...init, headers: h }); } },
        });
        const { data: claims } = await db.auth.getClaims(token);
        const userId = claims?.claims?.sub;
        if (!userId) return json(401, "Please sign in again.");
        const { data: isOwner, error } = await db.rpc("has_role", { _user_id: userId, _role: "owner" });
        if (error || !isOwner) return json(403, "AI is available to the owner only.");
        const { chatStream } = await import("@/lib/ai-chat.server");
        // Only a read wrapper is handed to the AI tools: from() then select() — inserts/updates/deletes/rpc are unreachable.
        const readOnly = { from: (t: string) => ({ select: (...a: unknown[]) => (db.from(t as never).select as (...x: unknown[]) => unknown)(...a) }) };
        return new Response(chatStream(readOnly, parsed.data.messages.slice(-20)), { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
      },
    },
  },
});
