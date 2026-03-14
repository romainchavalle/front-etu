import { TestBed, ComponentFixture } from '@angular/core/testing';
import { StudentCreateComponent } from './student-create.component';
import { StudentService } from '../../core/service/student.service';
import { Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { CreateStudent, Student } from '../../core/models/Student';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

describe('StudentCreateComponent (Integration)', () => {
    let component: StudentCreateComponent;
    let fixture: ComponentFixture<StudentCreateComponent>;
    let httpTestingController: HttpTestingController;
    let routerMock: jest.Mocked<Router>;

    beforeEach(async () => {
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [StudentCreateComponent, ReactiveFormsModule],
            providers: [
                StudentService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: Router, useValue: routerMock },
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(StudentCreateComponent);
        component = fixture.componentInstance;
        httpTestingController = TestBed.inject(HttpTestingController);
        fixture.detectChanges();
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should submit the form and send POST request to the backend with the correct payload', () => {
        const formData: CreateStudent = {
            firstName: 'John',
            lastName: 'Doe',
            email: 'john.doe@test.com'
        };

        const mockCreatedStudent: Student = { id: 99, ...formData };

        component.studentForm.patchValue(formData);

        expect(component.studentForm.valid).toBe(true);
        expect(component.loading).toBe(false);

        // Trigger form submission
        component.onSubmit();

        // Ensure UI state transitions to loading
        expect(component.loading).toBe(true);

        const req = httpTestingController.expectOne('/api/students');
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(formData); // Ensure correct data sent

        // Response from backend
        req.flush(mockCreatedStudent);

        // Verify successful redirection
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
        expect(component.loading).toBe(true); // Component does not reset loading on success since it navigates away
    });

    it('should display error message on backend failure during POST', () => {
        const formData: CreateStudent = {
            firstName: 'Bad',
            lastName: 'Request',
            email: 'bad@request.com'
        };

        component.studentForm.patchValue(formData);
        component.onSubmit();

        const req = httpTestingController.expectOne('/api/students');
        req.flush('Error creating student', { status: 400, statusText: 'Bad Request' });

        expect(component.errorMessage).toBe('Failed to create student.');
        expect(component.loading).toBe(false);
        expect(routerMock.navigate).not.toHaveBeenCalled();
    });
});
