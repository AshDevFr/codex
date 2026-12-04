/**
 * Colour arithmetic on hex strings: mixing and contrast.
 *
 * Kept free of imports so both the theme and the palette code can use it
 * without depending on each other.
 */

const HEX = /^#[0-9a-f]{6}$/i;
export const isHexColor = (value: unknown): value is string =>
  typeof value === "string" && HEX.test(value);

const channels = (hex: string): [number, number, number] => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
];

/**
 * `share` of `a` mixed into `b`, in sRGB: the same result as CSS
 * `color-mix(in srgb, a share, b)`, as a hex string a test can measure.
 */
export function mixHex(a: string, b: string, share: number): string {
  const ca = channels(a);
  const cb = channels(b);
  return `#${ca
    .map((value, i) =>
      Math.round(value * share + (cb[i] as number) * (1 - share))
        .toString(16)
        .padStart(2, "0"),
    )
    .join("")}`;
}

const luminance = (hex: string): number => {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

/** WCAG contrast ratio between two colours, from 1 to 21. */
export function contrastRatio(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [
    number,
    number,
  ];
  return (hi + 0.05) / (lo + 0.05);
}
