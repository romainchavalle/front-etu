describe('Page Login', () => {
    beforeEach(() => {
        cy.visit('/login');
    });

    it('should display the login form', () => {
        cy.get('form').should('exist');
        cy.get('input[formControlName="login"]').should('exist');
        cy.get('input[formControlName="password"]').should('exist');
    });

    it('should show validation errors when submitting an empty form', () => {
        cy.contains('button', 'Login').click();
        cy.get('.invalid-feedback').should('be.visible');
        cy.get('.invalid-feedback').should('contain', 'Login is required');
        cy.get('.invalid-feedback').should('contain', 'Password is required');
    });

    it('should display an error message for plain string backend error', () => {
        cy.intercept('POST', '/api/login', {
            statusCode: 401,
            body: 'Invalid credentials', // plain string
            headers: { 'content-type': 'text/plain' }
        }).as('loginFail');

        cy.get('input[formControlName="login"]').type('baduser');
        cy.get('input[formControlName="password"]').type('badpassword');
        cy.contains('button', 'Login').click();

        cy.wait('@loginFail');
        cy.get('.alert-danger').should('be.visible').and('contain', 'Invalid credentials');
    });

    it('should display an error message for JSON message backend error', () => {
        cy.intercept('POST', '/api/login', {
            statusCode: 401,
            body: { message: 'Bad credentials JSON' }
        }).as('loginFailJSON');

        cy.get('input[formControlName="login"]').clear().type('baduser');
        cy.get('input[formControlName="password"]').clear().type('badpassword');
        cy.contains('button', 'Login').click();

        cy.wait('@loginFailJSON');
        cy.get('.alert-danger').should('be.visible').and('contain', 'Bad credentials JSON');
    });

    it('should display a default error message for unknown error format', () => {
        cy.intercept('POST', '/api/login', {
            statusCode: 500,
            body: {}
        }).as('loginFailUnknown');

        cy.get('input[formControlName="login"]').clear().type('baduser');
        cy.get('input[formControlName="password"]').clear().type('badpassword');
        cy.contains('button', 'Login').click();

        cy.wait('@loginFailUnknown');
        cy.get('.alert-danger').should('be.visible').and('contain', 'An error occurred');
    });

    it('should navigate to /students after successful login', () => {
        cy.intercept('POST', '/api/login', {
            statusCode: 200,
            body: 'fake-jwt-token',
            headers: { 'content-type': 'text/plain' }
        }).as('loginSuccess');
        cy.intercept('GET', '/api/students', { fixture: 'students.json' }).as('getStudents');

        cy.get('input[formControlName="login"]').type('johndoe');
        cy.get('input[formControlName="password"]').type('password123');
        cy.contains('button', 'Login').click();

        cy.wait('@loginSuccess');
        cy.url().should('include', '/students');
    });

    it('should redirect to /login when accessing a protected page unauthenticated', () => {
        cy.visit('/students');
        cy.url().should('include', '/login');
    });
});
