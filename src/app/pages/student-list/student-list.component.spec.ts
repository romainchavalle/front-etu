import { TestBed, ComponentFixture } from '@angular/core/testing';
import { StudentListComponent } from './student-list.component';
import { StudentService } from '../../core/service/student.service';
import { Router } from '@angular/router';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { Student } from '../../core/models/Student';

describe('StudentListComponent', () => {
    let component: StudentListComponent;
    let fixture: ComponentFixture<StudentListComponent>;
    let studentServiceMock: jest.Mocked<StudentService>;
    let routerMock: jest.Mocked<Router>;

    const mockStudents: Student[] = [
        { id: 1, firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' },
        { id: 2, firstName: 'Bob', lastName: 'Dupont', email: 'bob@mail.com' },
    ];

    beforeEach(async () => {
        studentServiceMock = {
            findAll: jest.fn().mockReturnValue(of(mockStudents)),
            delete: jest.fn(),
        } as any;
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [StudentListComponent],
            providers: [
                { provide: StudentService, useValue: studentServiceMock },
                { provide: Router, useValue: routerMock },
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(StudentListComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('ngOnInit() should load students and set loading to false', () => {
        expect(studentServiceMock.findAll).toHaveBeenCalled();
        expect(component.students).toEqual(mockStudents);
        expect(component.loading).toBe(false);
    });

    it('should set errorMessage when findAll() fails', () => {
        studentServiceMock.findAll.mockReturnValue(throwError(() => new Error('Network error')));
        component.loadStudents();
        expect(component.errorMessage).toBe('Failed to load students.');
        expect(component.loading).toBe(false);
    });

    it('viewStudent() should navigate to /students/:id', () => {
        component.viewStudent(1);
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students', 1]);
    });

    it('editStudent() should navigate to /students/:id/edit', () => {
        component.editStudent(1);
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students', 1, 'edit']);
    });

    it('addStudent() should navigate to /students/create', () => {
        component.addStudent();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students/create']);
    });

    it('deleteStudent() should call delete and reload list if confirmed', () => {
        jest.spyOn(window, 'confirm').mockReturnValue(true);
        studentServiceMock.delete.mockReturnValue(of(undefined));
        component.deleteStudent(1);
        expect(studentServiceMock.delete).toHaveBeenCalledWith(1);
        expect(studentServiceMock.findAll).toHaveBeenCalledTimes(2); // initial + after delete
    });

    it('deleteStudent() should NOT call delete if cancelled', () => {
        jest.spyOn(window, 'confirm').mockReturnValue(false);
        component.deleteStudent(1);
        expect(studentServiceMock.delete).not.toHaveBeenCalled();
    });
});
