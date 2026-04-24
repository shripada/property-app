import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { BASE_URL, LocationService } from '../../services/location-service';

@Component({
  selector: 'app-location-form',
  imports: [ReactiveFormsModule],
  templateUrl: './location-form.html',
  styleUrl: './location-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'handleDocumentKeydown($event)',
  },
})
export class LocationForm {
  currentRoute = inject(ActivatedRoute);
  router = inject(Router);
  formBuilder = inject(FormBuilder);
  locationService = inject(LocationService);
  baseUrl = inject(BASE_URL);
  document = inject(DOCUMENT);
  shouldShowPanel = signal(false);

  id = this.currentRoute.snapshot.queryParamMap.get('id');

  readonly panelRef = viewChild.required<ElementRef<HTMLElement>>('panel');
  readonly nameInputRef = viewChild.required<ElementRef<HTMLInputElement>>('locationName');

  private previousBodyOverflow = '';
  private previousActiveElement: HTMLElement | null = null;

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
    console.log('edit id from query param:', this.id);

    // Set the location form content from the details from location
    if (this.id) {
      const location = this.locationService.getLocationForId(Number(this.id));
      if (location) {
        this.locationForm.setValue({
          name: location.name,
          city: location.city,
          state: location.state,
          availableUnits: location.availableUnits,
          photo: location.photo,
          wifi: location.wifi,
          laundry: location.laundry,
        });
      }
    }

    this.showPanel();
  }

  ngAfterViewInit() {
    this.previousActiveElement = this.getActiveHtmlElement();
    this.focusInitialElement();
  }

  showPanel() {
    this.shouldShowPanel.set(true);
    this.lockBodyScroll();
  }

  requestClose() {
    if (!this.canClosePanel()) {
      return;
    }

    this.hidePanel();
  }

  hidePanel() {
    this.shouldShowPanel.set(false);
    this.unlockBodyScroll();
    this.restorePreviousFocus();
    this.router.navigate(['../'], { relativeTo: this.currentRoute });
  }

  ngOnDestroy() {
    this.unlockBodyScroll();
    this.restorePreviousFocus();
  }

  onSubmit() {
    if (this.locationForm.invalid) {
      this.locationForm.markAllAsTouched();
      return;
    }

    const formValue = this.locationForm.getRawValue();

    if (!this.id) {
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
    } else {
      this.locationService.updateLocation({
        id: Number(this.id),
        name: formValue.name.trim(),
        city: formValue.city.trim(),
        state: formValue.state.trim().toUpperCase(),
        availableUnits: formValue.availableUnits,
        photo: formValue.photo.trim() || `${this.baseUrl}/bernard-hermant-CLKGGwIBTaY-unsplash.jpg`,
        wifi: formValue.wifi,
        laundry: formValue.laundry,
      });
    }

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

  handleDocumentKeydown(event: KeyboardEvent) {
    if (!this.shouldShowPanel() || event.key !== 'Escape') {
      return;
    }

    event.preventDefault();
    this.requestClose();
  }

  handlePanelKeydown(event: KeyboardEvent) {
    if (event.key !== 'Tab') {
      return;
    }

    const focusableElements = this.getFocusableElements();
    if (focusableElements.length === 0) {
      event.preventDefault();
      this.panelRef().nativeElement.focus();
      return;
    }

    const activeElement = this.getActiveHtmlElement();
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    if (event.shiftKey && activeElement === firstElement) {
      event.preventDefault();
      lastElement.focus();
      return;
    }

    if (!event.shiftKey && activeElement === lastElement) {
      event.preventDefault();
      firstElement.focus();
    }
  }

  private lockBodyScroll() {
    this.previousBodyOverflow = this.document.body.style.overflow;
    this.document.body.style.overflow = 'hidden';
  }

  private unlockBodyScroll() {
    this.document.body.style.overflow = this.previousBodyOverflow;
  }

  private canClosePanel() {
    if (!this.locationForm.dirty) {
      return true;
    }

    return this.document.defaultView?.confirm('Discard your unsaved changes?') ?? true;
  }

  private focusInitialElement() {
    this.nameInputRef().nativeElement.focus();
  }

  private restorePreviousFocus() {
    if (this.previousActiveElement?.isConnected) {
      this.previousActiveElement.focus();
    }
  }

  private getFocusableElements() {
    return Array.from(
      this.panelRef().nativeElement.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => !element.hasAttribute('hidden'));
  }

  private getActiveHtmlElement() {
    const activeElement = this.document.activeElement;
    return activeElement instanceof HTMLElement ? activeElement : null;
  }
}
