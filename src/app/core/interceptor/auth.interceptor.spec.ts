import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpClient } from '@angular/common/http';
import { AuthService } from '../service/auth.service';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
    let httpMock: HttpTestingController;
    let httpClient: HttpClient;
    let authServiceMock: jest.Mocked<AuthService>;

    beforeEach(() => {
        authServiceMock = { getToken: jest.fn() } as any;

        TestBed.configureTestingModule({
            providers: [
                { provide: AuthService, useValue: authServiceMock },
                provideHttpClient(withInterceptors([authInterceptor])),
                provideHttpClientTesting(),
            ]
        });

        httpMock = TestBed.inject(HttpTestingController);
        httpClient = TestBed.inject(HttpClient);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should add Authorization header when a token is present', () => {
        authServiceMock.getToken.mockReturnValue('my-jwt-token');

        httpClient.get('/api/students').subscribe();

        const req = httpMock.expectOne('/api/students');
        expect(req.request.headers.get('Authorization')).toBe('Bearer my-jwt-token');
        req.flush([]);
    });

    it('should NOT add Authorization header when no token is present', () => {
        authServiceMock.getToken.mockReturnValue(null);

        httpClient.get('/api/students').subscribe();

        const req = httpMock.expectOne('/api/students');
        expect(req.request.headers.has('Authorization')).toBe(false);
        req.flush([]);
    });
});
