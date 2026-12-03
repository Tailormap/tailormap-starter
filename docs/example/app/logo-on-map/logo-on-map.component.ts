import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpClient } from '@angular/common/http';
import { combineLatest, map, Observable } from 'rxjs';
import { FeatureModel } from '@tailormap-viewer/api';
import { FeatureHelper, MapService } from '@tailormap-viewer/map';

interface LocationServerResponse {
  response: { docs: Array<{ centroide_ll: string }> };
}

// Lookup the address of B3Partners HQ using the PDOK Locatieserver
const LOCATION_URL = 'https://api.pdok.nl/bzk/locatieserver/search/v3_1/free?q=Atoomweg%2050%203542AB%20Utrecht&rows=1&fl=centroide_ll';

/**
 * Shows the B3Partners logo on the map, on the location of the B3Partners office. The logo is drawn by the map in a vector layer, so it
 * moves along with the map while panning and zooming. This component has no HTML of its own: it only adds the layer while it is shown.
 */
@Component({
  selector: 'tm-logo-on-map',
  templateUrl: './logo-on-map.component.html',
})
export class LogoOnMapComponent {
  private mapService = inject(MapService);
  private httpClient = inject(HttpClient);

  constructor() {
    const location$: Observable<FeatureModel | null> = combineLatest([
      this.httpClient.get<LocationServerResponse>(LOCATION_URL),
      this.mapService.getProjectionCode$(),
    ]).pipe(
      map(([ result, projectionCode ]) => {
        const pointWkt = result.response?.docs?.[0]?.centroide_ll;
        if (!pointWkt) {
          return null;
        }
        // The location is in WGS84, the feature must be in the projection of the map
        return { __fid: 'b3partners', attributes: {}, geometry: FeatureHelper.transformGeometry(pointWkt, 'EPSG:4326', projectionCode) };
      }),
    );
    // The layer is removed when the subscription ends, when this component is destroyed
    this.mapService.renderFeatures$('logo-on-map', location$, {
      pointImage: 'assets/b3p-mark.svg',
      pointImageWidth: 30,
      pointImageHeight: 30,
    }, { updateWhileAnimating: true })
      .pipe(takeUntilDestroyed())
      .subscribe();
  }
}
