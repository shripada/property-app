// TODO: Import computed from @angular/core
import { Component, computed, effect, linkedSignal, signal, untracked } from '@angular/core';
import { ShippingSelection } from '@components/shipping-selection/shipping-selection';

@Component({
  selector: 'app-linked-signal-demo',
  imports: [ShippingSelection],
  templateUrl: './linked-signal-demo.html',
  styleUrl: './linked-signal-demo.css',
})
export class LinkedSignalDemo {
  userStatus = signal<'online' | 'away' | 'offline'>('offline');
  // notificationPreference = signal<boolean>(this.userStatus() === 'online');
  // Linked signal has a live dependency, supplied as a callback. This callback will
  // use dependent signals to compute the value that it wants. However, it is is also
  // possible to override this value as linked signal is writable.
  notificationPreference = signal<boolean>(this.userStatus() === 'online');

  statusEffect = effect((cleanup) => {
    if (this.userStatus() === 'online') {
      this.notificationPreference.set(true);
    } else {
      this.notificationPreference.set(false);
    }
    // if (this.notificationPreference()) {
    //   console.log('Welocme to infinite loop');
    //   this.notificationPreference.update((prev) => !prev);
    // }
    cleanup(() => {
      // do some cleanup.
    });
  });

  // tickEffect = effect((cleanup) => {
  //   const interval = setInterval(() => {
  //     console.log('ticking...');
  //   }, 1000);

  //   cleanup(() => {
  //     clearInterval(interval);
  //   });
  // });

  // constructor() {
  //   effect(() => {
  //     if (this.userStatus() === 'online') {
  //       this.notificationPreference.set(true);
  //     } else {
  //       this.notificationPreference.set(false);
  //     }
  //     // if (this.notificationPreference()) {
  //     //   console.log('Welocme to infinite loop');
  //     //   this.notificationPreference.update((prev) => !prev);
  //     // }
  //   });
  // }

  // TODO: Create notificationsEnabled computed signal that returns true when status is 'online'
  notificationsEnabled = computed(() => {
    return this.userStatus() === 'online';
  });

  // TODO: Create statusMessage computed signal that returns appropriate message for each status
  statusMessage = computed(() => {
    const status = this.userStatus();
    switch (status) {
      case 'online':
        return 'Available for meetings and messages';
      case 'away':
        return 'Temporarily away, will respond soon';
      case 'offline':
        return 'Not available, check back later';
      default:
        return 'Status unknown';
    }
  });

  // TODO: Create isWithinWorkingHours computed signal that calculates if user is within working hours
  isWithinWorkingHours = computed(() => {
    const now = new Date();
    const hour = now.getHours();
    const isWeekday = now.getDay() > 0 && now.getDay() < 6;
    return isWeekday && hour >= 9 && hour < 17 && this.userStatus() !== 'offline';
  });

  goOnline() {
    this.userStatus.set('online');
    //this.notificationPreference.set(true);
  }

  goAway() {
    this.userStatus.set('away');
    //this.notificationPreference.set(false);
  }

  goOffline() {
    this.userStatus.set('offline');
    //this.notificationPreference.set(false);
  }

  toggleStatus() {
    const current = this.userStatus();
    switch (current) {
      case 'offline':
        this.userStatus.set('online');

        break;
      case 'online':
        this.userStatus.set('away');

        break;
      case 'away':
        this.userStatus.set('offline');
        break;
    }
  }

  toggleNotifications() {
    // This works with linkedSignal but would error with computed!
    // this.notificationsEnabled.update((prev) => !prev);
    this.notificationPreference.update((prev) => !prev);
  }
}
