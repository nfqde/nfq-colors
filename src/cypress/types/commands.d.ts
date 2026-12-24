/// <reference types="cypress" />

export interface ColorChainers<Subject> {
    /**
     * Custom Chai assertion that checks if the given subject is a dark color (luma below 131 of 255).
     * Accepts any CSS color format the browser understands.
     *
     * @example
     * ```
     * expect('rgb(20, 20, 20)').to.be.dark
     * cy.getCy('Button').should('have.css', 'background-color').and('be.dark')
     * ```
     */
    (chainer: 'be.dark'): Cypress.Chainable<Subject>;
    /**
     * Custom Chai assertion that checks if the given subject is not a dark color (luma of 131 or more of 255).
     * Accepts any CSS color format the browser understands.
     *
     * @example
     * ```
     * expect('rgb(240, 240, 240)').to.not.be.dark
     * cy.getCy('Button').should('have.css', 'background-color').and('not.be.dark')
     * ```
     */
    // eslint-disable-next-line @typescript-eslint/unified-signatures
    (chainer: 'not.be.dark'): Cypress.Chainable<Subject>;
    /**
     * Custom Chai assertion that checks if the given subject is darker (has a lower luma) than another color.
     * Accepts any CSS color format the browser understands for both colors.
     *
     * @example
     * ```
     * expect('rgb(0, 0, 128)').to.be.darker('rgb(0, 0, 255)')
     * cy.getCy('Button').should('have.css', 'background-color').and('be.darker', 'rgb(0, 0, 255)')
     * ```
     */
    (chainer: 'be.darker', otherColor: string): Cypress.Chainable<Subject>;
    /**
     * Custom Chai assertion that checks if the given subject is not darker (has the same or a higher luma) than another color.
     * Accepts any CSS color format the browser understands for both colors.
     *
     * @example
     * ```
     * expect('rgb(0, 0, 255)').to.not.be.darker('rgb(0, 0, 128)')
     * cy.getCy('Button').should('have.css', 'background-color').and('not.be.darker', 'rgb(0, 0, 128)')
     * ```
     */
    // eslint-disable-next-line @typescript-eslint/unified-signatures
    (chainer: 'not.be.darker', otherColor: string): Cypress.Chainable<Subject>;
    /**
     * Custom Chai assertion that checks if the given subject is a specific color.
     * Both colors are compared as the sRGB channels the browser paints (each channel may differ by 1), so any CSS color format works,
     * `var()` included.
     *
     * @example
     * ```
     * expect('rgb(255, 0, 0)').to.be.colored('#ff0000')
     * cy.getCy('Button').should('have.css', 'background-color').and('be.colored', 'var(--primary-color)')
     * ```
     */
    // eslint-disable-next-line @typescript-eslint/unified-signatures
    (chainer: 'be.colored', color: string): Cypress.Chainable<Subject>;
    /**
     * Custom Chai assertion that checks if the given subject is not a specific color.
     * Both colors are compared as the sRGB channels the browser paints (each channel may differ by 1), so any CSS color format works,
     * `var()` included.
     *
     * @example
     * ```
     * expect('rgb(255, 0, 0)').to.not.be.colored('#0000ff')
     * cy.getCy('Button').should('have.css', 'background-color').and('not.be.colored', 'var(--primary-color)')
     * ```
     */
    // eslint-disable-next-line @typescript-eslint/unified-signatures
    (chainer: 'not.be.colored', color: string): Cypress.Chainable<Subject>;
    /**
     * Custom Chai assertion that checks if the given subject is a gradient with specific stop colors, in order.
     * The stop colors are compared like in `be.colored`.
     *
     * @example
     * ```
     * expect('linear-gradient(rgb(255, 0, 0), rgb(0, 0, 255))').to.be.gradient(['#ff0000', '#0000ff'])
     * cy.getCy('Hero').should('have.css', 'background-image').and('be.gradient', ['var(--start-color)', 'var(--end-color)'])
     * ```
     */
    (chainer: 'be.gradient', colors: string[]): Cypress.Chainable<Subject>;
    /**
     * Custom Chai assertion that checks if the given subject is not a gradient with specific stop colors.
     * The stop colors are compared like in `be.colored`.
     *
     * @example
     * ```
     * expect('linear-gradient(rgb(255, 0, 0), rgb(0, 0, 255))').to.not.be.gradient(['#00ff00', '#0000ff'])
     * cy.getCy('Hero').should('have.css', 'background-image').and('not.be.gradient', ['#00ff00', '#0000ff'])
     * ```
     */
    // eslint-disable-next-line @typescript-eslint/unified-signatures
    (chainer: 'not.be.gradient', colors: string[]): Cypress.Chainable<Subject>;
}