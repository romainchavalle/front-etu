import { TestBed, ComponentFixture } from '@angular/core/testing';
import { StudentDetailComponent } from './student-detail.component';
import { StudentService } from '../../core/service/student.service';
import { Router, ActivatedRoute } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { Student } from '../../core/models/Student';

describe('StudentDetailComponent', () => {
    let component: StudentDetailComponent;
    let fixture: ComponentFixture<StudentDetailComponent>;
    let studentServiceMock: jest.Mocked<StudentService>;
    let routerMock: jest.Mocked<Router>;

    const mockStudent: Student = { id: 1, firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' };

    beforeEach(async () => {
        studentServiceMock = { findById: jest.fn().mockReturnValue(of(mockStudent)) } as any;
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [StudentDetailComponent],
            providers: [
                { provide: StudentService, useValue: studentServiceMock },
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
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('ngOnInit() should load the student by id', () => {
        expect(studentServiceMock.findById).toHaveBeenCalledWith(1);
        expect(component.student).toEqual(mockStudent);
        expect(component.loading).toBe(false);
    });

    it('should set errorMessage when findById() fails', () => {
        studentServiceMock.findById.mockReturnValue(throwError(() => new Error('Not found')));
        component.ngOnInit();
        expect(component.errorMessage).toBe('Student not found.');
        expect(component.loading).toBe(false);
    });

    it('goBack() should navigate to /students', () => {
        component.goBack();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
    });

    it('editStudent() should navigate to /students/:id/edit when student is loaded', () => {
        component.student = mockStudent;
        component.editStudent();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students', 1, 'edit']);
    });

    it('editStudent() should NOT navigate when student is null', () => {
        component.student = null;
        component.editStudent();
        expect(routerMock.navigate).not.toHaveBeenCalled();
    });
});
