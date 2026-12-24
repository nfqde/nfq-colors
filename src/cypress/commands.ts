/* eslint-disable no-underscore-dangle */
type Rgba = [number, number, number, number];

/**
 * Converts any CSS color the browser understands (hex, `rgb()`, `hsl()`, `color()`, `oklch()`, relative colors, ...) into the
 * sRGB channels the browser paints. The color is painted onto a 1×1 canvas and the pixel is read back, so every color format
 * ends up in the same `[r, g, b, a]` form (each channel 0 to 255).
 *
 * @param colorString The CSS color to convert. It must not contain `var()`, resolve variables first with `resolveColor`.
 * @returns The painted channels, or `null` if the string is not a valid CSS color.
 *
 * @example
 * ```ts
 * toRgba('oklch(0.5 0 0)'); // [99, 99, 99, 255]
 * ```
 */
const toRgba = (colorString: string): Rgba | null => {
    if (!CSS.supports('color', colorString)) return null;

    const canvas = document.createElement('canvas');

    canvas.width = 1;
    canvas.height = 1;

    const context = canvas.getContext('2d');

    if (!context) return null;

    context.fillStyle = colorString;
    context.fillRect(0, 0, 1, 1);

    const {data} = context.getImageData(0, 0, 1, 1);

    return [data[0], data[1], data[2], data[3]];
};

/**
 * Resolves a color that contains `var()` in the given document. A temporary element gets the color, and the browser's computed
 * value (with all variables and relative colors resolved) is read back.
 *
 * @param doc         The document whose custom properties are used.
 * @param colorString The color to resolve, for example `var(--primary-color)`.
 * @returns The computed color of the temporary element.
 *
 * @example
 * ```ts
 * cy.document().then(doc => resolveColor(doc, 'var(--primary-color)'));
 * ```
 */
const resolveColor = (doc: Document, colorString: string) => {
    const element = doc.createElement('span');

    element.style.color = colorString;
    doc.body.appendChild(element);

    const computed = doc.defaultView!.getComputedStyle(element).color;

    element.remove();

    return computed;
};

/**
 * Splits a string at a separator, but only where the separator is not inside parentheses.
 *
 * @param value     The string to split.
 * @param separator The separator character, for example `,` or a space.
 * @returns The trimmed, non-empty parts.
 *
 * @example
 * ```ts
 * splitTopLevel('oklch(0.5 0 0) 10%, red', ','); // ['oklch(0.5 0 0) 10%', 'red']
 * ```
 */
const splitTopLevel = (value: string, separator: string) => {
    const parts: string[] = [];
    let depth = 0;
    let current = '';

    for (const char of value) {
        if (char === separator && depth === 0) {
            parts.push(current);
            current = '';
        } else {
            current += char;
        }

        if (char === '(') depth++;
        if (char === ')') depth--;
    }

    parts.push(current);

    return parts.map(part => part.trim()).filter(Boolean);
};

/**
 * Reads the stop colors of the first gradient in a CSS `background` or `background-image` value, in order.
 * Every argument of the gradient function is shortened from the end (positions like `10%`) until the browser accepts it as a color;
 * arguments without a color (angles, `to right`, `circle at center`, interpolation hints) are skipped.
 * Any color format the browser understands works, `oklch()` and `color()` included.
 *
 * @param gradientString The gradient, for example `linear-gradient(90deg, oklch(0.5 0 0) 10%, red)`.
 * @returns The stop colors, for example `['oklch(0.5 0 0)', 'red']`.
 *
 * @example
 * ```ts
 * getGradientStops('linear-gradient(to right, rgb(0, 0, 99), red 80%)'); // ['rgb(0, 0, 99)', 'red']
 * ```
 */
const getGradientStops = (gradientString: string) => {
    const start = gradientString.indexOf('(');
    const [gradientArguments = ''] = splitTopLevel(gradientString.slice(start + 1), ')');
    const stops: string[] = [];

    splitTopLevel(gradientArguments, ',').forEach(argument => {
        const tokens = splitTopLevel(argument, ' ');

        for (let {length} = tokens; length > 0; length--) {
            const candidate = tokens.slice(0, length).join(' ');

            if (CSS.supports('color', candidate)) {
                stops.push(candidate);
                break;
            }
        }
    });

    return stops;
};

/**
 * Formats painted channels for assertion messages.
 *
 * @param rgba The channels from `toRgba`, or `null` for an invalid color.
 * @returns The channels as an `rgba()` string, or `invalid color`.
 *
 * @example
 * ```ts
 * formatRgba([255, 0, 0, 255]); // 'rgba(255, 0, 0, 255)'
 * ```
 */
