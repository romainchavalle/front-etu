import { TestBed, ComponentFixture } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { UserService } from '../../core/service/user.service';
import { AuthService } from '../../core/service/auth.service';
import { Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Login } from '../../core/models/Login';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

describe('LoginComponent (Integration)', () => {
    let component: LoginComponent;
    let fixture: ComponentFixture<LoginComponent>;
    let httpTestingController: HttpTestingController;
    let routerMock: jest.Mocked<Router>;
    let authServiceMock: Partial<AuthService>;

    beforeEach(async () => {
        routerMock = { navigate: jest.fn() } as any;
        authServiceMock = { saveToken: jest.fn() };

        await TestBed.configureTestingModule({
            imports: [LoginComponent, ReactiveFormsModule],
            providers: [
                UserService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: Router, useValue: routerMock },
                { provide: AuthService, useValue: authServiceMock },
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LoginComponent);
        component = fixture.componentInstance;
        httpTestingController = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should submit the form and send POST request to the backend with correct payload', () => {
        const formData: Login = {
            login: 'testuser',
            password: 'password123'
        };

        const mockTokenResponse = { token: 'mock-jwt-token-123' };

        // Patch form
        component.loginForm.patchValue(formData);

        expect(component.loginForm.valid).toBe(true);
        expect(component.loading).toBe(false);

        // Verify getter
        expect(component.form).toBeTruthy();
        expect(component.form['login']).toBeDefined();

        // Submit form
        component.onSubmit();

        expect(component.loading).toBe(true);

        const req = httpTestingController.expectOne('/api/login');
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(formData);

        // Flush success response
        // Note: the component expects a direct string in the response based on the types `next: (token: string) =>` 
        // Let's assume the API returns the token directly as a string based on `UserService` type logic.
        req.flush('mock-jwt-token-123');

        // Note: loading is set to false in success callback of login.component.ts
        expect(component.loading).toBe(false);
        expect(authServiceMock.saveToken).toHaveBeenCalledWith('mock-jwt-token-123');
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
    });

    it('should display error message on backend failure (401 Unauthorized)', () => {
        const formData: Login = {
            login: 'testuser',
            password: 'wrongpassword'
        };

        component.loginForm.patchValue(formData);
        component.onSubmit();

        const req = httpTestingController.expectOne('/api/login');

        // Simulating error response object structure that component expects
        const errorResponse = { message: 'Bad credentials' };
        req.flush(errorResponse, { status: 401, statusText: 'Unauthorized' });

        expect(component.loading).toBe(false);
        expect(component.errorMessage).toBe('Bad credentials');
        expect(routerMock.navigate).not.toHaveBeenCalled();
        expect(authServiceMock.saveToken).not.toHaveBeenCalled();
    });

    it('should display error message when backend returns a plain string error', () => {
        const formData: Login = { login: 'testuser', password: 'wrongpassword' };
        component.loginForm.patchValue(formData);
        component.onSubmit();

        const req = httpTestingController.expectOne('/api/login');
        req.flush('Plain error string', { status: 400, statusText: 'Bad Request' });

        expect(component.errorMessage).toBe('Plain error string');
    });

    it('should display error message when backend returns a JSON string error', () => {
        const formData: Login = { login: 'testuser', password: 'wrongpassword' };
        component.loginForm.patchValue(formData);
        component.onSubmit();

        const req = httpTestingController.expectOne('/api/login');
        req.flush('{"message": "JSON string error"}', { status: 400, statusText: 'Bad Request' });

        expect(component.errorMessage).toBe('JSON string error');
    });

    it('should display default error message when backend returns empty error or unknown structure', () => {
        const formData: Login = { login: 'testuser', password: 'wrongpassword' };
        component.loginForm.patchValue(formData);
        component.onSubmit();

        const req = httpTestingController.expectOne('/api/login');
        req.flush(null, { status: 500, statusText: 'Server Error' });

        expect(component.errorMessage).toBe('An error occurred. Please try again.');
    });
});
