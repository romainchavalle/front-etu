import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { UserService } from './user.service';
import { Register } from '../models/Register';
import { Login } from '../models/Login';

describe('UserService', () => {
  let service: UserService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        UserService,
        provideHttpClient(),
        provideHttpClientTesting(),
      ]
    });
    service = TestBed.inject(UserService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('register() should make a POST request on /api/register', () => {
    const registerData: Register = { firstName: 'John', lastName: 'Doe', login: 'johndoe', password: 'secret' };

    service.register(registerData).subscribe(result => {
      expect(result).toBeDefined();
    });

    const req = httpMock.expectOne('/api/register');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(registerData);
    req.flush({});
  });

  it('login() should make a POST request on /api/login and return the JWT token as text', () => {
    const loginData: Login = { login: 'johndoe', password: 'secret' };
    const fakeToken = 'eyJhbGciOiJIUzI1NiJ9.fake';

    service.login(loginData).subscribe(token => {
      expect(token).toBe(fakeToken);
    });

    const req = httpMock.expectOne('/api/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.responseType).toBe('text');
    req.flush(fakeToken);
  });
});
