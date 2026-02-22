import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { StudentService } from '../../core/service/student.service';
import { Student } from '../../core/models/Student';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
    selector: 'app-student-detail',
    imports: [CommonModule, MaterialModule],
    templateUrl: './student-detail.component.html',
    standalone: true,
    styleUrl: './student-detail.component.css'
})
export class StudentDetailComponent implements OnInit {
    private studentService = inject(StudentService);
    private destroyRef = inject(DestroyRef);
    private route = inject(ActivatedRoute);
    private router = inject(Router);
    student: Student | null = null;
    loading: boolean = true;
    errorMessage: string = '';

    ngOnInit() {
        const id = Number(this.route.snapshot.paramMap.get('id'));
        this.studentService.findById(id)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (student) => {
                    this.student = student;
                    this.loading = false;
                },
                error: () => {
                    this.errorMessage = 'Student not found.';
                    this.loading = false;
                }
            });
    }

    goBack(): void {
        this.router.navigate(['/students']);
    }

    editStudent(): void {
        if (this.student) {
            this.router.navigate(['/students', this.student.id, 'edit']);
        }
    }
}
