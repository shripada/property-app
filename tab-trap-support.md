# Tab Trap Support Guide

This document explains how the current location form panel implements focus trapping, Escape handling, scroll locking, and dirty-form close confirmation in Angular.

The examples below are based on the current implementation in `src/app/components/location-form/location-form.ts` and `src/app/components/location-form/location-form.html`.

## Section 1. Injecting document element

The first step is to inject Angular's `DOCUMENT` token. This gives you a safe way to work with the real browser document instead of reaching for the global `document` object directly.

```ts
import { DOCUMENT } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';

@Component({
  selector: 'app-location-form',
  templateUrl: './location-form.html',
  styleUrl: './location-form.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '(document:keydown)': 'handleDocumentKeydown($event)',
  },
})
export class LocationForm {
  document = inject(DOCUMENT);
}
```

### Why this matters

- It keeps the component testable.
- It works better with Angular dependency injection.
- It gives you access to `document.body`, `document.activeElement`, and `document.defaultView` from one injected dependency.

### What this enables later

Once `DOCUMENT` is injected, the component can:

- read the currently focused element
- update the body's overflow style
- ask for a browser confirmation before closing

## Section 2. Getting currently active element

Before moving focus into the panel, capture the element that was focused outside the panel. That allows you to restore focus later when the panel closes.

```ts
private previousActiveElement: HTMLElement | null = null;

ngAfterViewInit() {
  this.previousActiveElement = this.getActiveHtmlElement();
  this.focusInitialElement();
}

private getActiveHtmlElement() {
  const activeElement = this.document.activeElement;
  return activeElement instanceof HTMLElement ? activeElement : null;
}
```

### Step by step

1. Read `document.activeElement` after the view is ready.
2. Narrow it to an `HTMLElement` so TypeScript knows `.focus()` is safe.
3. Store it in a field like `previousActiveElement`.
4. Restore focus when the panel closes.

```ts
private restorePreviousFocus() {
  if (this.previousActiveElement?.isConnected) {
    this.previousActiveElement.focus();
  }
}
```

### Why `ngAfterViewInit()` is the right place

This runs after Angular has created the template nodes, so it is a good point to capture focus state and move focus into the panel.

## Section 3. Accessing elements dynamically

The panel needs direct access to specific DOM elements:

- the panel container itself
- the first field that should receive focus

Angular `viewChild()` is the cleanest way to do that in a standalone component.

### Template anchors

```html
<div
  #panel
  class="panel"
  [class.show-panel]="shouldShowPanel()"
  role="dialog"
  aria-modal="true"
  aria-labelledby="location-form-title"
  tabindex="-1"
  (keydown)="handlePanelKeydown($event)"
>
  <form class="location-form" [formGroup]="locationForm" (ngSubmit)="onSubmit()">
    <input id="location-name" #locationName type="text" formControlName="name" />
  </form>
</div>
```

### Component access

```ts
readonly panelRef = viewChild.required<ElementRef<HTMLElement>>('panel');
readonly nameInputRef = viewChild.required<ElementRef<HTMLInputElement>>('locationName');
```

### How this is used

```ts
private focusInitialElement() {
  this.nameInputRef().nativeElement.focus();
}
```

### Why this is useful

- `panelRef` lets you search only inside the panel for tabbable controls.
- `nameInputRef` gives you a reliable first focus target.
- `viewChild.required()` makes the dependency explicit and avoids optional checks everywhere.

## Section 4. Getting the tabbable elements

To trap Tab navigation, you need a list of elements inside the panel that can receive focus.

```ts
private getFocusableElements() {
  return Array.from(
    this.panelRef().nativeElement.querySelectorAll<HTMLElement>(
      'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
    ),
  ).filter((element) => !element.hasAttribute('hidden'));
}
```

### What this selector covers

- enabled buttons
- enabled inputs
- selects
- textareas
- links
- custom elements with a positive `tabindex`

### Why the filter matters

Even if an element matches the selector, it may still be hidden. Filtering hidden elements prevents focus from landing on controls the user cannot see.

### Result

