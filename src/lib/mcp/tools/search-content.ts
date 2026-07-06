import { defineTool } from "@lovable.dev/mcp-js";
import { z } from "zod";

const SUPABASE_URL = process.env.SUPABASE_URL!;

export default defineTool({
  name: "search_content",
  title: "Search movies and TV shows",
  description: "Search the app's TMDB catalog for movies and TV shows by title.",
  inputSchema: {
    query: z.string().min(1).describe("Search query, e.g. a movie or show title"),
    page: z.number().int().min(1).max(10).default(1).describe("Result page (1-10)"),
  },
  annotations: { readOnlyHint: true, idempotentHint: true, openWorldHint: true },
  handler: async ({ query, page }) => {
    const url = `${SUPABASE_URL}/functions/v1/tmdb-proxy?endpoint=/search/multi&query=${encodeURIComponent(query)}&page=${page}`;
    const res = await fetch(url);
    if (!res.ok) {
      return { content: [{ type: "text", text: `Search failed: ${res.status}` }], isError: true };
    }
    const data = await res.json();
    const items = (data.results ?? []).slice(0, 20).map((r: any) => ({
      id: r.id,
      type: r.media_type,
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
