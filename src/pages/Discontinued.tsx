import { ExternalLink } from "lucide-react";
import { Logo } from "@/components/Logo";

const alternatives = [
  { name: "KissKH", url: "https://kisskh.do", description: "Asian dramas, movies & anime with subtitles" },
  { name: "MyDramaList", url: "https://mydramalist.com", description: "Discover and track Asian dramas" },
  { name: "Viki", url: "https://www.viki.com", description: "Licensed Korean & Asian dramas" },
  { name: "Kocowa+", url: "https://www.kocowa.com", description: "Official Korean content streaming" },
  { name: "AsianCrush", url: "https://www.asiancrush.com", description: "Free Asian movies & shows" },
  { name: "DramaCool", url: "https://dramacool.com.pa", description: "Korean, Chinese & Japanese dramas" },
];

const Discontinued = () => {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center px-4 py-16">
      <div className="max-w-2xl w-full text-center space-y-8">
        <Logo size="lg" />

        <div className="space-y-3">
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight">
            This streaming platform has been discontinued
          </h1>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed">
            Thank you for being part of the journey. Hallyu+ is no longer operating.
            We've put together a list of alternative sites where you can keep enjoying
            your favorite K-dramas, movies, and shows.
          </p>
        </div>

        <div className="pt-4">
          <h2 className="text-sm uppercase tracking-widest text-muted-foreground mb-4">
            Recommended alternatives
          </h2>
          <ul className="grid gap-3 text-left">
            {alternatives.map((site) => (
              <li key={site.url}>
                <a
                  href={site.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center justify-between gap-4 p-4 rounded-lg border border-border/60 bg-surface-1 hover:border-primary/60 hover:bg-surface-2 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      {site.name}
                    </div>
                    <div className="text-sm text-muted-foreground truncate">
                      {site.description}
                    </div>
                  </div>
                  <ExternalLink className="h-4 w-4 text-muted-foreground group-hover:text-primary flex-shrink-0" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-muted-foreground pt-8">
          © {new Date().getFullYear()} Hallyu+ — Service permanently offline.
        </p>
      </div>
    </div>
  );
};

export default Discontinued;
