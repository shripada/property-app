import { inject, Injectable, InjectionToken, signal } from '@angular/core';
import { HousingLocationInfo } from '../models/housing-location-info';

export const BASE_URL = new InjectionToken<string>('base url', {
  providedIn: 'root',
  factory: () => 'https://angular.dev/assets/images/tutorials/common',
});

@Injectable({
  providedIn: 'root',
})
export class LocationService {
  static numberOfInstances = 0;

  constructor() {
    LocationService.numberOfInstances += 1;
    console.log('Number of instances of LocationService: ', LocationService.numberOfInstances);
  }

  private readonly baseUrl = inject(BASE_URL);

  //housingLocationList: HousingLocationInfo[] = [];
  private readonly housingLocationList: HousingLocationInfo[] = [
    {
      id: 0,
      name: 'Acme Fresh Start Housing',
      city: 'Chicago',
      state: 'IL',
      photo: `${this.baseUrl}/bernard-hermant-CLKGGwIBTaY-unsplash.jpg`,
      availableUnits: 4,
      wifi: true,
      laundry: true,
    },
    {
      id: 1,
      name: 'A113 Transitional Housing',
      city: 'Santa Monica',
      state: 'CA',
      photo: `${this.baseUrl}/brandon-griggs-wR11KBaB86U-unsplash.jpg`,
      availableUnits: 0,
      wifi: false,
      laundry: true,
    },
    {
      id: 2,
      name: 'Warm Beds Housing Support',
      city: 'Juneau',
      state: 'AK',
      photo: `${this.baseUrl}/i-do-nothing-but-love-lAyXdl1-Wmc-unsplash.jpg`,
      availableUnits: 1,
      wifi: false,
      laundry: false,
    },
    {
      id: 3,
      name: 'Homesteady Housing',
      city: 'Chicago',
      state: 'IL',
      photo: `${this.baseUrl}/ian-macdonald-W8z6aiwfi1E-unsplash.jpg`,
      availableUnits: 1,
      wifi: true,
      laundry: false,
    },
    {
      id: 4,
      name: 'Happy Homes Group',
      city: 'Gary',
      state: 'IN',
      photo: `${this.baseUrl}/krzysztof-hepner-978RAXoXnH4-unsplash.jpg`,
      availableUnits: 1,
      wifi: true,
      laundry: false,
    },
    {
      id: 5,
      name: 'Hopeful Apartment Group',
      city: 'Oakland',
      state: 'CA',
      photo: `${this.baseUrl}/r-architecture-JvQ0Q5IkeMM-unsplash.jpg`,
      availableUnits: 2,
      wifi: true,
      laundry: true,
    },
    {
      id: 6,
      name: 'Seriously Safe Towns',
      city: 'Oakland',
      state: 'CA',
      photo: `${this.baseUrl}/phil-hearing-IYfp2Ixe9nM-unsplash.jpg`,
      availableUnits: 5,
      wifi: true,
      laundry: true,
    },
    {
      id: 7,
      name: 'Hopeful Housing Solutions',
      city: 'Oakland',
      state: 'CA',
      photo: `${this.baseUrl}/r-architecture-GGupkreKwxA-unsplash.jpg`,
      availableUnits: 2,
      wifi: true,
      laundry: true,
    },
    {
      id: 8,
      name: 'Seriously Safe Towns',
      city: 'Oakland',
      state: 'CA',
      photo: `${this.baseUrl}/saru-robert-9rP3mxf8qWI-unsplash.jpg`,
      availableUnits: 10,
      wifi: false,
      laundry: false,
    },
    {
      id: 9,
      name: 'Capital Safe Towns',
      city: 'Portland',
      state: 'OR',
      photo: `${this.baseUrl}/webaliser-_TPTXZd9mOo-unsplash.jpg`,
      availableUnits: 6,
      wifi: true,
      laundry: true,
    },
  ];

  locations = signal<HousingLocationInfo[]>(this.housingLocationList);

  getAllLocations() {
    return this.locations.asReadonly();
  }

  getLocationForId(id: number): HousingLocationInfo | undefined {
    return this.locations().find((location) => location.id === id);
  }

  addLocation(location: HousingLocationInfo) {
    const currentLocations = [...this.locations()];
    location.id = currentLocations.length;
    currentLocations.push(location);

    this.locations.set(currentLocations);
  }

  updateLocation(updatedLocation: Partial<HousingLocationInfo>) {
    const currentLocations = [...this.locations()];
    const index = currentLocations.findIndex((location) => location.id === updatedLocation.id);
    if (index !== -1) {
      const prevLocation = currentLocations[index];
      currentLocations[index] = { ...prevLocation, ...updatedLocation };
      this.locations.set(currentLocations);
    }
  }
}
