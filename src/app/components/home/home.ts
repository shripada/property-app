import { Component, computed, inject, linkedSignal, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';

import { HousingLocation } from '../housing-location/housing-location';
import { HousingLocationInfo } from '../../models/housing-location-info';
import { LocationService } from '../../services/location-service';
import { HousingLocationInfoViewModel } from '../../models/housing-location-info';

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

  handleLocationClick(housingLocationInfo: HousingLocationInfoViewModel) {
    console.log(`Home:${housingLocationInfo.name} is clicked`);

    // If we are in normal mode, we want to
    // navigate the user to the clicked card's or property's
    // details screen. (Dynamic navigation)
    if (this.mode() === 'normal') {
      this.router.navigate(['details', housingLocationInfo.id]);
      // Go over each view model, and set the selected flag to false
      const viewModels = this.locationsToDisplay().map((vm) => {
        const newVm = { ...vm };
        newVm.selected = false;
        return newVm;
      });
      this.locationsToDisplay.set(viewModels);
    } else {
      const viewModels = this.locationsToDisplay().slice();
      let selectedViewModel = viewModels.find((vm) => vm.id === housingLocationInfo.id);
      if (selectedViewModel) {
        selectedViewModel.selected = !selectedViewModel.selected;
      }
      this.locationsToDisplay.set(viewModels);
    }
  }

  locationsToDisplay = linkedSignal<HousingLocationInfoViewModel[]>(() => {
    const viewLocations = this.locationService.getAllLocations().map((hl) => {
      return { ...hl, selected: false };
    });
    return viewLocations;
  });

  handleCheckbox(event: Event) {
    console.log('Checkbox is clicked', (event.target as HTMLInputElement).checked);
    // GOOD. You use update when you want to compute new value for the signal based on its previous value
    this.mode.update((prev) => (prev === 'normal' ? 'edit' : 'normal'));
    // BAD
    //this.mode.set(this.mode() === 'normal'?'edit':'normal')

    if (this.mode() === 'normal') {
      // Go over each view model, and set the selected flag to false
      const viewModels = this.locationsToDisplay().map((vm) => {
        const newVm = { ...vm };
        newVm.selected = false;
        return newVm;
      });
      this.locationsToDisplay.set(viewModels);
    }
  }
}