const formatRgba = (rgba: Rgba | null) => (rgba ? `rgba(${rgba.join(', ')})` : 'invalid color');

/**
 * Compares two painted colors. Each channel may differ by 1, because the browser rounds differently depending on the color space
 * a color was written in.
 *
 * @param actual   The painted channels of the subject.
 * @param expected The painted channels of the expected color.
 * @returns `true` if both colors are valid and every channel differs by at most 1.
 *
 * @example
 * ```ts
 * isSameRgba([255, 0, 0, 255], [254, 0, 0, 255]); // true
 * ```
 */
const isSameRgba = (actual: Rgba | null, expected: Rgba | null) => Boolean(
    actual && expected && actual.every((channel, index) => Math.abs(channel - expected[index]) <= 1)
);

/**
 * Calculates the luma of painted channels (ITU-R BT.709 weights on the 0 to 255 channels).
 *
 * @param rgba The painted channels.
 * @returns The luma between 0 (black) and 255 (white).
 *
 * @example
 * ```ts
 * getLuma([255, 255, 255, 255]); // 255
 * ```
 */
// eslint-disable-next-line @nfq/no-magic-numbers
const getLuma = (rgba: Rgba) => 0.2126 * rgba[0] + 0.7152 * rgba[1] + 0.0722 * rgba[2];

/**
 * A Chai assertion utility for checking if a color is dark.
 * This function adds a custom assertion method `dark` to Chai. A color is dark when its luma is below 131 (of 255).
 * Any CSS color format the browser understands is accepted, so computed values like `oklch(...)` from `have.css` work too.
 *
 * @param chai The Chai assertion library instance.
 *
 * @example
 * ```tsx
 * chai.use(hasDarkColor);
 * expect('rgb(20, 20, 20)').to.be.dark;
 * cy.getCy('Button').should('have.css', 'background-color').and('be.dark');
 * ```
 */
const hasDarkColor = (chai: Chai.ChaiStatic) => {
    /**
     * Asserts that the subject is a dark color.
     *
     * @param this The Chai assertion context.
     */
    function assertDarkColor(this: Chai.AssertionStatic) {
        const actual = toRgba(this._obj as string);

        this.assert(
            // eslint-disable-next-line @nfq/no-magic-numbers
            actual !== null && getLuma(actual) < 131,
            'expected #{this} to be a dark color',
            'expected #{this} not to be a dark color',
            this._obj
        );
    }

    chai.Assertion.addMethod('dark', assertDarkColor);
};

/**
 * A Chai assertion utility for comparing the brightness of two colors.
 * This function adds a custom assertion method `darker` to Chai, which checks that the subject has a lower luma than the color
 * given as argument. Any CSS color format the browser understands is accepted for both colors.
 *
 * @param chai The Chai assertion library instance.
 *
 * @example
 * ```tsx
 * chai.use(hasDarkerColor);
 * expect('rgb(0, 0, 128)').to.be.darker('rgb(0, 0, 255)');
 * cy.getCy('Button').should('have.css', 'background-color').and('be.darker', 'rgb(0, 0, 255)');
 * ```
 */
const hasDarkerColor = (chai: Chai.ChaiStatic) => {
    /**
     * Asserts that the subject is darker than another color.
     *
     * @param this       The Chai assertion context.
     * @param otherColor The color the subject is compared with.
     */
    function assertDarkerColor(this: Chai.AssertionStatic, otherColor: string) {
        const actual = toRgba(this._obj as string);
        const other = toRgba(otherColor);

        this.assert(
            actual !== null && other !== null && getLuma(actual) < getLuma(other),
            `expected #{this} to be a darker color than ${otherColor}`,
            `expected #{this} not to be a darker color than ${otherColor}`,
            this._obj
        );
    }

    chai.Assertion.addMethod('darker', assertDarkerColor);
};

/**
 * A Chai assertion utility for checking if two colors are equal.
 * This function adds a custom assertion method `colored` to Chai, allowing tests to verify
 * if a given color matches an expected color, including CSS variables.
 * Both colors are compared as the sRGB channels the browser paints, so any CSS color format works (hex, `rgb()`, `oklch()`,
 * the relative colors from `darken`, `lighten` and `translucify`), and each channel may differ by 1.
 *
 * @param chai The Chai assertion library instance.
 *
 * @example
 * ```tsx
 * chai.use(ColorsEqual);
 * expect('rgb(255, 0, 0)').to.be.colored('#ff0000'); // Direct color comparison
 * expect('rgb(255, 0, 0)').to.be.colored('var(--primary-color)'); // CSS variable comparison
 * ```
 */
