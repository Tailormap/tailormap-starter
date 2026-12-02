import { describe, test, expect } from 'vitest';
import { environment as development } from './environment';
import { environment as production } from './environment.prod';

// An example spec: add specs for your own code next to it, as *.spec.ts. `npm test` runs them.
describe('environment', () => {

  test('production build has no development providers', () => {
    expect(production.production).toBe(true);
    expect(production.providers).toEqual([]);
  });

  test('development and production use the same viewer path', () => {
    expect(development.production).toBe(false);
    expect(new URL(development.viewerBaseUrl).pathname).toBe(production.viewerBaseUrl);
  });

});
