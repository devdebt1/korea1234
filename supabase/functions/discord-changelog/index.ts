import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "npm:zod@3";
import { requireAdmin } from "../_shared/auth.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const requestSchema = z.object({
  changelogId: z.string().uuid(),
});

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const adminCheck = await requireAdmin(req);
    if (adminCheck instanceof Response) {
      return new Response(adminCheck.body, {
        status: adminCheck.status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const WEBHOOK_URL = Deno.env.get("DISCORD_CHANGELOG_WEBHOOK_URL");
    const SUPABASE_URL = Deno.env.get("SUPABASE_URL");
    const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!WEBHOOK_URL || !SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      throw new Error("Missing required environment variables");
    }

    const parsed = requestSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: "A valid changelogId is required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
    const publishedAt = new Date().toISOString();

    // Atomically claim the changelog. A second caller finds no unpublished row.
    const { data: changelog, error: claimError } = await supabase
      .from("pending_changelogs")
      .update({ is_published: true, published_at: publishedAt })
      .eq("id", parsed.data.changelogId)
      .eq("is_published", false)
      .select("id, type, version, changes")
      .maybeSingle();

    if (claimError) throw claimError;
    if (!changelog) {
      return new Response(JSON.stringify({ success: true, alreadyPublished: true }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const releaseClaim = async () => {
      await supabase
        .from("pending_changelogs")
        .update({ is_published: false, published_at: null })
        .eq("id", changelog.id)
        .eq("published_at", publishedAt);
    };

    const typeEmoji: Record<string, string> = {
      publish: "🚀",
      fix: "🔧",
      feature: "✨",
      update: "🔄",
    };
    const typeLabel: Record<string, string> = {
      publish: "New Publish",
      fix: "Bug Fix",
      feature: "New Feature",
      update: "Update",
    };

    const emoji = typeEmoji[changelog.type] || "📋";
    const label = typeLabel[changelog.type] || "Changelog";
    const changes = Array.isArray(changelog.changes) ? changelog.changes : [];
    const changeLines = changes.map((change: string) => `> • ${change}`).join("\n") || "_(no details)_";

    const embed = {
      title: `${emoji} ${label}${changelog.version ? ` — v${changelog.version}` : ""}`,
      description: changeLines,
      color:
        changelog.type === "fix"
          ? 0xf59e0b
          : changelog.type === "feature"
            ? 0x22c55e
            : changelog.type === "publish"
              ? 0x3b82f6
              : 0xd4a44a,
      footer: {
        text: "FLUX-UX Changelog",
        icon_url: "https://flux-ux.lovable.app/favicon.ico",
      },
      timestamp: publishedAt,
    };

    const discordRes = await fetch(WEBHOOK_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        username: "Flux-UX Updates",
        avatar_url: "https://flux-ux.lovable.app/favicon.ico",
        content: `# ${emoji} What's New on Flux-UX`,
        embeds: [embed],
      }),
    });

    if (!discordRes.ok) {
      await releaseClaim();
      throw new Error(`Discord rejected the announcement with status ${discordRes.status}`);
    }

    const result = await discordRes.json().catch(() => ({}));
    return new Response(JSON.stringify({ success: true, messageId: result.id }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Failed to publish" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