The method returns an ordered array in the same sequence that the browser tabs through the panel.

## Section 5. Hiding the scrollbar

When the panel is open, background page scrolling should stop. The current component does that by storing the body's previous overflow value and then switching it to `hidden`.

```ts
private previousBodyOverflow = '';

showPanel() {
  this.shouldShowPanel.set(true);
  this.lockBodyScroll();
}

private lockBodyScroll() {
  this.previousBodyOverflow = this.document.body.style.overflow;
  this.document.body.style.overflow = 'hidden';
}

private unlockBodyScroll() {
  this.document.body.style.overflow = this.previousBodyOverflow;
}
```

### Important cleanup points

Call `unlockBodyScroll()` in both places:

- when the panel closes normally
- when the component is destroyed

```ts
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
```

### Why this is necessary

Without cleanup, the page can remain stuck with scrolling disabled after the panel disappears.

## Section 6. Handling tabbing

Tab trapping keeps keyboard focus inside the panel while the panel is open.

### Wire the keydown handler on the panel

```html
<div #panel class="panel" tabindex="-1" (keydown)="handlePanelKeydown($event)"></div>
```

### Handle the Tab key in the component

```ts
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
```

### Step by step

1. Ignore all keys except `Tab`.
2. Collect the tabbable elements inside the panel.
3. If there are no tabbable elements, focus the panel container itself.
4. Find the first and last tabbable elements.
5. If the user presses `Shift+Tab` on the first element, wrap focus to the last element.
6. If the user presses `Tab` on the last element, wrap focus to the first element.

### Why `event.preventDefault()` is required

If you do not prevent the default browser behavior, focus will escape the panel and land on elements behind it.

## Section 7. Handling Esc key presses

Escape is handled at the document level so the panel can close even if focus is inside any nested control.

### Register the document keydown host binding

```ts
@Component({
  host: {
    '(document:keydown)': 'handleDocumentKeydown($event)',
  },
})
```

### Implement the handler

```ts
handleDocumentKeydown(event: KeyboardEvent) {
  if (!this.shouldShowPanel() || event.key !== 'Escape') {
    return;
  }

  event.preventDefault();
  this.requestClose();
}
```

### Why `requestClose()` is used instead of `hidePanel()` directly

Escape should follow the same close rules as the close button and cancel action. Routing everything through `requestClose()` ensures dirty-form confirmation is not bypassed.

## Section 8. Handling dirty form status and asking user confirm before closing

The panel should not close immediately if the form contains unsaved changes.

### Route all close attempts through one method

```ts
requestClose() {
  if (!this.canClosePanel()) {
    return;
  }

  this.hidePanel();
}
```

### Check the form's dirty state

```ts
private canClosePanel() {
  if (!this.locationForm.dirty) {
    return true;
  }

  return this.document.defaultView?.confirm('Discard your unsaved changes?') ?? true;
}
```

### How this works

1. If the form is not dirty, closing is allowed immediately.
2. If the form is dirty, show a browser confirmation dialog.
3. If the user confirms, proceed with closing.
4. If the user cancels, keep the panel open.

### Why this should be centralized

Any close trigger should use the same code path:

- header close button
- cancel button
- Escape key
- overlay click, if you add that later

That avoids duplicated logic and inconsistent behavior.

## Recommended close flow summary

Use this order when the user tries to leave the panel:

1. Check whether the form is dirty.
2. Ask for confirmation if needed.
3. Hide the panel.
4. Re-enable body scrolling.
5. Restore focus to the previously active element.
6. Navigate away from the panel route.

```ts
hidePanel() {
  this.shouldShowPanel.set(false);
  this.unlockBodyScroll();
  this.restorePreviousFocus();
  this.router.navigate(['../'], { relativeTo: this.currentRoute });
}
```

## Final note

These patterns are small, but together they make the panel much more usable:

- keyboard users stay inside the dialog
- the page behind the dialog does not scroll
- Escape behaves like a proper close action
- unsaved data is protected before dismissing the form

If you want, the next refinement would be to add one more section covering overlay clicks and another section covering edit mode with route query parameters.
