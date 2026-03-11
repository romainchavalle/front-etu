import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { StudentService } from './student.service';
import { Student, CreateStudent, UpdateStudent } from '../models/Student';

describe('StudentService', () => {
    let service: StudentService;
    let httpMock: HttpTestingController;

    const API_URL = '/api/students';

    const mockStudent: Student = { id: 1, firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' };
    const mockStudents: Student[] = [mockStudent, { id: 2, firstName: 'Bob', lastName: 'Dupont', email: 'bob@mail.com' }];

    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                StudentService,
                provideHttpClient(),
                provideHttpClientTesting(),
            ]
        });
        service = TestBed.inject(StudentService);
        httpMock = TestBed.inject(HttpTestingController);
    });

    afterEach(() => {
        httpMock.verify();
    });

    it('should be created', () => {
        expect(service).toBeTruthy();
    });

    it('findAll() should make a GET request on /api/students and return students', () => {
        service.findAll().subscribe(students => {
            expect(students).toEqual(mockStudents);
        });

        const req = httpMock.expectOne(API_URL);
        expect(req.request.method).toBe('GET');
        req.flush(mockStudents);
    });

    it('findById() should make a GET request on /api/students/:id', () => {
        service.findById(1).subscribe(student => {
            expect(student).toEqual(mockStudent);
        });

        const req = httpMock.expectOne(`${API_URL}/1`);
        expect(req.request.method).toBe('GET');
        req.flush(mockStudent);
    });

    it('create() should make a POST request on /api/students', () => {
        const newStudent: CreateStudent = { firstName: 'Alice', lastName: 'Martin', email: 'alice@mail.com' };

        service.create(newStudent).subscribe(student => {
            expect(student).toEqual(mockStudent);
        });

        const req = httpMock.expectOne(API_URL);
        expect(req.request.method).toBe('POST');
        expect(req.request.body).toEqual(newStudent);
        req.flush(mockStudent);
    });

    it('update() should make a PUT request on /api/students/:id', () => {
        const updateData: UpdateStudent = { firstName: 'Updated', lastName: 'Name', email: 'new@mail.com' };

        service.update(1, updateData).subscribe(student => {
            expect(student).toBeDefined();
        });

        const req = httpMock.expectOne(`${API_URL}/1`);
        expect(req.request.method).toBe('PUT');
        expect(req.request.body).toEqual(updateData);
        req.flush({ ...mockStudent, ...updateData });
    });

    it('delete() should make a DELETE request on /api/students/:id', () => {
        service.delete(1).subscribe(result => {
            expect(result).toBeNull();
        });

        const req = httpMock.expectOne(`${API_URL}/1`);
        expect(req.request.method).toBe('DELETE');
        req.flush(null);
    });
});
