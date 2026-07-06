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
  name: "remove_from_watchlist",
  title: "Remove from watchlist",
  description: "Remove a movie or TV show from the signed-in user's watchlist.",
  inputSchema: {
    content_id: z.number().int(),
    content_type: z.enum(["movie", "tv"]),
  },
  annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false },
  handler: async ({ content_id, content_type }, ctx) => {
    if (!ctx.isAuthenticated()) {
      return { content: [{ type: "text", text: "Not authenticated" }], isError: true };
    }
    const { error } = await userClient(ctx)
      .from("watchlists")
      .delete()
      .eq("user_id", ctx.getUserId())
      .eq("content_id", content_id)
      .eq("content_type", content_type);
    if (error) {
      return { content: [{ type: "text", text: error.message }], isError: true };
    }
    return { content: [{ type: "text", text: `Removed ${content_type} ${content_id} from watchlist.` }] };
  },
});
