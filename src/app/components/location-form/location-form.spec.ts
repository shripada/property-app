import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router } from '@angular/router';

import { LocationForm } from './location-form';
import { BASE_URL, LocationService } from '../../services/location-service';

describe('LocationForm', () => {
  let component: LocationForm;
  let fixture: ComponentFixture<LocationForm>;
  let navigationCalls: Array<[string[], { relativeTo: ActivatedRoute }]>;
  let addedLocations: Parameters<LocationService['addLocation']>[];
  let originalBodyOverflow: string;

  beforeEach(async () => {
    navigationCalls = [];
    addedLocations = [];
    originalBodyOverflow = document.body.style.overflow;

    const router = {
      navigate: (commands: string[], extras: { relativeTo: ActivatedRoute }) => {
        navigationCalls.push([commands, extras]);
        return Promise.resolve(true);
      },
    } satisfies Pick<Router, 'navigate'>;

    const locationService = {
      addLocation: (location: Parameters<LocationService['addLocation']>[0]) => {
        addedLocations.push([location]);
      },
    } satisfies Pick<LocationService, 'addLocation'>;

    await TestBed.configureTestingModule({
      imports: [LocationForm],
      providers: [
        { provide: ActivatedRoute, useValue: {} },
        { provide: Router, useValue: router },
        { provide: LocationService, useValue: locationService },
        { provide: BASE_URL, useValue: 'https://example.com' },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LocationForm);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  afterEach(() => {
    document.body.style.overflow = originalBodyOverflow;
  });

  it('should create', () => {
    expect(component).toBeTruthy();
    expect(document.body.style.overflow).toBe('hidden');
  });

  it('adds a location and closes the panel on submit', () => {
    component.locationForm.setValue({
      name: 'Lake View Manor',
      city: 'Chicago',
      state: 'il',
      availableUnits: 3,
      photo: '',
      wifi: true,
      laundry: false,
    });

    component.onSubmit();

    expect(addedLocations[0]?.[0]).toEqual({
      id: 0,
      name: 'Lake View Manor',
      city: 'Chicago',
      state: 'IL',
      availableUnits: 3,
      photo: 'https://example.com/bernard-hermant-CLKGGwIBTaY-unsplash.jpg',
      wifi: true,
      laundry: false,
    });
    expect(navigationCalls[0]).toEqual([['../'], { relativeTo: component.currentRoute }]);
    expect(component.shouldShowPanel()).toBeFalsy();
    expect(document.body.style.overflow).toBe(originalBodyOverflow);
  });

  it('does not submit an invalid form', () => {
    component.locationForm.setValue({
      name: '',
      city: '',
      state: '',
      availableUnits: -1,
      photo: '',
      wifi: false,
      laundry: false,
    });

    component.onSubmit();

    expect(addedLocations).toHaveLength(0);
  });

  it('restores page scrolling when destroyed', () => {
    fixture.destroy();

    expect(document.body.style.overflow).toBe(originalBodyOverflow);
  });
});
