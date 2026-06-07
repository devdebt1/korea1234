import { ExternalLink } from "lucide-react";
import { Logo } from "@/components/Logo";

const asianAlternatives = [
  { name: "KissKH", url: "https://kisskh.do", description: "Asian dramas, movies & anime with subtitles" },
  { name: "DoraWatch", url: "https://dorawatch.to", description: "Korean & Asian dramas with multi-language subs" },
  { name: "MyDramaList", url: "https://mydramalist.com", description: "Discover and track Asian dramas" },
  { name: "Viki", url: "https://www.viki.com", description: "Licensed Korean & Asian dramas" },
  { name: "Kocowa+", url: "https://www.kocowa.com", description: "Official Korean content streaming" },
  { name: "AsianCrush", url: "https://www.asiancrush.com", description: "Free Asian movies & shows" },
  { name: "DramaCool", url: "https://dramacool.com.pa", description: "Korean, Chinese & Japanese dramas" },
];

const generalAlternatives = [
  { name: "FMovies", url: "https://fmoviesz.to", description: "Movies and TV shows, large catalog" },
  { name: "SFlix", url: "https://sflix.to", description: "Free movies & series in HD" },
  { name: "HiMovies", url: "https://himovies.sx", description: "HD movies and TV without signup" },
  { name: "Cineby", url: "https://www.cineby.app", description: "Modern clean UI for movies & TV" },
  { name: "BFlix", url: "https://bflix.gs", description: "Free streaming, movies & series" },
  { name: "Movies7", url: "https://movies7.to", description: "Big movie & TV library" },
  { name: "Soap2Day", url: "https://soap2day.day", description: "Classic free movie streaming" },
  { name: "GoMovies", url: "https://gomovies-online.cam", description: "Movies and shows in HD" },
];

const animeAlternatives = [
  { name: "HiAnime", url: "https://hianime.to", description: "Anime with subs & dubs in HD" },
  { name: "AniWatch", url: "https://aniwatchtv.to", description: "Free anime streaming, large library" },
  { name: "9anime", url: "https://9animetv.to", description: "Popular anime streaming site" },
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

        {[
          { title: "Korean & Asian Dramas", items: asianAlternatives },
          { title: "Movies & TV Shows", items: generalAlternatives },
          { title: "Anime", items: animeAlternatives },
        ].map((section) => (
          <div key={section.title} className="pt-4 text-left">
            <h2 className="text-sm uppercase tracking-widest text-muted-foreground mb-4 text-center">
              {section.title}
            </h2>
            <ul className="grid gap-3 sm:grid-cols-2">
              {section.items.map((site) => (
                <li key={site.url}>
                  <a
                    href={site.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between gap-4 p-4 rounded-lg border border-border/60 bg-surface-1 hover:border-primary/60 hover:bg-surface-2 transition-colors h-full"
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
        ))}

        <p className="text-xs text-muted-foreground pt-8">
          © {new Date().getFullYear()} Hallyu+ — Service permanently offline.
        </p>
      </div>
    </div>
  );
};

export default Discontinued;
