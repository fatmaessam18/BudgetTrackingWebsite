import { Component, signal } from '@angular/core';
import { inject } from '@angular/core';
import { Router, NavigationEnd } from '@angular/router';
import { filter, map, startWith } from 'rxjs';
@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('BudgetTrackingWebsite');

private router = inject(Router);

showNavbar$ = this.router.events.pipe(

  filter(event => event instanceof NavigationEnd),

  map(() => this.router.url),

  startWith(this.router.url),

  map(url => {

    const path = url.split(/[?#]/)[0];

    return path !== '/' &&
           path !== '/login' &&
           path !== '/register';

  })

);

}
