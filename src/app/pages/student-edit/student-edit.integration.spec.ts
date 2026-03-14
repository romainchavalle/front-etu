import { TestBed, ComponentFixture } from '@angular/core/testing';
import { StudentEditComponent } from './student-edit.component';
import { StudentService } from '../../core/service/student.service';
import { Router, ActivatedRoute } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { UpdateStudent, Student } from '../../core/models/Student';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { ReactiveFormsModule } from '@angular/forms';

describe('StudentEditComponent (Integration)', () => {
    let component: StudentEditComponent;
    let fixture: ComponentFixture<StudentEditComponent>;
    let httpTestingController: HttpTestingController;
    let routerMock: jest.Mocked<Router>;

    const validStudentId = 1;
    const initialStudent: Student = { id: validStudentId, firstName: 'Old', lastName: 'Name', email: 'old@test.com' };

    beforeEach(async () => {
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [StudentEditComponent, ReactiveFormsModule],
            providers: [
                StudentService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: Router, useValue: routerMock },
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { paramMap: { get: () => validStudentId.toString() } } }
                },
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(StudentEditComponent);
        component = fixture.componentInstance;
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should fetch the student, populate form, and submit PUT request on save', () => {
        // Step 1: Initialize component and intercept the GET request to populate the form
        fixture.detectChanges();

        expect(component.loadingData).toBe(true);

        const getReq = httpTestingController.expectOne(`/api/students/${validStudentId}`);
        expect(getReq.request.method).toBe('GET');

        // Return existing student from DB
        getReq.flush(initialStudent);
        fixture.detectChanges();

        expect(component.loadingData).toBe(false);
        // Verify getter
        expect(component.form).toBeTruthy();
        expect(component.form['firstName']).toBeDefined();

        // Form should now have the initial values loaded
        expect(component.studentForm.value.firstName).toBe(initialStudent.firstName);

        // Step 2: Modify the form values
        const updatedData: UpdateStudent = {
            firstName: 'New',
            lastName: 'Name',
            email: 'new@test.com'
        };
        component.studentForm.patchValue(updatedData);

        // Step 3: Submit the form
        component.onSubmit();

        expect(component.loading).toBe(true);

        // Expect the resulting PUT request with the updated values
        const putReq = httpTestingController.expectOne(`/api/students/${validStudentId}`);
        expect(putReq.request.method).toBe('PUT');
        expect(putReq.request.body).toEqual(updatedData);

        // Flush the response from the server (success)
        putReq.flush({ id: validStudentId, ...updatedData });

        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
        expect(component.loading).toBe(true); // Component does not reset loading on success since it navigates away
    });

    it('should handle error when fetching student fails (e.g. 404)', () => {
        fixture.detectChanges();

        const getReq = httpTestingController.expectOne(`/api/students/${validStudentId}`);
        getReq.flush(null, { status: 404, statusText: 'Not Found' });
        fixture.detectChanges();

        expect(component.loadingData).toBe(false);
        expect(component.errorMessage).toBe('Student not found.');
    });

    it('should handle error when updating student fails', () => {
        fixture.detectChanges();

        const getReq = httpTestingController.expectOne(`/api/students/${validStudentId}`);
        getReq.flush(initialStudent);
        fixture.detectChanges();

        component.studentForm.patchValue({ firstName: 'New' });
        component.onSubmit();

        const putReq = httpTestingController.expectOne(`/api/students/${validStudentId}`);
        putReq.flush({ message: 'Validation failed' }, { status: 400, statusText: 'Bad Request' });

        expect(component.loading).toBe(false);
        expect(component.errorMessage).toBe('Validation failed');
    });

    it('should handle default error string when updating student fails', () => {
        fixture.detectChanges();

        const getReq = httpTestingController.expectOne(`/api/students/${validStudentId}`);
        getReq.flush(initialStudent);
        fixture.detectChanges();

        component.studentForm.patchValue({ firstName: 'New' });
        component.onSubmit();

        const putReq = httpTestingController.expectOne(`/api/students/${validStudentId}`);
        putReq.flush(null, { status: 500, statusText: 'Server Error' });

        expect(component.loading).toBe(false);
        expect(component.errorMessage).toBe('Failed to update student.');
    });
});
