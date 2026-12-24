/* eslint-disable promise/prefer-await-to-then, promise/catch-or-return, max-lines-per-function */
import {
    darken,
    lighten,
    translucify
} from '../../src/colorManip';

describe('Test color functions', () => {
    context('Test darken function', () => {
        it('Is a funtion', () => {
            expect(darken, 'darken').to.be.a('function');
        });

        it('Returns a relative oklch color', () => {
            expect(darken('#0000ff', 50)).to.eq('oklch(from #0000ff calc(l * (1 - 50 / 100)) calc(c * (1 - 50 / 100)) h)');
        });

        it('Throws if color is not a string', () => {
            expect(() => darken(0, 50)).to.throw('Color must be of type string');
        });
    });

    context('Test lighten function', () => {
        it('Is a funtion', () => {
            expect(lighten, 'lighten').to.be.a('function');
        });

        it('Returns a relative oklch color', () => {
            expect(lighten('#0000ff', 50)).to.eq('oklch(from #0000ff calc(l + (1 - l) * 50 / 100) calc(c * (1 - 50 / 100)) h)');
        });

        it('Throws if color is not a string', () => {
            expect(() => lighten(0, 50)).to.throw('Color must be of type string');
        });
    });

    context('Test translucify function', () => {
        it('Is a funtion', () => {
            expect(translucify, 'translucify').to.be.a('function');
        });

        it('Returns a relative hsl color with the alpha', () => {
            expect(translucify('#0000ff', 0.5)).to.eq('hsl(from #0000ff h s l / 0.5)');
        });

        it('Throws if color is not a string', () => {
            expect(() => translucify(0, 0.5)).to.throw('Color must be of type string');
        });
    });
});