import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { StudentService } from '../../core/service/student.service';
import { Student } from '../../core/models/Student';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';

@Component({
    selector: 'app-student-list',
    imports: [CommonModule, MaterialModule],
    templateUrl: './student-list.component.html',
    standalone: true,
    styleUrl: './student-list.component.css'
})
export class StudentListComponent implements OnInit {
    private studentService = inject(StudentService);
    private destroyRef = inject(DestroyRef);
    private router = inject(Router);
    students: Student[] = [];
    loading: boolean = true;
    errorMessage: string = '';

    ngOnInit() {
        this.loadStudents();
    }

    loadStudents(): void {
        this.loading = true;
        this.studentService.findAll()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (students) => {
                    this.students = students;
                    this.loading = false;
                },
                error: () => {
                    this.errorMessage = 'Failed to load students.';
                    this.loading = false;
                }
            });
    }

    viewStudent(id: number): void {
        this.router.navigate(['/students', id]);
    }

    editStudent(id: number): void {
        this.router.navigate(['/students', id, 'edit']);
    }

    deleteStudent(id: number): void {
        if (confirm('Are you sure you want to delete this student?')) {
            this.studentService.delete(id)
                .pipe(takeUntilDestroyed(this.destroyRef))
                .subscribe({
                    next: () => this.loadStudents(),
                    error: () => this.errorMessage = 'Failed to delete student.'
                });
        }
    }

    addStudent(): void {
        this.router.navigate(['/students/create']);
    }
}
