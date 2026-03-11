describe('Page Login', () => {
    beforeEach(() => {
        cy.visit('/login');
    });

    it('should display the login form', () => {
        cy.get('form').should('exist');
        cy.get('input[formControlName="login"]').should('exist');
        cy.get('input[formControlName="password"]').should('exist');
    });

    it('should display an error message when credentials are invalid', () => {
        cy.intercept('POST', '/api/login', {
            statusCode: 401,
            // The error body must match what the component tries to parse
            body: '{"message":"Invalid credentials"}',
            headers: { 'content-type': 'text/plain' }
        }).as('loginFail');

        cy.get('input[formControlName="login"]').type('baduser');
        cy.get('input[formControlName="password"]').type('badpassword');
        cy.contains('button', 'Login').click();

        cy.wait('@loginFail');
        cy.get('.alert-danger').should('be.visible');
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
