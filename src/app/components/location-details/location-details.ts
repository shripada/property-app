import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';
import { LocationService } from '../../services/location-service';
import { HousingLocationInfo } from '../../models/housing-location-info';

@Component({
  selector: 'app-location-details',
  imports: [RouterOutlet],
  templateUrl: './location-details.html',
  styleUrl: './location-details.css',
})
export class LocationDetails {
  router = inject(Router);
  activatedRoute = inject(ActivatedRoute);
  id = input.required<string>(); // name of url param must match the input signal's name for the router to
  // parse the param from browser's location and supply it as an input.

  locationService: LocationService = inject(LocationService);
  location = computed<HousingLocationInfo | undefined>(() => {
    const locationId = Number(this.id());
    return this.locationService.getLocationForId(locationId);
  });

  constructor() {
    LocationDetails.count += 1;
    console.log(`There are ${LocationDetails.count} instances of Details`);
  }

  handleEdit() {
    this.router.navigate(['edit'], {
      relativeTo: this.activatedRoute,
      queryParams: { id: this.id() },
    });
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
