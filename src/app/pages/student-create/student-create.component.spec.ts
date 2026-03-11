import { TestBed, ComponentFixture } from '@angular/core/testing';
import { StudentCreateComponent } from './student-create.component';
import { StudentService } from '../../core/service/student.service';
import { Router } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { Student } from '../../core/models/Student';

describe('StudentCreateComponent', () => {
    let component: StudentCreateComponent;
    let fixture: ComponentFixture<StudentCreateComponent>;
    let studentServiceMock: jest.Mocked<StudentService>;
    let routerMock: jest.Mocked<Router>;

    const mockStudent: Student = { id: 1, firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' };

    beforeEach(async () => {
        studentServiceMock = { create: jest.fn() } as any;
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [StudentCreateComponent, ReactiveFormsModule],
            providers: [
                { provide: StudentService, useValue: studentServiceMock },
                { provide: Router, useValue: routerMock },
                provideNoopAnimations(),
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(StudentCreateComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('should initialize the form with empty firstName, lastName, email', () => {
        expect(component.studentForm.get('firstName')?.value).toBe('');
        expect(component.studentForm.get('email')?.value).toBe('');
    });

    it('onSubmit() should not call studentService.create() if the form is invalid', () => {
        component.onSubmit();
        expect(component.submitted).toBe(true);
        expect(studentServiceMock.create).not.toHaveBeenCalled();
    });

    it('onSubmit() should call studentService.create() and navigate on success', () => {
        studentServiceMock.create.mockReturnValue(of(mockStudent));

        component.studentForm.setValue({ firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' });
        component.onSubmit();

        expect(studentServiceMock.create).toHaveBeenCalledWith({ firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' });
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
    });

    it('onSubmit() should set errorMessage on failure', () => {
        const httpError = new HttpErrorResponse({ error: { message: 'Email already used' }, status: 400 });
        studentServiceMock.create.mockReturnValue(throwError(() => httpError));

        component.studentForm.setValue({ firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' });
        component.onSubmit();

        expect(component.errorMessage).toBe('Email already used');
    });

    it('goBack() should navigate to /students', () => {
        component.goBack();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
    });
});
