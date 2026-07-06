import { describe, it, expect } from 'vitest';
import { Saa } from '../src/index';

describe('Swahili Time Conversions', () => {
  it('should correctly map 07:00 standard to 01:00 (saa moja asubuhi)', () => {
    const time = Saa.fromJSDate(new Date(2026, 6, 6, 7, 0));
    expect(time.getHour()).toBe(1);
    expect(time.getPeriod()).toBe('asubuhi');
  });

  it('should correctly map 06:00 standard to 12:00 (saa kumi na mbili asubuhi)', () => {
    const time = Saa.fromJSDate(new Date(2026, 6, 6, 6, 0));
    expect(time.getHour()).toBe(12);
    expect(time.getPeriod()).toBe('asubuhi');
  });

  it('should correctly switch over late night contexts at 04:00 to alfajiri', () => {
    const time = Saa.fromJSDate(new Date(2026, 6, 6, 4, 15));
    expect(time.getPeriod()).toBe('alfajiri');
  });

  it('should correctly round up the hour when minute is 45 (kasorobo boundary)', () => {
    const time = Saa.fromJSDate(new Date(2026, 6, 6, 7, 45));
    expect(time.format('saa hw mw')).toBe('saa mbili kasorobo');
  });
});

describe('getHour()', () => {
  const cases: [number, number][] = [
    [0, 6],   // midnight  -> saa 6
    [1, 7],   // 01:00     -> saa 7
    [2, 8],
    [3, 9],
    [4, 10],
    [5, 11],
    [6, 12],  // 06:00     -> saa 12
    [7, 1],
    [8, 2],
    [9, 3],
    [10, 4],
    [11, 5],
    [12, 6],  // noon      -> saa 6
    [13, 7],
    [14, 8],
    [15, 9],
    [16, 10],
    [17, 11],
    [18, 12], // 18:00     -> saa 12
    [19, 1],
    [20, 2],
    [21, 3],
    [22, 4],
    [23, 5],
  ];

  cases.forEach(([stdHour, expected]) => {
    it(`maps ${String(stdHour).padStart(2, '0')}:00 standard to Swahili hour ${expected}`, () => {
      const time = Saa.fromJSDate(new Date(2026, 6, 6, stdHour, 0));
      expect(time.getHour()).toBe(expected);
    });
  });
});

describe('getPeriod()', () => {
  const cases: [number, string][] = [
    [0, 'usiku'],
    [1, 'usiku'],
    [2, 'usiku'],
    [3, 'usiku'],
    [4, 'alfajiri'],
    [5, 'alfajiri'],
    [6, 'asubuhi'],
    [7, 'asubuhi'],
    [10, 'asubuhi'],
    [11, 'asubuhi'],
    [12, 'mchana'],
    [13, 'mchana'],
    [15, 'mchana'],
    [16, 'jioni'],
    [17, 'jioni'],
    [18, 'jioni'],
    [19, 'usiku'],
    [22, 'usiku'],
    [23, 'usiku'],
  ];

  cases.forEach(([stdHour, expected]) => {
    it(`returns "${expected}" for ${String(stdHour).padStart(2, '0')}:00`, () => {
      const time = Saa.fromJSDate(new Date(2026, 6, 6, stdHour, 0));
      expect(time.getPeriod()).toBe(expected);
    });
  });
});

describe('format() with colloquial mw token', () => {
  it('kamili for :00', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 0));
    expect(t.format('saa hw mw p')).toBe('saa moja kamili asubuhi');
  });

  it('na robo for :15', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 11, 15));
    expect(t.format('saa hw mw p')).toBe('saa tano na robo asubuhi');
  });

  it('na nusu for :30', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 14, 30));
    expect(t.format('saa hw mw p')).toBe('saa nane na nusu mchana');
  });

  it('kasorobo for :45 with hour bump', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 45));
    expect(t.format('saa hw mw p')).toBe('saa mbili kasorobo asubuhi');
  });

  it('regular minutes for :20', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 9, 20));
    expect(t.format('saa hw mw p')).toBe('saa tatu na dakika ishirini asubuhi');
  });

  it('06:00 AM renders correctly', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 6, 0));
    expect(t.format('saa hw mw p')).toBe('saa kumi na mbili kamili asubuhi');
  });

  it('18:00 PM renders correctly', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 18, 0));
    expect(t.format('saa hw mw p')).toBe('saa kumi na mbili kamili jioni');
  });

  it('19:00 PM renders correctly', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 19, 0));
    expect(t.format('saa hw mw p')).toBe('saa moja kamili usiku');
  });
});

describe('format() numeric tokens', () => {
  it('H gives unpadded hour', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 5));
    expect(t.format('H')).toBe('1');
  });

  it('HH gives zero-padded hour', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 5));
    expect(t.format('HH')).toBe('01');
  });

  it('mm gives zero-padded minutes', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 5));
    expect(t.format('mm')).toBe('05');
  });
});

describe('strictNumeric mode', () => {
  it('renders :45 without hour bump when strictNumeric is true', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 45), { strictNumeric: true });
    expect(t.format('saa hw mw p')).toBe('saa moja na dakika arobaini na tano asubuhi');
  });

  it('renders :15 literally when strictNumeric is true', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 15), { strictNumeric: true });
    expect(t.format('saa hw mw p')).toBe('saa moja na dakika kumi na tano asubuhi');
  });

  it('kamili still renders for :00 when strictNumeric is true', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 0), { strictNumeric: true });
    expect(t.format('saa hw mw p')).toBe('saa moja kamili asubuhi');
  });

  it('can override strictNumeric per format call', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 7, 45));
    expect(t.format('saa hw mw p', { strictNumeric: true })).toBe(
      'saa moja na dakika arobaini na tano asubuhi'
    );
  });
});

describe('kasorobo boundary crossings', () => {
  it('17:45 -> kasorobo bumps into jioni (18:00 = jioni)', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 17, 45));
    expect(t.format('saa hw mw p')).toBe('saa kumi na mbili kasorobo jioni');
  });

  it('23:45 -> kasorobo bumps to 00:00 next day (usiku)', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 23, 45));
    expect(t.format('saa hw mw p')).toBe('saa sita kasorobo usiku');
  });

  it('05:45 -> kasorobo bumps to 06:00 (asubuhi)', () => {
    const t = Saa.fromJSDate(new Date(2026, 6, 6, 5, 45));
    expect(t.format('saa hw mw p')).toBe('saa kumi na mbili kasorobo asubuhi');
  });
});
