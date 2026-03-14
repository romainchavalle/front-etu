import { TestBed, ComponentFixture } from '@angular/core/testing';
import { RegisterComponent } from './register.component';
import { UserService } from '../../core/service/user.service';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Register } from '../../core/models/Register';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

describe('RegisterComponent (Integration)', () => {
    let component: RegisterComponent;
    let fixture: ComponentFixture<RegisterComponent>;
    let httpTestingController: HttpTestingController;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [RegisterComponent, ReactiveFormsModule],
            providers: [
                UserService,
                provideHttpClient(),
                provideHttpClientTesting(),
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(RegisterComponent);
        component = fixture.componentInstance;
        httpTestingController = TestBed.inject(HttpTestingController);

        // Mocking window.alert to prevent blocking
        jest.spyOn(window, 'alert').mockImplementation(() => { });

        fixture.detectChanges();
    });

    afterEach(() => {
        httpTestingController.verify();
        jest.restoreAllMocks();
    });

    it('should submit the form and send POST request to the backend with correct payload', () => {
        const formData: Register = {
            firstName: 'John',
            lastName: 'Doe',
            login: 'johndoe',
            password: 'securepassword123'
        };

        // Patch form
        component.registerForm.patchValue(formData);

        expect(component.registerForm.valid).toBe(true);

        // Submit form
        component.onSubmit();

        const req = httpTestingController.expectOne('/api/register');
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(formData);

        // Flush success response (no return data expected usually)
        req.flush({});

        // Assert alert was called
        expect(window.alert).toHaveBeenCalledWith('SUCCESS!! :-)');
    });
});
