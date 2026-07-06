import { createClient } from "@supabase/supabase-js";
import { defineTool, type ToolContext } from "@lovable.dev/mcp-js";
import { z } from "zod";

function userClient(ctx: ToolContext) {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_PUBLISHABLE_KEY!, {
    global: { headers: { Authorization: `Bearer ${ctx.getToken()}` } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export default defineTool({
  name: "add_to_watchlist",
  title: "Add to watchlist",
  description: "Add a movie or TV show to the signed-in user's watchlist.",
  inputSchema: {
    content_id: z.number().int().describe("TMDB numeric id"),
    content_type: z.enum(["movie", "tv"]),
  },
  annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: true, openWorldHint: false },
  handler: async ({ content_id, content_type }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const { data, error } = await userClient(ctx)
      .from("watchlists")
      .upsert(
        { user_id: ctx.getUserId(), content_id, content_type },
        { onConflict: "user_id,content_id,content_type" },
      )
      .select();
    if (error) {
      return { content: [{ type: "text", text: error.message }], isError: true };
    }
    return {
      content: [{ type: "text", text: `Added ${content_type} ${content_id} to watchlist.` }],
      structuredContent: { row: data?.[0] ?? null },
    };
  },
});
