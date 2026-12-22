export const BRAND = "Elhai Enterprise";

/** The name the shop launched with. Databases created before the rename still store it. */
const OLD_BRAND = "Elhai Energy";

/** Swaps the old company name for the current one in text that was saved before the rename. */
export const currentBrand = (text: string) => text.replaceAll(OLD_BRAND, BRAND);

/**
 * The logo: three tilted solar panels stacked into an E, with the sun as the end of the middle arm.
 * Drawn on a 64 x 64 grid. Every logo on the site and every icon file uses these shapes.
 */
export const MARK = {
  bars: ["M17 8H57L52.5 20H12.5Z", "M10.4 26H32L27.5 38H5.9Z", "M3.8 44H43.8L39.3 56H-.7Z"],
  sun: { cx: 42.5, cy: 32, r: 7 },
  viewBox: "-3 0 64 64",
};
