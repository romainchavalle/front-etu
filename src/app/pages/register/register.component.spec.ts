import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RegisterComponent } from './register.component';
import { UserService } from '../../core/service/user.service';
import { ReactiveFormsModule } from '@angular/forms';
import { provideNoopAnimations } from '@angular/platform-browser/animations';
import { of } from 'rxjs';

describe('RegisterComponent', () => {
  let component: RegisterComponent;
  let fixture: ComponentFixture<RegisterComponent>;
  let userServiceMock: jest.Mocked<UserService>;

  beforeEach(async () => {
    userServiceMock = { register: jest.fn() } as any;

    jest.spyOn(window, 'alert').mockImplementation(() => { });

    await TestBed.configureTestingModule({
      imports: [RegisterComponent, ReactiveFormsModule],
      providers: [
        { provide: UserService, useValue: userServiceMock },
        provideNoopAnimations(),
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RegisterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize the register form with empty fields', () => {
    expect(component.registerForm.get('firstName')?.value).toBe('');
    expect(component.registerForm.get('login')?.value).toBe('');
  });

  it('onSubmit() should not call userService.register() when form is invalid', () => {
    component.onSubmit();
    expect(component.submitted).toBe(true);
    expect(userServiceMock.register).not.toHaveBeenCalled();
  });

  it('onSubmit() should call userService.register() when form is valid', () => {
    userServiceMock.register.mockReturnValue(of({}));

    component.registerForm.setValue({
      firstName: 'John',
      lastName: 'Doe',
      login: 'johndoe',
      password: 'secret'
    });
    component.onSubmit();

    expect(userServiceMock.register).toHaveBeenCalledWith({
      firstName: 'John',
      lastName: 'Doe',
      login: 'johndoe',
      password: 'secret'
    });
  });

  it('onReset() should reset the form', () => {
    component.submitted = true;
    component.registerForm.setValue({ firstName: 'John', lastName: 'Doe', login: 'johndoe', password: 'secret' });

    component.onReset();

    expect(component.submitted).toBe(false);
    expect(component.registerForm.get('firstName')?.value).toBeNull();
  });
});
