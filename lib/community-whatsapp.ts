const COMMUNITY_WHATSAPP_BY_NAME: Record<string, string> = {
  "digital nomads in nepal": "https://chat.whatsapp.com/JGNJA6DE3hPFE9qSLlvsHX?mode=gi_t",
  "nepal diaspora": "https://chat.whatsapp.com/BNLfe97zyaH0xJz2BguK9x?mode=gi_t",
  "spiritual seekers": "https://chat.whatsapp.com/EjUwuKUWos01ZR8Yf21C8Q?mode=gi_t",
  "trekkers & hikers": "https://chat.whatsapp.com/DAdnGALZFZpFJLfc8kuayL",
  "expats in nepal": "https://chat.whatsapp.com/C6qFvanawAPK79RPXGLGEQ?mode=gi_t",
  "solo female travelers": "https://chat.whatsapp.com/Cj26Mvt0VxpKINyTK71tQE?mode=gi_t",
};

function normalizeName(value: string) {
  return value.trim().toLowerCase();
}

export function resolveCommunityWhatsappLink(name?: string | null, dbLink?: string | null) {
  const cleanedDb = (dbLink || "").trim();
  if (cleanedDb) return cleanedDb;
  const key = normalizeName(String(name || ""));
  return COMMUNITY_WHATSAPP_BY_NAME[key] || "";
}

