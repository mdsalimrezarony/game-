export const SRC = {
  dt: ["Dhaka Tribune on Baper Rasta", "https://www.dhakatribune.com/feature/423646/baper-rasta-a-game-that-mirrors-dhaka%E2%80%99s-road"],
  hcr: ["Wikipedia, Hill Climb Racing", "https://en.wikipedia.org/wiki/Hill_Climb_Racing"],
  tbs: ["TBS on GSMA 2024", "https://www.tbsnews.net/node/1013061"],
  ds: ["The Daily Star on the BBS ICT survey", "https://www.thedailystar.net/business/news/half-bangladeshis-still-offline-despite-rapid-digital-expansion-4062451"],
  lang: ["The Daily Star Bangla on Rangpur's language", "https://bangla.thedailystar.net/news/bangladesh/news-3900481"],
  wipo: ["WIPO on Rangpur Shataranji", "https://www.wipo.int/web/ip-advantage/w/stories/-rangpur-shataranji-a-geographical-indication-of-bangladesh"],
  house: ["Banglapedia, Rural House", "https://en.banglapedia.org/index.php/Rural_House"],
  rick: ["Wikipedia, Rickshaws in Bangladesh", "https://en.wikipedia.org/wiki/Rickshaws_in_Bangladesh"],
  gem: ["Gemini API terms", "https://ai.google.dev/gemini-api/terms"],
  models: ["Gemini model list", "https://ai.google.dev/gemini-api/docs/models"],
  hcrrev: ["Hill Climb Racing reviews (search summary)", "https://justuseapp.com/en/app/564540143/hill-climb-racing/reviews"],
} as const satisfies Record<string, readonly [string, string]>;
export const src = (...k: (keyof typeof SRC)[]) => k.map((x) => [...SRC[x]] as [string, string]);
