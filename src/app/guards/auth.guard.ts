
import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {

  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.loadCurrentUser().pipe(

    map(user => {

      if (user) {
        return true;
      }

      return router.createUrlTree(['/login']);

    }),

    catchError(() => {

      return of(
        router.createUrlTree(['/login'])
      );

    })

  );

};
