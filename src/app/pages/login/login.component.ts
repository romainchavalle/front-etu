import { Component, DestroyRef, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { MaterialModule } from '../../shared/material.module';
import { UserService } from '../../core/service/user.service';
import { AuthService } from '../../core/service/auth.service';
import { Login } from '../../core/models/Login';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';

@Component({
    selector: 'app-login',
    imports: [CommonModule, MaterialModule],
    templateUrl: './login.component.html',
    standalone: true,
    styleUrl: './login.component.css'
})
export class LoginComponent implements OnInit {
    private userService = inject(UserService);
    private authService = inject(AuthService);
    private formBuilder = inject(FormBuilder);
    private destroyRef = inject(DestroyRef);
    private router = inject(Router);
    loginForm: FormGroup = new FormGroup({});
    submitted: boolean = false;
    loading: boolean = false;
    errorMessage: string = '';

    ngOnInit() {
        this.loginForm = this.formBuilder.group(
            {
                login: ['', Validators.required],
                password: ['', Validators.required]
            },
        );
    }

    get form() {
        return this.loginForm.controls;
    }

    onSubmit(): void {
        this.submitted = true;
        this.errorMessage = '';
        if (this.loginForm.invalid) {
            return;
        }
        this.loading = true;
        const loginUser: Login = {
            login: this.loginForm.get('login')?.value,
            password: this.loginForm.get('password')?.value
        };
        this.userService.login(loginUser)
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe({
                next: (token: string) => {
                    this.loading = false;
                    this.authService.saveToken(token);
                    this.router.navigate(['/students']);
                },
                error: (error: HttpErrorResponse) => {
                    this.loading = false;
                    if (error.error && typeof error.error === 'string') {
                        try {
                            const parsed = JSON.parse(error.error);
                            this.errorMessage = parsed.message || 'An error occurred';
                        } catch {
                            this.errorMessage = error.error;
                        }
                    } else if (error.error?.message) {
                        this.errorMessage = error.error.message;
                    } else {
                        this.errorMessage = 'An error occurred. Please try again.';
                    }
                }
            });
    }

    onReset(): void {
        this.submitted = false;
        this.errorMessage = '';
        this.loginForm.reset();
    }
}
