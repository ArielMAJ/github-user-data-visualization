import enAccount from "./en/account.json";
import enApp from "./en/app.json";
import enCharts from "./en/charts.json";
import esAccount from "./es/account.json";
import esApp from "./es/app.json";
import esCharts from "./es/charts.json";
import ptAccount from "./pt-BR/account.json";
import ptApp from "./pt-BR/app.json";
import ptCharts from "./pt-BR/charts.json";

const english = { app: enApp, account: enAccount, charts: enCharts };
export type Texts = typeof english;

/** To add a language, copy the files of another one, translate them, and add it here and in `languages.ts` */
export const texts = {
  en: english,
  "pt-BR": { app: ptApp, account: ptAccount, charts: ptCharts },
  es: { app: esApp, account: esAccount, charts: esCharts },
} satisfies Record<string, Texts>;

type Paths<T> = {
  [Key in keyof T & string]: T[Key] extends string
    ? Key
    : `${Key}.${Paths<T[Key]>}`;
}[keyof T & string];

export type TextKey = Paths<Texts>;

export interface Message {
  key: TextKey;
  params?: Record<string, string>;
}
