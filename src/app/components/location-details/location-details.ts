import { Component, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { LocationService } from '../../services/location-service';
import { HousingLocationInfo } from '../../models/housing-location-info';

@Component({
  selector: 'app-location-details',
  imports: [],
  templateUrl: './location-details.html',
  styleUrl: './location-details.css',
})
export class LocationDetails {
  // We need to be able to read the id of the location
  // from window location
  // For that angular can provide us the activated route
  // object, and from it we can get the dynamic param from the url
  route: ActivatedRoute = inject(ActivatedRoute);
  housingLocationId = -1;

  locationService: LocationService = inject(LocationService);
  location: HousingLocationInfo | undefined;

  constructor() {
    this.housingLocationId = Number(this.route.snapshot.params['id']);
    console.log('The id of the location: ', this.housingLocationId);

    this.location = this.locationService.getLocationForId(this.housingLocationId);

    LocationDetails.count += 1;
    console.log(`There are ${LocationDetails.count} instances of Details`);
  }

  ngOnInit() {
    console.log('All inputs are ready, component is yet to render');
  }

  ngAfterViewInit() {
    console.log('component is now rendered');
  }
  ngOnDestroy() {
    console.log('LocationDetails is destroyed');
    LocationDetails.count -= 1;
  }

  static count = 0;
}
