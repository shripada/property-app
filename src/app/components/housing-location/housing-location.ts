import { Component, inject, input, output } from '@angular/core';
import {
  HousingLocationInfo,
  HousingLocationInfoViewModel,
} from '../../models/housing-location-info';

@Component({
  selector: 'app-housing-location',
  templateUrl: './housing-location.html',
  styleUrl: './housing-location.css',
})
export class HousingLocation {
  location = input.required<HousingLocationInfoViewModel>();
  onLocationClick = output<HousingLocationInfoViewModel>();

  handleClick() {
    console.log(`${this.location().name} is clicked`);
    this.onLocationClick.emit(this.location());
  }
}
