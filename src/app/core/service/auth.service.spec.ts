import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';

describe('AuthService', () => {
    let service: AuthService;

    beforeEach(() => {
        TestBed.configureTestingModule({});
        service = TestBed.inject(AuthService);
        localStorage.clear();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('saveToken() should store the token in localStorage', () => {
        service.saveToken('my-token');
        expect(localStorage.getItem('jwt_token')).toBe('my-token');
    });

    it('getToken() should return the stored token', () => {
        localStorage.setItem('jwt_token', 'my-token');
        expect(service.getToken()).toBe('my-token');
    });

    it('getToken() should return null when no token is stored', () => {
        expect(service.getToken()).toBeNull();
    });

    it('isAuthenticated() should return true when a token exists', () => {
        localStorage.setItem('jwt_token', 'my-token');
        expect(service.isAuthenticated()).toBe(true);
    });

    it('isAuthenticated() should return false when no token exists', () => {
        expect(service.isAuthenticated()).toBe(false);
    });

    it('logout() should remove the token from localStorage', () => {
        localStorage.setItem('jwt_token', 'my-token');
        service.logout();
        expect(localStorage.getItem('jwt_token')).toBeNull();
    });
});
