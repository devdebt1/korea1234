import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Tv } from "lucide-react";
import { fetchWatchProviders, getImageUrl, WatchProvider } from "@/lib/tmdb";
import { LoadingSpinner } from "@/components/LoadingSpinner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface WatchProvidersPanelProps {
  contentId: number;
  contentType: "movie" | "tv";
}

const REGIONS: { code: string; label: string }[] = [
  { code: "US", label: "United States" },
  { code: "KR", label: "South Korea" },
  { code: "NL", label: "Netherlands" },
  { code: "GB", label: "United Kingdom" },
  { code: "CA", label: "Canada" },
  { code: "AU", label: "Australia" },
  { code: "DE", label: "Germany" },
  { code: "FR", label: "France" },
  { code: "BR", label: "Brazil" },
  { code: "IN", label: "India" },
  { code: "JP", label: "Japan" },
  { code: "PH", label: "Philippines" },
];

const GROUPS: { key: "flatrate" | "free" | "ads" | "rent" | "buy"; label: string }[] = [
  { key: "flatrate", label: "Subscription" },
  { key: "free", label: "Free" },
  { key: "ads", label: "Free with ads" },
  { key: "rent", label: "Rent" },
  { key: "buy", label: "Buy" },
];

const ProviderLogo = ({ provider }: { provider: WatchProvider }) => (
  <div className="flex flex-col items-center gap-2 w-20 text-center">
    <div className="h-16 w-16 rounded-xl overflow-hidden bg-muted border border-border/30 flex items-center justify-center">
      {provider.logo_path ? (
        <img
          src={getImageUrl(provider.logo_path, "w200")}
          alt={provider.provider_name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      ) : (
        <Tv className="h-6 w-6 text-muted-foreground" />
      )}
    </div>
    <span className="text-[11px] leading-tight text-muted-foreground line-clamp-2">
      {provider.provider_name}
    </span>
  </div>
);

export const WatchProvidersPanel = ({ contentId, contentType }: WatchProvidersPanelProps) => {
  const [region, setRegion] = useState("US");

  const { data, isLoading } = useQuery({
    queryKey: ["watch-providers", contentType, contentId],
    queryFn: () => fetchWatchProviders(contentType, contentId),
    enabled: !!contentId,
  });

  const regionData = data?.results?.[region];
  const hasAny = GROUPS.some((g) => (regionData?.[g.key]?.length ?? 0) > 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold font-display">Streaming Services</h2>
          <p className="text-sm text-muted-foreground mt-1">
            Credit where this title is officially offered.
          </p>
        </div>
        <Select value={region} onValueChange={setRegion}>
          <SelectTrigger className="w-[200px] bg-card/50 border-border/30">
            <SelectValue placeholder="Select region" />
          </SelectTrigger>
          <SelectContent>
            {REGIONS.map((r) => (
              <SelectItem key={r.code} value={r.code}>
                {r.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-12">
          <LoadingSpinner />
        </div>
      ) : !hasAny ? (
        <div className="rounded-xl border border-border/30 bg-card/50 p-8 text-center">
          <Tv className="h-8 w-8 mx-auto text-muted-foreground mb-3" />
          <p className="text-sm text-muted-foreground">
            No service credits available for this title in this region.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {GROUPS.map((group) => {
            const providers = regionData?.[group.key];
            if (!providers || providers.length === 0) return null;
            return (
              <div key={group.key} className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-foreground/70">
                  {group.label}
                </h3>
                <div className="flex flex-wrap gap-5">
                  {providers.map((p) => (
                    <ProviderLogo key={`${group.key}-${p.provider_id}`} provider={p} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <p className="text-xs text-muted-foreground border-t border-border/30 pt-4">
        Availability data provided by JustWatch via TMDB. Logos belong to their respective
        services and are shown for attribution only.
      </p>
    </div>
  );
};
