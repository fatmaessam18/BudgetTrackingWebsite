
import { HttpInterceptorFn } from '@angular/common/http';
import { from, switchMap, throwError } from 'rxjs';
import { BASE_URL, firebaseAuth } from '../config/firebase.config';

export const firebaseAuthInterceptor: HttpInterceptorFn =
  (req, next) => {

    // Only intercept requests to our Firebase database
    if (!req.url.startsWith(BASE_URL + '/')) {
      return next(req);
    }

    // Wait until Firebase restores the authentication session
    return from(firebaseAuth.authStateReady()).pipe(

      switchMap(() => {

        const user = firebaseAuth.currentUser;

        // Reject unauthenticated database requests
        if (!user) {
          return throwError(
            () => new Error('User is not authenticated')
          );
        }

        // Obtain a valid Firebase ID token
        return from(user.getIdToken()).pipe(

          switchMap(token => {

            // Attach the token to the request
            const authenticatedRequest = req.clone({
              setParams: {
                auth: token
              }
            });

            return next(authenticatedRequest);

          })
        );

      })
    );
  };
