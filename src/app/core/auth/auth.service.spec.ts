import { TestBed } from '@angular/core/testing';

import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AuthService);
  });

  it('starts unauthenticated by default', () => {
    expect(service.isAuthenticated()).toBeFalse();
  });

  it('updates state to authenticated when signIn is called', () => {
    service.signIn();

    expect(service.isAuthenticated()).toBeTrue();
  });

  it('updates state back to unauthenticated when signOut is called', () => {
    service.signIn();
    service.signOut();

    expect(service.isAuthenticated()).toBeFalse();
  });
});
