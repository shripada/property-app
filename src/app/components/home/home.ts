import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';

import { HousingLocation } from '../housing-location/housing-location';
import { HousingLocationInfo } from '../../models/housing-location-info';
import { LocationService } from '../../services/location-service';
import { MockLocationService } from '../../services/mock-location-service';

@Component({
  selector: 'app-home',
  imports: [HousingLocation],
  templateUrl: './home.html',
  styleUrl: './home.css',
  //providers: [LocationService],
})
export class Home {
  locationService: LocationService = inject(LocationService);
  router = inject(Router);

  mode = signal<'normal' | 'edit'>('normal');

  modeString = computed(() =>
    this.mode() === 'edit' ? 'Select items' : 'Click on a card to see details',
  );

  handleLocationClick(housingLocationInfo: HousingLocationInfo) {
    console.log(`Home:${housingLocationInfo.name} is clicked`);

    // If we are in normal mode, we want to
    // navigate the user to the clicked card's or property's
    // details screen. (Dynamic navigation)
    this.router.navigate(['details', housingLocationInfo.id]);
  }

  handleCheckbox(event: Event) {
    console.log('Checkbox is clicked', (event.target as HTMLInputElement).checked);
    // GOOD. You use update when you want to compute new value for the signal based on its previous value
    this.mode.update((prev) => (prev === 'normal' ? 'edit' : 'normal'));
    // BAD
    //this.mode.set(this.mode() === 'normal'?'edit':'normal')
  }
}
