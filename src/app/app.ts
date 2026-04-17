import { Component, signal } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { Home } from './components/home/home';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Home, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly title = signal('propery-app');
  //protected title = 'property app';

  // setTimeout, event listerner is fired, or a promise got resolved/rejected, network call.

  ngOnInit() {
    console.log('App component was instantiated!');
  }
}
