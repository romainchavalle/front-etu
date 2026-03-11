import { TestBed, ComponentFixture } from '@angular/core/testing';
import { StudentEditComponent } from './student-edit.component';
import { StudentService } from '../../core/service/student.service';
import { Router, ActivatedRoute } from '@angular/router';
import { ReactiveFormsModule } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of, throwError } from 'rxjs';
import { Student } from '../../core/models/Student';
import { HttpErrorResponse } from '@angular/common/http';

describe('StudentEditComponent', () => {
    let component: StudentEditComponent;
    let fixture: ComponentFixture<StudentEditComponent>;
    let studentServiceMock: jest.Mocked<StudentService>;
    let routerMock: jest.Mocked<Router>;

    const mockStudent: Student = { id: 1, firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' };

    beforeEach(async () => {
        studentServiceMock = {
            findById: jest.fn().mockReturnValue(of(mockStudent)),
            update: jest.fn(),
        } as any;
        routerMock = { navigate: jest.fn() } as any;

        await TestBed.configureTestingModule({
            imports: [StudentEditComponent, ReactiveFormsModule],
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

        fixture = TestBed.createComponent(StudentEditComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });

    it('ngOnInit() should load the student data and pre-fill the form', () => {
        expect(studentServiceMock.findById).toHaveBeenCalledWith(1);
        expect(component.studentForm.get('firstName')?.value).toBe('Alice');
        expect(component.studentForm.get('email')?.value).toBe('alice@mail.com');
        expect(component.loadingData).toBe(false);
    });

    it('should set errorMessage when findById() fails on load', () => {
        studentServiceMock.findById.mockReturnValue(throwError(() => new Error('Not found')));
        component.ngOnInit();
        expect(component.errorMessage).toBe('Student not found.');
    });

    it('onSubmit() should not call studentService.update() if form is invalid', () => {
        component.studentForm.reset();
        component.onSubmit();
        expect(component.submitted).toBe(true);
        expect(studentServiceMock.update).not.toHaveBeenCalled();
    });

    it('onSubmit() should call studentService.update() and navigate on success', () => {
        studentServiceMock.update.mockReturnValue(of(mockStudent));

        component.studentForm.setValue({ firstName: 'Updated', lastName: 'Name', email: 'new@mail.com' });
        component.onSubmit();

        expect(studentServiceMock.update).toHaveBeenCalledWith(1, { firstName: 'Updated', lastName: 'Name', email: 'new@mail.com' });
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
    });

    it('onSubmit() should set errorMessage on update failure', () => {
        const httpError = new HttpErrorResponse({ error: { message: 'Update failed' }, status: 400 });
        studentServiceMock.update.mockReturnValue(throwError(() => httpError));

        component.studentForm.setValue({ firstName: 'Updated', lastName: 'Name', email: 'new@mail.com' });
        component.onSubmit();

        expect(component.errorMessage).toBe('Update failed');
    });

    it('goBack() should navigate to /students', () => {
        component.goBack();
        expect(routerMock.navigate).toHaveBeenCalledWith(['/students']);
    });
});
