import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { StudentService } from '../../core/service/student.service';
import { Student, UpdateStudent } from '../../core/models/Student';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';

@Component({
    selector: 'app-student-edit',
    imports: [CommonModule, MaterialModule],
    templateUrl: './student-edit.component.html',
    standalone: true,
    styleUrl: './student-edit.component.css'
})
export class StudentEditComponent implements OnInit {
    private studentService = inject(StudentService);
    private formBuilder = inject(FormBuilder);
    private destroyRef = inject(DestroyRef);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    studentForm: FormGroup = new FormGroup({});
    submitted: boolean = false;
    loading: boolean = false;
    loadingData: boolean = true;
    errorMessage: string = '';
    studentId: number = 0;

    ngOnInit() {
        this.studentId = Number(this.route.snapshot.paramMap.get('id'));
        this.studentForm = this.formBuilder.group({
            firstName: ['', Validators.required],
            lastName: ['', Validators.required],
            email: ['', [Validators.required, Validators.email]]
        });

        this.studentService.findById(this.studentId)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (student: Student) => {
                    this.studentForm.patchValue({
                        firstName: student.firstName,
                        lastName: student.lastName,
                        email: student.email
                    });
                    this.loadingData = false;
                },
                error: () => {
                    this.errorMessage = 'Student not found.';
                    this.loadingData = false;
                }
            });
    }

    get form() {
        return this.studentForm.controls;
    }

    onSubmit(): void {
        this.submitted = true;
        this.errorMessage = '';
        if (this.studentForm.invalid) {
            return;
        }
        this.loading = true;
        const student: UpdateStudent = {
            firstName: this.studentForm.get('firstName')?.value,
            lastName: this.studentForm.get('lastName')?.value,
            email: this.studentForm.get('email')?.value
        };
        this.studentService.update(this.studentId, student)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: () => {
                    this.router.navigate(['/students']);
                },
                error: (error: HttpErrorResponse) => {
                    this.loading = false;
                    this.errorMessage = error.error?.message || 'Failed to update student.';
                }
            });
    }

    goBack(): void {
        this.router.navigate(['/students']);
    }
}
