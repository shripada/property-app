export interface HousingLocationInfo {
  id: number;
  name: string;
  city: string;
  state: string;
  photo: string;
  availableUnits: number;
  wifi: boolean;
  laundry: boolean;
}

export interface HousingLocationInfoViewModel extends HousingLocationInfo {
  selected: boolean | undefined;
}
