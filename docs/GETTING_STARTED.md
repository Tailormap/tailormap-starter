# Getting Started
This document describes the first steps to add a custom component to Tailormap, with an example that shows a logo on the map.

The example is in [docs/example](example), laid out like `projects/app/src`: the component in `app/logo-on-map` and its image in
`assets`. It isn't part of the app until you copy it in.

### Add the example to the app

Copy the example into the app:

```bash
cp -r docs/example/* projects/app/src/
```

and add its provider to the app in `projects/app/src/main.ts`:

```typescript
import { provideLogoOnMap } from './app/logo-on-map/logo-on-map.provider';

bootstrapApplication(TailormapRootComponent, {
  providers: [
    provideTailormap(environment),
    provideLogoOnMap(),
  ],
}).catch(error => console.error(error));
```

Now run the application using `npm run start` (restart it if it was running, for the new asset) and visit `http://localhost:4200` in
your browser. If everything went as planned you should see the Tailormap viewer with the B3Partners logo on the location of the
B3Partners office, moving along with the map while you pan and zoom. Use a wide enough browser window: in the mobile layout (small
screens) the viewer has no `map` area, so components registered there aren't shown. `npm run test` runs the test of the component.

Files in `projects/app/src/assets` are served at `assets/`, so the example refers to its image as `assets/b3p-mark.svg`.

### How it works

**Registering the component.** Tailormap has entry points for adding functionality (see the Tailormap API docs). The example adds
something on the map, so `logo-on-map.provider.ts` uses the `ComponentRegistrationService` to register the component in the `map` area:

```typescript
export function provideLogoOnMap(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    inject(ComponentRegistrationService).registerComponent('map', { type: 'LOGO_ON_MAP', component: LogoOnMapComponent });
  });
}
```

A library does the same: it exports a `provideX()` function, which `ng add` of the library adds to the app's providers (see
[Making it a library](#making-it-a-library)).

**Drawing the logo.** `logo-on-map.component.ts` looks up the address with the PDOK Locatieserver, converts the WGS84 point to the
projection of the map, and has the map draw it with the logo as image, in a vector layer of its own:

```typescript
this.mapService.renderFeatures$('logo-on-map', location$, {
  pointImage: 'assets/b3p-mark.svg',
  pointImageWidth: 30,
  pointImageHeight: 30,
}, { updateWhileAnimating: true })
  .pipe(takeUntilDestroyed())
  .subscribe();
```

Because the map draws the logo itself, it moves along while panning and zooming, and it's in the map's layer order. The layer is removed
when the component is destroyed. The component has no HTML of its own: for content in HTML on top of the map, use the component's
template, positioned with CSS and a `z-index` above the map's (1) and below the map controls' (3).

OpenLayers is only used inside the `@tailormap-viewer/map` library (lint enforces this). The example uses its `MapService` and, for
the coordinate conversion, its `FeatureHelper`.

**Testing.** `logo-on-map.component.spec.ts` renders the component with the Angular Testing Library, replaces the `MapService` and
`HttpClient` with stubs made with Vitest's `vi.fn()`, and checks the feature the component hands to the map. The test setup (Vitest config, `test-setup.ts`) comes from the
`@tailormap-viewer/setup` package.

### Your own component

Generate a new component next to it:

```bash
npm run ng -- generate component my-component --project app --prefix tm --skip-import
```

(`--skip-import` because there is no NgModule to add it to: components are standalone.) Register it like the example does, in a provider
of your own or in the same `provideEnvironmentInitializer`.

### Making it a library

Code in `projects/app` is only in images built from your copy of this repository. To use an extension in other Tailormap images, or
next to other extensions, make it an Angular library and publish it as an npm package. A Tailormap image can then add it with `ng add`
(the `ADD_NG_LIBRARIES` build argument does that for you, see the tailormap-viewer README). Your repository stays a copy of this one,
with the library in `projects/` and the app to develop and test it in.

[tailormap-planmonitor-wonen](https://github.com/B3Partners/tailormap-planmonitor-wonen) is a complete, open source example of such a
repository. Look there for any of the files below.

For the logo example, the steps are:

1. Generate the library. Name `@schematics/angular` explicitly, the workspace's default schematics don't have a library generator:

   ```bash
   npm run ng -- generate @schematics/angular:library @my-org/logo-on-map --project-root projects/logo-on-map --prefix tm
   ```

2. Adjust what the generator made, so the Tailormap tools find the library:
   - `angular.json`: rename the project `@my-org/logo-on-map` to `logo-on-map`, give its `test` target the same options as the app's
     (`setupFiles`, `runnerConfig`, `outputFile`) and add a `lint` target like the app's.
   - `projects/logo-on-map/ng-package.json`: `"dest": "../../dist/logo-on-map"` and
     `"assets": ["assets/**/*", "schematics/**/*.json"]`.
   - `projects/logo-on-map/package.json`: add a `publishConfig` with the registry to publish to, `"schematics": "./schematics/collection.json"`
     and `"ng-add": { "save": "dependencies" }`. Remove the `peerDependencies`: the Tailormap version a library works with is checked by
     `ng add` (below).
   - `tsconfig.json`: point the path to the sources, so the app uses them directly (and the dev server reloads on changes):
     `"@my-org/logo-on-map": ["./projects/logo-on-map/src/public-api.ts"]`.
   - `tm-project.json`: add `["@my-org", "logo-on-map"]` to `libraries`.
   - `eslint.config.js`: add `{ dir: 'projects/logo-on-map', tsconfigs: ['tsconfig.lib.json', 'tsconfig.spec.json'], importsRuleArgs: ['@my-org/logo-on-map'] }`
     to `projects`.

3. Move the code in: replace the generated component in `projects/logo-on-map/src/lib` with the files from
   `projects/app/src/app/logo-on-map`, and export the provider from `src/public-api.ts`:

   ```typescript
   export * from './lib/logo-on-map.provider';
   ```

   In `main.ts`, import `provideLogoOnMap` from `@my-org/logo-on-map` instead.

4. Files the app should serve go in the library's `assets/root`, here `projects/logo-on-map/assets/root/logo-on-map/b3p-mark.svg` with
   `pointImage: 'logo-on-map/b3p-mark.svg'`. For development, add the folder to the app's `assets` in `angular.json`:
   `{ "glob": "**/*", "input": "projects/logo-on-map/assets/root", "output": "." }`.

5. Describe what an app needs for the library in `projects/logo-on-map/tm-library.json`. `ng add` of the library reads it:

   ```json
   {
     "$schema": "../../node_modules/@tailormap-viewer/core/schematics/tm-library.schema.json",
     "provider": "provideLogoOnMap",
     "rootAssets": true
   }
   ```

   The schema lists the other options: icons (`assets/icons`), styles, translations and `allowedCommonJsDependencies`
   (CommonJS dependencies of the library, so apps don't get a build warning for them). Copy `schematics/collection.json` and
   `schematics/ng-add/schema.json` from the planmonitor-wonen library: its `ng-add` is the generic one from `@tailormap-viewer/core`.

`npm run test`, `npm run lint` and `npm run build` now also cover the library. Publish it with `npx tm-publish-library --library=logo-on-map`
(or add a `release-logo-on-map` script for that). On publish, `tm-library.json` gets the Tailormap version the library was built
against, and `ng add` refuses a Tailormap that is older or of a later major version. So after upgrading Tailormap with
`npm run upgrade-tailormap`, publish a new version of the library too.

