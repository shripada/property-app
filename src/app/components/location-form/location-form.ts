import { DOCUMENT } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BASE_URL, LocationService } from '../../services/location-service';

@Component({
  selector: 'app-location-form',
  imports: [ReactiveFormsModule],
  templateUrl: './location-form.html',
  styleUrl: './location-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LocationForm {
  currentRoute = inject(ActivatedRoute);
  router = inject(Router);
  formBuilder = inject(FormBuilder);
  locationService = inject(LocationService);
  baseUrl = inject(BASE_URL);
  document = inject(DOCUMENT);
  shouldShowPanel = signal(false);
  private previousBodyOverflow = '';

  readonly locationForm = this.formBuilder.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    city: ['', Validators.required],
    state: ['', [Validators.required, Validators.maxLength(2)]],
    availableUnits: [1, [Validators.required, Validators.min(0)]],
    photo: [''],
    wifi: [false],
    laundry: [false],
  });

  readonly controls = this.locationForm.controls;

  ngOnInit() {
    this.showPanel();
  }

  showPanel() {
    this.shouldShowPanel.set(true);
    this.lockBodyScroll();
  }

  hidePanel() {
    this.shouldShowPanel.set(false);
    this.unlockBodyScroll();
    this.router.navigate(['../'], { relativeTo: this.currentRoute });
  }

  ngOnDestroy() {
    this.unlockBodyScroll();
  }

  onSubmit() {
    if (this.locationForm.invalid) {
      this.locationForm.markAllAsTouched();
      return;
    }

    const formValue = this.locationForm.getRawValue();

    this.locationService.addLocation({
      id: 0,
      name: formValue.name.trim(),
      city: formValue.city.trim(),
      state: formValue.state.trim().toUpperCase(),
      availableUnits: formValue.availableUnits,
      photo: formValue.photo.trim() || `${this.baseUrl}/bernard-hermant-CLKGGwIBTaY-unsplash.jpg`,
      wifi: formValue.wifi,
      laundry: formValue.laundry,
    });

    this.locationForm.reset({
      name: '',
      city: '',
      state: '',
      availableUnits: 1,
      photo: '',
      wifi: false,
      laundry: false,
    });
    this.hidePanel();
  }

  private lockBodyScroll() {
    this.previousBodyOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';
  }

  private unlockBodyScroll() {
    this.document.body.style.overflow = this.previousBodyOverflow;
  }
}
