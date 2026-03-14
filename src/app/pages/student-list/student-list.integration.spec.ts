import { TestBed, ComponentFixture } from '@angular/core/testing';
import { StudentListComponent } from './student-list.component';
import { StudentService } from '../../core/service/student.service';
import { Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Student } from '../../core/models/Student';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

describe('StudentListComponent (Integration)', () => {
    let component: StudentListComponent;
    let fixture: ComponentFixture<StudentListComponent>;
    let httpTestingController: HttpTestingController;
    let routerMock: jest.Mocked<Router>;

    const mockStudents: Student[] = [
        { id: 1, firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' },
        { id: 2, firstName: 'Bob', lastName: 'Dupont', email: 'bob@mail.com' },
    ];

    beforeEach(async () => {
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [StudentListComponent],
            providers: [
                StudentService, // Provide the REAL service
                provideHttpClient(), // Provide the REAL HttpClient
                provideHttpClientTesting(), // Intercept HTTP calls
                { provide: Router, useValue: routerMock },
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(StudentListComponent);
        component = fixture.componentInstance;
        httpTestingController = TestBed.inject(HttpTestingController);

        // Don't call fixture.detectChanges() here yet, because it triggers ngOnInit and the initial HTTP request.
        // We want to control that in the tests.
    });

    afterEach(() => {
        httpTestingController.verify(); // Ensure no outstanding requests
    });

    it('should load students from the backend and display them on initialization', () => {
        // Trigger ngOnInit and the initial HTTP call
        fixture.detectChanges();

        // Verify the component is loading
        expect(component.loading).toBe(true);

        // Expect the HTTP call to the backend
        const req = httpTestingController.expectOne('/api/students');
        expect(req.request.method).toBe('GET');

        // Flush the response with mock data
        req.flush(mockStudents);

        // Let the UI update
        fixture.detectChanges();

        // Verify component state updated through the service
        expect(component.students).toEqual(mockStudents);
        expect(component.loading).toBe(false);
        expect(component.errorMessage).toBe('');
    });

    it('should handle backend errors during initialization gracefully', () => {
        // Trigger ngOnInit
        fixture.detectChanges();

        const req = httpTestingController.expectOne('/api/students');

        // Simulate an HTTP 500 error from the backend
        req.flush('Internal Server Error', { status: 500, statusText: 'Server Error' });

        // Let the UI update
        fixture.detectChanges();

        // Verify component state handled the error
        expect(component.students).toEqual([]);
        expect(component.loading).toBe(false);
        expect(component.errorMessage).toBe('Failed to load students.');
    });

    it('should perform a full delete flow (HTTP DELETE and then HTTP GET to reload)', () => {
        // Initial load
        fixture.detectChanges();
        httpTestingController.expectOne('/api/students').flush(mockStudents);

        // Mock confirmation dialog to click "OK"
        jest.spyOn(window, 'confirm').mockReturnValue(true);

        // Trigger delete for student with ID 1
        component.deleteStudent(1);

        // Expect the DELETE HTTP call
        const deleteReq = httpTestingController.expectOne('/api/students/1');
        expect(deleteReq.request.method).toBe('DELETE');

        // Flush the delete response (success)
        deleteReq.flush(null);

        // The component should now trigger a reload (GET /api/students)
        const reloadReq = httpTestingController.expectOne('/api/students');
        expect(reloadReq.request.method).toBe('GET');

        // Flush the reload response with a new mocked list (without Alice)
        reloadReq.flush([mockStudents[1]]);

        // Verify updating component state
        fixture.detectChanges();
        expect(component.students.length).toBe(1);
        expect(component.students[0].firstName).toBe('Bob');
    });
});