const ColorsEqual = (chai: Chai.ChaiStatic) => {
    /**
     * Asserts that the given color matches an expected color.
     * The comparison supports both direct color values (e.g., `rgb(255, 0, 0)`, `#ff0000`)
     * and CSS variables (`var(--primary-color)`), resolving the actual color from the document.
     *
     * @param this        The Chai assertion context.
     * @param colorString The expected color string, which can be a direct color or a CSS variable.
     *
     * @example
     * ```tsx
     * expect('rgb(0, 128, 0)').to.be.colored('green'); // Direct match
     * expect('rgb(0, 128, 0)').to.be.colored('var(--success-color)'); // Resolving a CSS variable
     * ```
     */
    function assertColors(this: Chai.AssertionStatic, colorString: string) {
        const actual = toRgba(this._obj as string);

        /**
         * Runs the assertion against the expected color.
         *
         * @param expectedColor The expected color without `var()`.
         */
        const compare = (expectedColor: string) => {
            const expected = toRgba(expectedColor);

            this.assert(
                isSameRgba(actual, expected),
                'expected #{act} to be the same color as #{exp}',
                'expected #{act} to be a different color than #{exp}',
                formatRgba(expected),
                formatRgba(actual)
            );
        };

        if (colorString.includes('var(')) {
            cy.document().then(doc => compare(resolveColor(doc, colorString)));
        } else {
            compare(colorString);
        }
    }

    chai.Assertion.addMethod('colored', assertColors);
};

/**
 * A Chai assertion utility for comparing gradients.
 * This function adds a custom assertion method `gradient` to Chai, allowing tests to verify
 * whether the colors in a gradient match the expected colors, including CSS variables.
 * The stop colors are compared as the sRGB channels the browser paints, like in `colored`.
 *
 * @param chai The Chai assertion library instance.
 *
 * @example
 * ```tsx
 * chai.use(GradientsEqual);
 * expect('linear-gradient(rgb(255, 0, 0), rgb(0, 0, 255))').to.be.gradient(['rgb(255, 0, 0)', 'rgb(0, 0, 255)']);
 * expect('linear-gradient(var(--primary-color), var(--secondary-color))').to.be.gradient(['var(--primary-color)', 'var(--secondary-color)']);
 * ```
 */
const GradientsEqual = (chai: Chai.ChaiStatic) => {
    /**
     * Asserts that a given gradient matches an expected set of colors.
     * This assertion supports both direct color values (e.g., `rgb(255, 0, 0)`, `#ff0000`)
     * and CSS variables (`var(--primary-color)`), resolving the actual colors from the document.
     *
     * @param this           The Chai assertion context.
     * @param expectedColors An array of expected color strings, which can be direct colors or CSS variables.
     *
     * @example
     * ```tsx
     * expect('linear-gradient(rgb(0, 255, 0), rgb(0, 0, 255))')
     *     .to.be.gradient(['rgb(0, 255, 0)', 'rgb(0, 0, 255)']);
     *
     * expect('linear-gradient(var(--start-color), var(--end-color))')
     *     .to.be.gradient(['var(--start-color)', 'var(--end-color)']);
     * ```
     */
    function assertGradient(this: Chai.AssertionStatic, expectedColors: string[]) {
        const gradientStops = getGradientStops(this._obj as string);

        cy.document().then(doc => {
            const compareArray = gradientStops.map((stopColor, index) => {
                const actual = toRgba(stopColor);
                const expectedColor = expectedColors[index] as string | undefined;
                const expected = expectedColor
                    ? toRgba(expectedColor.includes('var(') ? resolveColor(doc, expectedColor) : expectedColor)
                    : null;

                return {
                    actual: formatRgba(actual),
                    cond: isSameRgba(actual, expected),
                    expected: formatRgba(expected)
                };
            });

            this.assert(
                // eslint-disable-next-line promise/always-return -- the assertion is the result, Cypress ignores the callback's value.
                compareArray.length === expectedColors.length && compareArray.every(({cond}) => cond),
                'expected #{act} to be the same color as #{exp}',
                'expected #{act} to be a different color than #{exp}',
                compareArray.map(({expected}) => expected).join(', '),
                compareArray.map(({actual}) => actual).join(', ')
            );
        });
    }

    chai.Assertion.addMethod('gradient', assertGradient);
};

chai.use(hasDarkColor);
chai.use(hasDarkerColor);
chai.use(ColorsEqual);
chai.use(GradientsEqual);