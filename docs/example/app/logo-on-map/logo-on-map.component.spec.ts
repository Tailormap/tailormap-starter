import { describe, test, expect, vi } from 'vitest';
import { render } from '@testing-library/angular';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom, Observable, of } from 'rxjs';
import { FeatureModel } from '@tailormap-viewer/api';
import { MapService } from '@tailormap-viewer/map';
import { LogoOnMapComponent } from './logo-on-map.component';

describe('LogoOnMapComponent', () => {

  test('renders the logo on the location', async () => {
    const httpClient = {
      get: vi.fn(() => of({ response: { docs: [{ centroide_ll: 'POINT(5.04185307 52.11887446)' }] } })),
    };
    const mapService = {
      // In WGS84 itself, so the location doesn't change
      getProjectionCode$: vi.fn(() => of('EPSG:4326')),
      renderFeatures$: vi.fn(() => of(null)),
    };
    await render(LogoOnMapComponent, {
      providers: [
        { provide: MapService, useValue: mapService },
        { provide: HttpClient, useValue: httpClient },
      ],
    });
    expect(mapService.renderFeatures$).toHaveBeenCalledWith(
      'logo-on-map',
      expect.any(Observable),
      expect.objectContaining({ pointImage: 'assets/b3p-mark.svg' }),
      { updateWhileAnimating: true },
    );
    const [ , location$ ] = mapService.renderFeatures$.mock.calls[0] as unknown as [ string, Observable<FeatureModel | null> ];
    expect(await firstValueFrom(location$)).toEqual(expect.objectContaining({ geometry: 'POINT(5.04185307 52.11887446)' }));
  });

});
