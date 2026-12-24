import React from 'react';

import '../../src/cypress/commands';
import {darken, lighten, translucify} from '../../src/colorManip';

/**
 * Mounts a box with the given background color inside an element that defines `--base` as blue.
 *
 * @param background The background color of the box.
 */
const mountBox = (background: string) => {
    cy.mount(
        <div style={{['--base' as string]: '#0000ff'}}>
            <div data-cy="Box" style={{background, height: 10, width: 10}} />
        </div>
    );
};

describe('Rendered colors', () => {
    it('darkens without shifting the hue', () => {
        mountBox(darken('#0000ff', 50));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.colored', 'rgb(0, 0, 99)');
    });

    it('darkens to black at 100', () => {
        mountBox(darken('#ff0000', 100));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.colored', '#000000');
    });

    it('lightens to white at 100', () => {
        mountBox(lighten('#0000ff', 100));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.colored', '#ffffff');
    });

    it('lightens a grey to the middle grey at 50', () => {
        mountBox(lighten('#000000', 50));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.colored', 'rgb(99, 99, 99)');
    });

    it('keeps the color unchanged at 0', () => {
        mountBox(darken('#3366cc', 0));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.colored', '#3366cc');
    });

    it('sets the alpha with translucify', () => {
        mountBox(translucify('#0000ff', 0.5));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.colored', 'rgba(0, 0, 255, 0.5)');
    });

    it('works with css variables', () => {
        mountBox(darken('var(--base)', 50));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.colored', 'rgb(0, 0, 99)');
    });
});

describe('Assertions', () => {
    it('reads relative colors with be.dark and be.darker', () => {
        mountBox(darken('#3366cc', 40));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.dark').and('be.darker', '#3366cc');
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('not.be.darker', '#000000');
    });

    it('treats light colors as not dark', () => {
        mountBox(lighten('#3366cc', 80));
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('not.be.dark');
    });

    it('compares against a css variable and fails on a different color', () => {
        cy.document().then(doc => doc.documentElement.style.setProperty('--base', '#0000ff'));
        mountBox('#0000ff');
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('be.colored', 'var(--base)');
        cy.get('[data-cy="Box"]').should('have.css', 'background-color').and('not.be.colored', '#ff0000');
    });

    it('compares gradients with relative stop colors', () => {
        mountBox(`linear-gradient(${darken('#0000ff', 50)}, ${lighten('#0000ff', 100)})`);
        cy.get('[data-cy="Box"]').should('have.css', 'background-image').and('be.gradient', ['rgb(0, 0, 99)', '#ffffff']);
    });

    it('reads gradient stops with angles, positions and any color format', () => {
        mountBox('linear-gradient(90deg, color(srgb 0 0 0.5) 10%, 50%, rgba(0, 0, 255, 0.5) 80% 90%)');
        cy.get('[data-cy="Box"]').should('have.css', 'background-image').and('be.gradient', ['rgb(0, 0, 128)', 'rgba(0, 0, 255, 0.5)', 'rgba(0, 0, 255, 0.5)']);
        cy.get('[data-cy="Box"]').should('have.css', 'background-image').and('not.be.gradient', ['rgb(0, 0, 128)', '#ff0000', 'rgba(0, 0, 255, 0.5)']);
        cy.get('[data-cy="Box"]').should('have.css', 'background-image').and('not.be.gradient', ['rgb(0, 0, 128)']);
    });

    it('accepts any color format in expect', () => {
        expect('color(srgb 0 0 0.5)').to.be.colored('rgb(0, 0, 128)');
        expect('oklch(0.5 0 0)').to.be.colored('rgb(99, 99, 99)');
        expect('#202020').to.be.dark;
        expect('rgb(0, 0, 128)').to.be.darker('rgb(0, 0, 255)');
    });
});
