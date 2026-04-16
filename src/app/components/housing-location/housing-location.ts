import { Component, inject, input, output } from '@angular/core';
import { HousingLocationInfo } from '../../models/housing-location-info';
import { BASE_URL, LocationService } from '../../services/location-service';

@Component({
  selector: 'app-housing-child',
  template: `<p>{{ baseURL }}</p>`,
})
export class HousingChild {
  baseURL = inject(BASE_URL);
}

@Component({
  selector: 'app-housing-location',
  imports: [HousingChild],
  templateUrl: './housing-location.html',
  styleUrl: './housing-location.css',
  //providers: [{ provide: BASE_URL, useValue: 'Blah blah' }],
})
export class HousingLocation {
  location = input.required<HousingLocationInfo>();
  onLocationClick = output<HousingLocationInfo>();
  locationService = inject(LocationService);
  baseURL = inject(BASE_URL);

  handleClick() {
    console.log(`${this.location().name} is clicked`);
    this.onLocationClick.emit(this.location());
    console.log('The base url: ', this.baseURL);
  }
}
