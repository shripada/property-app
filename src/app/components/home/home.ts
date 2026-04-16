import { Component, inject } from '@angular/core';
import { HousingLocation } from '../housing-location/housing-location';
import { HousingLocationInfo } from '../../models/housing-location-info';
import { LocationService } from '../../services/location-service';
import { MockLocationService } from '../../services/mock-location-service';

@Component({
  selector: 'app-home',
  imports: [HousingLocation],
  templateUrl: './home.html',
  styleUrl: './home.css',
  providers: [{ provide: LocationService, useClass: MockLocationService }],
})
export class Home {
  locationService: LocationService = inject(LocationService);

  handleLocationClick(housingLocationInfo: HousingLocationInfo) {
    console.log(`Home:${housingLocationInfo.name} is clicked`);
  }
}
