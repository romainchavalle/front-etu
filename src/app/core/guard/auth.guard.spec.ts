import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AuthService } from '../service/auth.service';
import { authGuard } from './auth.guard';

describe('authGuard', () => {
    let authServiceMock: jest.Mocked<AuthService>;
    let routerMock: jest.Mocked<Router>;

    beforeEach(() => {
        authServiceMock = { isAuthenticated: jest.fn() } as any;
        routerMock = { navigate: jest.fn() } as any;

        TestBed.configureTestingModule({
            providers: [
                { provide: AuthService, useValue: authServiceMock },
                { provide: Router, useValue: routerMock },
            ]
        });
    });

    function runGuard(): ReturnType<typeof authGuard> {
        return TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));
    }

    it('should return true when the user is authenticated', () => {
        authServiceMock.isAuthenticated.mockReturnValue(true);
        expect(runGuard()).toBe(true);
    });

    it('should navigate to /login and return false when not authenticated', () => {
        authServiceMock.isAuthenticated.mockReturnValue(false);
        const result = runGuard();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/login']);
        expect(result).toBe(false);
    });
});
