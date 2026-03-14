import { TestBed, ComponentFixture } from '@angular/core/testing';
import { StudentDetailComponent } from './student-detail.component';
import { StudentService } from '../../core/service/student.service';
import { Router, ActivatedRoute } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { Student } from '../../core/models/Student';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';

describe('StudentDetailComponent (Integration)', () => {
    let component: StudentDetailComponent;
    let fixture: ComponentFixture<StudentDetailComponent>;
    let httpTestingController: HttpTestingController;
    let routerMock: jest.Mocked<Router>;

    const mockStudent: Student = { id: 1, firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' };

    beforeEach(async () => {
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [StudentDetailComponent],
            providers: [
                StudentService,
                provideHttpClient(),
                provideHttpClientTesting(),
                { provide: Router, useValue: routerMock },
                {
                    provide: ActivatedRoute,
                    useValue: { snapshot: { paramMap: { get: () => '1' } } }
                },
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(StudentDetailComponent);
        component = fixture.componentInstance;
        httpTestingController = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpTestingController.verify();
    });

    it('should fetch the student detail from backend on initialization and display it', () => {
        fixture.detectChanges(); // Triggers ngOnInit and GET /api/students/1

        expect(component.loading).toBe(true);

        const req = httpTestingController.expectOne('/api/students/1');
        expect(req.request.method).toBe('GET');

        req.flush(mockStudent);
        fixture.detectChanges();

        expect(component.student).toEqual(mockStudent);
        expect(component.loading).toBe(false);
    });

    it('should handle backend errors (e.g. 404 Not Found) correctly', () => {
        fixture.detectChanges();

        const req = httpTestingController.expectOne('/api/students/1');
        req.flush('Student Not Found', { status: 404, statusText: 'Not Found' });

        fixture.detectChanges();

        expect(component.student).toBeNull();
        expect(component.errorMessage).toBe('Student not found.');
    });
});
