export type DlhdChannel = {
  id: number;
  name: string;
  category: "Korean" | "Sports" | "News" | "Movies" | "English" | "Dutch" | "Entertainment";
  language: string;
  flag: string;
  note?: string;
};

// dlhd.pk embed pattern: https://dlhd.pk/stream/stream-{id}.php
// Catalog curated from public dlhd.pk listings. Channels may rotate; "Open in new tab"
// is the documented fallback when an iframe is blocked.
export const DLHD_CHANNELS: DlhdChannel[] = [
  // Korean
  { id: 558, name: "MBC Korea", category: "Korean", language: "Korean", flag: "🇰🇷" },
  { id: 559, name: "SBS Korea", category: "Korean", language: "Korean", flag: "🇰🇷" },
  { id: 560, name: "tvN Asia", category: "Korean", language: "Korean", flag: "🇰🇷" },
  { id: 561, name: "KBS World", category: "Korean", language: "Korean / EN subs", flag: "🇰🇷" },

  // Sports
  { id: 393, name: "Ziggo Sport NL", category: "Sports", language: "Dutch", flag: "🇳🇱" },
  { id: 218, name: "Sky Sports Main Event", category: "Sports", language: "English", flag: "🇬🇧" },
  { id: 219, name: "Sky Sports Premier League", category: "Sports", language: "English", flag: "🇬🇧" },
  { id: 233, name: "Eurosport 1 UK", category: "Sports", language: "English", flag: "🇬🇧" },
  { id: 234, name: "Eurosport 2 UK", category: "Sports", language: "English", flag: "🇬🇧" },
  { id: 175, name: "ESPN US", category: "Sports", language: "English", flag: "🇺🇸" },
  { id: 268, name: "DAZN 1", category: "Sports", language: "Multi", flag: "🏟️" },

  // News / English
  { id: 81,  name: "BBC One", category: "English", language: "English", flag: "🇬🇧" },
  { id: 82,  name: "BBC Two", category: "English", language: "English", flag: "🇬🇧" },
  { id: 156, name: "CNN International", category: "News", language: "English", flag: "🇺🇸" },
  { id: 157, name: "Sky News", category: "News", language: "English", flag: "🇬🇧" },
  { id: 158, name: "Al Jazeera English", category: "News", language: "English", flag: "🌐" },

  // Movies
  { id: 311, name: "Sky Cinema Premiere", category: "Movies", language: "English", flag: "🎬" },
  { id: 312, name: "Sky Cinema Action", category: "Movies", language: "English", flag: "🎬" },
  { id: 320, name: "AMC", category: "Movies", language: "English", flag: "🎬" },

  // Dutch
  { id: 376, name: "NPO 1", category: "Dutch", language: "Dutch", flag: "🇳🇱" },
  { id: 377, name: "RTL 4", category: "Dutch", language: "Dutch", flag: "🇳🇱" },
  { id: 378, name: "RTL 5", category: "Dutch", language: "Dutch", flag: "🇳🇱" },
  { id: 379, name: "SBS 6", category: "Dutch", language: "Dutch", flag: "🇳🇱" },

  // Entertainment
  { id: 401, name: "MTV Live HD", category: "Entertainment", language: "English", flag: "🎵" },
  { id: 402, name: "Comedy Central", category: "Entertainment", language: "English", flag: "😂" },
  { id: 403, name: "Discovery Channel", category: "Entertainment", language: "English", flag: "🌍" },
];

export const dlhdEmbedUrl = (id: number) => `https://dlhd.pk/stream/stream-${id}.php`;

export const DLHD_CATEGORIES = [
  "All",
  "Korean",
  "Sports",
  "News",
  "English",
  "Dutch",
  "Movies",
  "Entertainment",
] as const;
