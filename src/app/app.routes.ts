import { Routes } from '@angular/router';
import { FormsDemo } from '@components/forms-demo/forms-demo';
import { Home } from '@components/home/home';
import { LinkedSignalDemo } from '@components/linked-signal-demo/linked-signal-demo';
import { LocationDetails } from '@components/location-details/location-details';
import { LocationForm } from '@components/location-form/location-form';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'home',
    component: Home,
    title: 'Location Home',
    children: [
      {
        path: 'edit',
        component: LocationForm,
        title: 'Edit Location',
      },
    ],
  },

  {
    path: 'details/:id',
    // component: LocationDetails,

    loadComponent: () =>
      import('./components/location-details/location-details').then((m) => m.LocationDetails),
    title: 'Home details',

    children: [
      {
        path: 'edit',
        component: LocationForm,
        title: 'Edit Location',
      },
    ],
  },

  {
    path: 'linked-signal',
    component: LinkedSignalDemo,
    title: 'Linked signals demo',
  },

  {
    path: 'forms',
    component: FormsDemo,
    title: 'Forms experiments',
  },
];
