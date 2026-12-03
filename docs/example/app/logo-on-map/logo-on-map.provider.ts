import { EnvironmentProviders, inject, provideEnvironmentInitializer } from '@angular/core';
import { ComponentRegistrationService } from '@tailormap-viewer/core';
import { LogoOnMapComponent } from './logo-on-map.component';

/**
 * Shows the logo on the map. Add provideLogoOnMap() to the providers in main.ts.
 */
export function provideLogoOnMap(): EnvironmentProviders {
  return provideEnvironmentInitializer(() => {
    inject(ComponentRegistrationService).registerComponent('map', { type: 'LOGO_ON_MAP', component: LogoOnMapComponent });
  });
}
