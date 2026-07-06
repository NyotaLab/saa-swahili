/**
 * saa-swahili
 * Lightweight, zero-dependency utility to parse, convert, manipulate,
 * and format standard timezone dates into localized Swahili Time.
 */

// --- Swahili number words (1–59) ---

const ONES: Record<number, string> = {
  0: 'sifuri',
  1: 'moja',
  2: 'mbili',
  3: 'tatu',
  4: 'nne',
  5: 'tano',
  6: 'sita',
  7: 'saba',
  8: 'nane',
  9: 'tisa',
  10: 'kumi',
};

const TENS: Record<number, string> = {
  20: 'ishirini',
  30: 'thelathini',
  40: 'arobaini',
  50: 'hamsini',
};

function numberToSwahili(n: number): string {
  if (n <= 10) return ONES[n];
  if (n < 20) return `kumi na ${ONES[n - 10]}`;
  const ten = Math.floor(n / 10) * 10;
  const one = n % 10;
  if (one === 0) return TENS[ten];
  return `${TENS[ten]} na ${ONES[one]}`;
}

// --- Diurnal context periods ---

type Period = 'alfajiri' | 'asubuhi' | 'mchana' | 'jioni' | 'usiku';

function getPeriodFromStandardHour(h24: number): Period {
  if (h24 >= 4 && h24 <= 5) return 'alfajiri';
  if (h24 >= 6 && h24 <= 11) return 'asubuhi';
  if (h24 >= 12 && h24 <= 15) return 'mchana';
  if (h24 >= 16 && h24 <= 18) return 'jioni';
  // 19-23 and 0-3
  return 'usiku';
}

// --- Swahili hour conversion ---

function toSwahiliHour(h24: number): number {
  let h = (h24 - 6) % 12;
  if (h <= 0) h += 12;
  return h;
}

// --- Format options ---

export interface FormatOptions {
  /** When true, minutes are translated digit-by-digit instead of using colloquial phrases. */
  strictNumeric?: boolean;
}

// --- SaaInstance ---

export class SaaInstance {
  private readonly standardHour: number;
  private readonly minute: number;
  private readonly second: number;
  private readonly sourceDate: Date;
  private opts: FormatOptions;

  constructor(date: Date, options?: FormatOptions) {
    this.sourceDate = new Date(date.getTime());
    this.standardHour = date.getHours();
    this.minute = date.getMinutes();
    this.second = date.getSeconds();
    this.opts = options ?? {};
  }

  /** Returns the Swahili hour integer (1 through 12). */
  getHour(): number {
    return toSwahiliHour(this.standardHour);
  }

  /** Returns the period of day string. */
  getPeriod(): Period {
    return getPeriodFromStandardHour(this.standardHour);
  }

  /**
   * Formats the Swahili time using customizable token patterns.
   *
   * Supported tokens:
   *   H   - Swahili hour numeral (1–12)
   *   HH  - Zero-padded Swahili hour (01–12)
   *   hw  - Swahili hour in words
   *   mm  - Zero-padded minutes (00–59)
   *   mw  - Minutes / relative markers in words
   *   p   - Period indicator string
   */
  format(pattern: string, options?: FormatOptions): string {
    const opts = { ...this.opts, ...options };
    const isKasorobo = !opts.strictNumeric && this.minute === 45;

    // Determine the effective hour and period for formatting
    let effectiveStdHour = this.standardHour;
    if (isKasorobo) {
      effectiveStdHour = (this.standardHour + 1) % 24;
    }

    const swahiliHour = toSwahiliHour(effectiveStdHour);
    const period = getPeriodFromStandardHour(isKasorobo ? effectiveStdHour : this.standardHour);

    // Build replacements — order matters: longer tokens first
    const tokens: [RegExp, string][] = [
      [/HH/g, String(swahiliHour).padStart(2, '0')],
      [/hw/g, numberToSwahili(swahiliHour)],
      [/H/g, String(swahiliHour)],
      [/mm/g, String(this.minute).padStart(2, '0')],
      [/mw/g, this.minuteWord(opts)],
      [/p/g, period],
    ];

    let result = pattern;
    for (const [re, val] of tokens) {
      result = result.replace(re, val);
    }

    return result;
  }

  private minuteWord(opts: FormatOptions): string {
    if (opts.strictNumeric) {
      if (this.minute === 0) return 'kamili';
      return `na dakika ${numberToSwahili(this.minute)}`;
    }
    switch (this.minute) {
      case 0:
        return 'kamili';
      case 15:
        return 'na robo';
      case 30:
        return 'na nusu';
      case 45:
        return 'kasorobo';
      default:
        return `na dakika ${numberToSwahili(this.minute)}`;
    }
  }
}

// --- Static factory ---

export class Saa {
  /**
   * Instantiates a Swahili Time object from a standard JavaScript Date.
   */
  static fromJSDate(date: Date, options?: FormatOptions): SaaInstance {
    return new SaaInstance(date, options);
  }
}
