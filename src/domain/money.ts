import type { InstallerConfig } from "./types";

type Market = Pick<InstallerConfig, "locale" | "currency">;

/** Money and number formatting in the installer's locale and currency. Pure, so the engine and the UI share it. */
export function createFormat({ locale, currency }: Market) {
  const moneyFmt = new Intl.NumberFormat(locale, { style: "currency", currency: currency.code, maximumFractionDigits: 0 });
  const compactFmt = new Intl.NumberFormat(locale, { style: "currency", currency: currency.code, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 });
  const numFmt = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 });
  /** Whole units: false precision undermines trust. */
  const money = (x: number) => moneyFmt.format(Math.round(x));
  return {
    money,
    /** Rounds to the nearest 100 for big, uncertain numbers. */
    moneyRough: (x: number) => money(Math.round(x / 100) * 100),
    /** Short axis labels, e.g. £5k or £12.5k. */
    moneyCompact: (x: number) => compactFmt.format(x),
    num: (x: number) => numFmt.format(Math.round(x)),
    /** A tariff in minor units, e.g. 24.5p. */
    rate: (minor: number) => `${minor}${currency.minorUnit}`,
    symbol: moneyFmt.formatToParts(0).find((p) => p.type === "currency")?.value ?? currency.code,
  };
}

export type Format = ReturnType<typeof createFormat>;
