import { TestBed } from '@angular/core/testing';
import { CanActivateFn, provideRouter, Router, UrlTree } from '@angular/router';

import { AuthService } from '../services/auth.service';
import { adminGuard } from './admin-guard';

describe('adminGuard', () => {
  const executeGuard: CanActivateFn = (...guardParameters) =>
    TestBed.runInInjectionContext(() => adminGuard(...guardParameters));

  let authenticated: boolean;
  let userRole: 'USER' | 'ADMIN';

  beforeEach(() => {
    authenticated = true;
    userRole = 'USER';

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: () => authenticated,
            currentUser: () => ({ role: userRole })
          }
        }
      ]
    });
  });

  it('allows an authenticated ADMIN', () => {
    userRole = 'ADMIN';

    expect(executeGuard({} as never, {} as never)).toBe(true);
  });

  it('redirects an authenticated USER to the dashboard', () => {
    const result = executeGuard({} as never, {} as never) as UrlTree;
    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result)).toBe('/dashboard');
  });

  it('redirects an unauthenticated visitor to login', () => {
    authenticated = false;

    const result = executeGuard({} as never, {} as never) as UrlTree;
    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result)).toBe('/login');
  });
});
