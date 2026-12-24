import BR from "../../node_modules/country-flag-icons/3x2/BR.svg?no-inline";
import ES from "../../node_modules/country-flag-icons/3x2/ES.svg?no-inline";
import US from "../../node_modules/country-flag-icons/3x2/US.svg?no-inline";

import { texts } from "./texts";

export type Language = keyof typeof texts;

/** Each one by its own name, for who can't read the current one. Pictures, as Windows has no emojis of flags */
export const languages: { code: Language; name: string; flag: string }[] = [
  { code: "en", name: "English", flag: US },
  { code: "pt-BR", name: "Português", flag: BR },
  { code: "es", name: "Español", flag: ES },
];
