/* eslint-disable @typescript-eslint/consistent-indexed-object-style */
export type MapToCssVars<T extends {[key: string]: string}> = {[Key in keyof T]: T[Key] | `var(--${string & Key})`};
type MappedThemeVars<T extends {[key: string]: string}> = MapToCssVars<T>;

export type ThemeConfig = {[key: string]: {[key: string]: string}};
export type NoThemeConfig = {[key: string]: string};
export type ThemeUnion = NoThemeConfig | ThemeConfig;

export type GetThemeType<T extends ThemeUnion> = T extends Record<string, never>
    ? T
    : T extends ThemeConfig
        ? MappedThemeVars<T[keyof T]>
        : T extends NoThemeConfig
            ? MappedThemeVars<T>
            : never;

type CheckSEmpty<S extends ThemeUnion> = S extends Record<string, never>
    ? undefined
    : S extends ThemeConfig
        ? keyof S
        : undefined;
type CheckDEmpty<D extends ThemeUnion, S extends ThemeUnion> = D extends Record<string, never>
    ? CheckSEmpty<S>
    : D extends ThemeConfig
        ? keyof D
        : CheckSEmpty<S>;
export type ThemeList<T extends ThemeUnion, D extends ThemeUnion, S extends ThemeUnion>
    = T extends Record<string, never>
        ? CheckDEmpty<D, S>
        : T extends ThemeConfig
            ? keyof T
            : CheckDEmpty<D, S>;

type ThemeDefaultConfig<T extends ThemeUnion, D extends ThemeUnion, S extends ThemeUnion>
    = ThemeList<T, D, S> extends undefined ? {
        customContrastTheme?: never;
        defaultTheme?: never;
        highContrastTheme?: never;
        lowContrastTheme?: never;
        prefersDarkTheme?: never;
    } : {
        customContrastTheme?: ThemeList<T, D, S>;
        defaultTheme: ThemeList<T, D, S>;
        highContrastTheme?: ThemeList<T, D, S>;
        lowContrastTheme?: ThemeList<T, D, S>;
        prefersDarkTheme?: ThemeList<T, D, S>;
    };

export type GenerateThemesProps<T extends ThemeUnion, D extends ThemeUnion, S extends ThemeUnion> = {
    baseColors: T;
    derivedColors: D;
    shadows: S;
} & ThemeDefaultConfig<T, D, S>;