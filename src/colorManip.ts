import type {NFQColors} from '@emotion/react';

type ThemeColors = NFQColors['themeBaseColors'][keyof NFQColors['themeBaseColors']];

/**
 * The `darken` function is a utility that darkens a given color by a specified percentage.
 * It uses CSS relative color syntax in the OKLCH color space: the lightness and the chroma of the color are both reduced by the
 * percentage while the hue stays the same, so every hue darkens by the same visible amount and reaches black at 100.
 * This function is particularly useful for generating hover or active states for UI elements, ensuring consistent color manipulation across the application.
 * It's essential to provide a valid color string and a percentage value to get the expected result.
 *
 * @param color      The color value from the theme's color palette that needs to be darkened.
 * @param percentage The percentage by which the color should be darkened. It should be a value between 0 (unchanged) and 100 (black).
 * @returns A CSS color string (`oklch(from <color> ...)`) representing the darkened color.
 *
 * @throws Throws an error if the provided color is not of type string.
 *
 * @example
 * ```tsx
 * const darkenedColor = darken(theme.colors.primary, 10);
 * ```
 */
export const darken = <const T extends ThemeColors>(color: T, percentage: number) => {
    if (typeof color !== 'string') throw new Error('Color must be of type string');

    return `oklch(from ${color} calc(l * (1 - ${percentage} / 100)) calc(c * (1 - ${percentage} / 100)) h)` as const;
};

/**
 * The `lighten` function is a utility that lightens a given color by a specified percentage.
 * It uses CSS relative color syntax in the OKLCH color space: the lightness moves the percentage of the way to white and the chroma
 * is reduced by the same percentage while the hue stays the same, so every hue lightens by the same visible amount and reaches white at 100.
 * This function is especially beneficial for generating hover or active states for UI elements, ensuring consistent color manipulation across the application.
 * To achieve the desired lightening effect, it's crucial to provide a valid color string and a percentage value.
 *
 * @param color      The color value from the theme's color palette that needs to be lightened.
 * @param percentage The percentage by which the color should be lightened. It should be a value between 0 (unchanged) and 100 (white).
 * @returns A CSS color string (`oklch(from <color> ...)`) representing the lightened color.
 *
 * @throws Throws an error if the provided color is not of type string.
 *
 * @example
 * ```tsx
 * const lightenedColor = lighten(theme.colors.primary, 10);
 * ```
 */
export const lighten = <const T extends ThemeColors>(color: T, percentage: number) => {
    if (typeof color !== 'string') throw new Error('Color must be of type string');

    return `oklch(from ${color} calc(l + (1 - l) * ${percentage} / 100) calc(c * (1 - ${percentage} / 100)) h)` as const;
};

/**
 * The `translucify` function is a utility designed to make a given color translucent.
 * It uses CSS relative color syntax to keep the color's channels and set its alpha channel to the given value.
 * An alpha the color already has is replaced, not multiplied.
 * This function is particularly useful for creating semi-transparent overlays, backgrounds, or other UI elements that require a touch of transparency.
 * To achieve the desired translucency, it's essential to provide a valid color string and an alpha value.
 *
 * @param color The color value from the theme's color palette that needs to be made translucent.
 * @param alpha The opacity of the resulting color. It should be a value between 0 (fully transparent) and 1 (fully opaque).
 * @returns A CSS color string (`hsl(from <color> h s l / <alpha>)`) representing the translucent color.
 *
 * @throws Throws an error if the provided color is not of type string.
 *
 * @example
 * ```tsx
 * const translucentColor = translucify(theme.colors.primary, 0.5);
 * ```
 */
export const translucify = <const T extends ThemeColors>(color: T, alpha: number) => {
    if (typeof color !== 'string') throw new Error('Color must be of type string');

    return `hsl(from ${color} h s l / ${alpha})` as const;
};