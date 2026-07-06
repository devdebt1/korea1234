import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const SUPABASE_URL = process.env.SUPABASE_URL!;

export default defineTool({
  name: "get_trending",
  title: "Get trending content",
  description: "Fetch trending movies or TV shows for the day or week.",
  inputSchema: {
    media_type: z.enum(["movie", "tv", "all"]).default("all"),
    time_window: z.enum(["day", "week"]).default("week"),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ media_type, time_window }) => {
    const url = `${SUPABASE_URL}/functions/v1/tmdb-proxy?endpoint=/trending/${media_type}/${time_window}`;
    const res = await fetch(url);
    if (!res.ok) {
      return { content: [{ type: "text", text: `Trending fetch failed: ${res.status}` }], isError: true };
    }
    const data = await res.json();
    const items = (data.results ?? []).slice(0, 20).map((r: any) => ({
      id: r.id,
      type: r.media_type ?? media_type,
      title: r.title ?? r.name,
      release_date: r.release_date ?? r.first_air_date,
      overview: r.overview,
      vote_average: r.vote_average,
    }));
    return {
      content: [{ type: "text", text: JSON.stringify(items, null, 2) }],
      structuredContent: { results: items },
    };
  },
});
