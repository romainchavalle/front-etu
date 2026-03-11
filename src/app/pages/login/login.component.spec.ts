import { TestBed, ComponentFixture } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { UserService } from '../../core/service/user.service';
import { AuthService } from '../../core/service/auth.service';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';

describe('LoginComponent', () => {
    let component: LoginComponent;
    let fixture: ComponentFixture<LoginComponent>;
    let userServiceMock: jest.Mocked<UserService>;
    let authServiceMock: jest.Mocked<AuthService>;
    let routerMock: jest.Mocked<Router>;

    beforeEach(async () => {
        userServiceMock = { login: jest.fn() } as any;
        authServiceMock = { saveToken: jest.fn() } as any;
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [LoginComponent, ReactiveFormsModule],
            providers: [
                { provide: UserService, useValue: userServiceMock },
                { provide: AuthService, useValue: authServiceMock },
                { provide: Router, useValue: routerMock },
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LoginComponent);
        component = fixture.componentInstance;
        fixture.detectChanges(); // triggers ngOnInit to build the form
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the login form with empty fields', () => {
        expect(component.loginForm.get('login')?.value).toBe('');
        expect(component.loginForm.get('password')?.value).toBe('');
    });

    it('onSubmit() should not call userService.login() if the form is invalid (empty)', () => {
        component.onSubmit();
        expect(component.submitted).toBe(true);
        expect(userServiceMock.login).not.toHaveBeenCalled();
    });

    it('onSubmit() should call userService.login(), save the token and redirect on success', () => {
        const fakeToken = 'my-fake-token';
        userServiceMock.login.mockReturnValue(of(fakeToken));

        component.loginForm.setValue({ login: 'johndoe', password: 'secret' });
        component.onSubmit();

        expect(userServiceMock.login).toHaveBeenCalledWith({ login: 'johndoe', password: 'secret' });
        expect(authServiceMock.saveToken).toHaveBeenCalledWith(fakeToken);
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
    });

    it('onSubmit() should display an error message when login fails with a string error', () => {
        const errorBody = '{"message": "Identifiants incorrects"}';
        const httpError = new HttpErrorResponse({ error: errorBody, status: 401 });
        userServiceMock.login.mockReturnValue(throwError(() => httpError));

        component.loginForm.setValue({ login: 'bad', password: 'bad' });
        component.onSubmit();

        expect(component.errorMessage).toBe('Identifiants incorrects');
    });

    it('onSubmit() should display a generic error when error format is unknown', () => {
        const httpError = new HttpErrorResponse({ error: { message: 'Server down' }, status: 500 });
        userServiceMock.login.mockReturnValue(throwError(() => httpError));

        component.loginForm.setValue({ login: 'johndoe', password: 'secret' });
        component.onSubmit();

        expect(component.errorMessage).toBe('Server down');
    });

    it('onReset() should reset the form and clear the error', () => {
        component.submitted = true;
        component.errorMessage = 'Some error';
        component.loginForm.setValue({ login: 'johndoe', password: 'secret' });

        component.onReset();

        expect(component.submitted).toBe(false);
        expect(component.errorMessage).toBe('');
        expect(component.loginForm.get('login')?.value).toBeNull();
    });
});
