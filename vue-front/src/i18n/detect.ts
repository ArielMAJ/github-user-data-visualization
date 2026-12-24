import type { Language } from "./languages";

/** Where most people understand a language, for devices in one that the app doesn't have */
const regions: Partial<Record<Language, string>> = {
  "pt-BR": "BR PT AO MZ CV GW ST TL",
  es: "ES MX AR CO CL PE VE EC GT CU BO DO HN PY SV NI CR PA UY PR GQ",
};

/** The same, as many browsers don't say the region */
const timeZones: Partial<Record<Language, RegExp>> = {
  "pt-BR":
    /^(Brazil\/|America\/(Sao_Paulo|Bahia|Fortaleza|Recife|Maceio|Belem|Araguaina|Santarem|Manaus|Boa_Vista|Porto_Velho|Cuiaba|Campo_Grande|Rio_Branco|Eirunepe|Noronha)$|Europe\/Lisbon$|Atlantic\/(Azores|Madeira|Cape_Verde)$|Africa\/(Luanda|Maputo|Bissau|Sao_Tome)$)/,
  es: /^(Europe\/Madrid$|Atlantic\/Canary$|Africa\/(Ceuta|Malabo)$|America\/(Argentina\/|Buenos_Aires$|Mexico_City$|Monterrey$|Tijuana$|Cancun$|Merida$|Chihuahua$|Hermosillo$|Mazatlan$|Bogota$|Santiago$|Punta_Arenas$|Lima$|Caracas$|Guayaquil$|Guatemala$|Havana$|La_Paz$|Santo_Domingo$|Tegucigalpa$|Asuncion$|El_Salvador$|Managua$|Costa_Rica$|Panama$|Montevideo$|Puerto_Rico$))/,
};

/**
 * The first language of the person that the app has, whatever the country. If it has none of them, the one of the
 * region or of the time zone, and then English.
 */
export const detectLanguage = (
  available: Language[],
  ofPerson: readonly string[],
  timeZone: string,
): Language => {
  const locales = ofPerson.map((tag) => tag.split("-"));
  for (const [code] of locales) {
    const found = available.find((language) => language.split("-")[0] === code);
    if (found) return found;
  }
  return (
    available.find((language) =>
      locales.some((parts) =>
        parts.slice(1).some((it) => regions[language]?.split(" ").includes(it)),
      ),
    ) ??
    available.find((language) => timeZones[language]?.test(timeZone)) ??
    "en"
  );
};
