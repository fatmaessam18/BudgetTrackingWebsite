
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  deleteUser,
  onAuthStateChanged
} from 'firebase/auth';

import {
  BehaviorSubject,
  Observable,
  from,
  of,
  throwError
} from 'rxjs';

import {
  catchError,
  map,
  switchMap,
  tap
} from 'rxjs/operators';

import { User as AppUser } from '../models/finance.models';
import {
  BASE_URL,
  firebaseAuth
} from '../config/firebase.config';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

  private userLoaded = false;
  private loadingUser$?: Observable<AppUser | null>;

  private currentUserSubject =
    new BehaviorSubject<AppUser | null>(null);

  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {

    // Listen for authentication changes
    onAuthStateChanged(firebaseAuth, (user) => {

      if (!user) {
        this.currentUserSubject.next(null);
        this.userLoaded = true;
        this.loadingUser$ = undefined;
      }

    });

  }

  // REGISTER
  register(
    user: AppUser,
    password: string
  ): Observable<AppUser> {

    const email = user.email.trim().toLowerCase();

    return from(
      createUserWithEmailAndPassword(
        firebaseAuth,
        email,
        password
      )
    ).pipe(

      switchMap((credential) => {

        const profile: AppUser = {
          id: credential.user.uid,
          fullName: user.fullName.trim(),
          email,
          currency: user.currency
        };

        // Save user profile in Realtime Database
        return this.http.put<void>(
          `${BASE_URL}/users/${credential.user.uid}.json`,
          profile
        ).pipe(

          map(() => profile),

          tap((savedUser) => {
            this.currentUserSubject.next(savedUser);
            this.userLoaded = true;
          }),

          // Remove newly created account if profile saving fails
          catchError((databaseError) =>
            from(deleteUser(credential.user)).pipe(
              catchError(() => of(undefined)),
              switchMap(() => throwError(() => databaseError))
            )
          )

        );

      })

    );

  }

  // LOGIN
  login(
    email: string,
    password: string
  ): Observable<AppUser> {

    return from(
      signInWithEmailAndPassword(
        firebaseAuth,
        email.trim().toLowerCase(),
        password
      )
    ).pipe(

      switchMap((credential) => {

        const uid = credential.user.uid;

        // Retrieve user profile from Realtime Database
        return this.http.get<AppUser | null>(
          `${BASE_URL}/users/${uid}.json`
        ).pipe(

          switchMap((profile) => {

            if (!profile) {
              return throwError(
                () => new Error('User profile not found.')
              );
            }

            const loggedInUser: AppUser = {
              ...profile,
              id: uid
            };

            this.currentUserSubject.next(loggedInUser);
            this.userLoaded = true;

            return of(loggedInUser);

          }),

          // Sign out if profile retrieval fails
          catchError((error) =>
            from(signOut(firebaseAuth)).pipe(
              catchError(() => of(undefined)),
              switchMap(() => throwError(() => error))
            )
          )

        );

      })

    );

  }

  // LOGOUT
  logout(): Observable<void> {

    return from(signOut(firebaseAuth)).pipe(

      tap(() => {
        this.currentUserSubject.next(null);
        this.userLoaded = true;
        this.loadingUser$ = undefined;
      })

    );

  }

  // RESTORE CURRENT USER PROFILE
  loadCurrentUser(): Observable<AppUser | null> {

    return from(firebaseAuth.authStateReady()).pipe(

      switchMap(() => {

        const firebaseUser = firebaseAuth.currentUser;

        if (!firebaseUser) {
          this.currentUserSubject.next(null);
        this.userLoaded = true;
        this.loadingUser$ = undefined;
          return of(null);
        }

        return this.http.get<AppUser | null>(
          `${BASE_URL}/users/${firebaseUser.uid}.json`
        ).pipe(

          map((profile) =>
            profile
              ? { ...profile, id: firebaseUser.uid }
              : null
          ),

          tap((profile) => {
            this.currentUserSubject.next(profile);
          })

        );

      })

    );

  }

  // GET CURRENT USER
  getCurrentUser(): AppUser | null {
    return this.currentUserSubject.value;
  }

  // CHECK LOGIN STATUS
  isLoggedIn(): boolean {
    return firebaseAuth.currentUser !== null;
  }

}


