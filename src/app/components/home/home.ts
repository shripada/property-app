import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  linkedSignal,
  signal,
  WritableSignal,
} from '@angular/core';
import { ActivatedRoute, Router, RouterOutlet } from '@angular/router';

import { HousingLocation } from '../housing-location/housing-location';
import { HousingLocationInfo } from '../../models/housing-location-info';
import { BASE_URL, LocationService } from '../../services/location-service';
import { HousingLocationInfoViewModel } from '../../models/housing-location-info';

@Component({
  selector: 'app-home',
  imports: [HousingLocation, RouterOutlet],
  templateUrl: './home.html',
  styleUrl: './home.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  //providers: [LocationService],
})
export class Home {
  locationService: LocationService = inject(LocationService);
  router = inject(Router);
  baseUrl = inject(BASE_URL);

  activatedRoute = inject(ActivatedRoute);
  mode = signal<'normal' | 'edit'>('normal');

  modeString = computed(() =>
    this.mode() === 'edit' ? 'Select items' : 'Click on a card to see details',
  );

  // locationsToDisplay = linkedSignal<HousingLocationInfoViewModel[]>(() => {
  //   const locationsSignal = this.locationService.getAllLocations();
  //   const viewLocations = locationsSignal().map((hl) => {
  //     return { ...hl, selected: false };
  //   });
  //   return viewLocations;
  // });

  // We should derive the value of locationsToDisply by accounting the current values
  // of 'selected' attributes too.
  locationsToDisplay = linkedSignal<HousingLocationInfo[], HousingLocationInfoViewModel[]>({
    source: this.locationService.getAllLocations(),
    computation: (newDependencyHouseLocationInfoArray, prevValue) => {
      const prevLocationViewModels = (prevValue?.value as HousingLocationInfoViewModel[]) ?? [];
      const viewLocationModels = newDependencyHouseLocationInfoArray.map((hl) => {
        // Check if this location is already in selected state.
        // We can figure that out by finding the model in the prev location models, and use that model's selected value, and set it to the new model we are creating.
        const matchedModel = prevLocationViewModels.find(
          (prevLocation) => prevLocation.id === hl.id,
        );

        return { ...hl, selected: matchedModel?.selected };
      });
      return viewLocationModels;
    },
  });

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
      // const viewModels = this.locationsToDisplay().slice(); // [...this.locationsToDisplay()]
      // let selectedViewModel = viewModels.find((vm) => vm.id === housingLocationInfo.id);
      // if (selectedViewModel) {
      //   selectedViewModel.selected = !selectedViewModel.selected;
      // }

      const viewModels = this.locationsToDisplay().map((vm) => {
        if (vm.id === housingLocationInfo.id) {
          const newVM = { ...vm };
          newVM.selected = !newVM.selected;
          return newVM;
        }
        return vm;
      });

      this.locationsToDisplay.set(viewModels);
    }
  }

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

  handleAddLocation() {
    // const aLocation = {
    //   id: 0,
    //   name: 'A new cottage',
    //   city: 'Mangalore',
    //   state: 'IL',
    //   photo: `${this.baseUrl}/bernard-hermant-CLKGGwIBTaY-unsplash.jpg`,
    //   availableUnits: 4,
    //   wifi: true,
    //   laundry: true,
    // };
    // this.locationService.addLocation(aLocation);
    this.router.navigate(['edit'], { relativeTo: this.activatedRoute });
  }
}
