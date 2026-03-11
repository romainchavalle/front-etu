describe('Page Register', () => {
    beforeEach(() => {
        cy.visit('/register');
    });

    it('should display the registration form', () => {
        cy.get('form').should('exist');
        cy.get('input[formControlName="firstName"]').should('exist');
        cy.get('input[formControlName="lastName"]').should('exist');
        cy.get('input[formControlName="login"]').should('exist');
        cy.get('input[formControlName="password"]').should('exist');
    });

    it('should show validation errors when submitting an empty form', () => {
        cy.contains('button', 'Register').click();
        // Form should stay on the same page - no navigation
        cy.url().should('include', '/register');
        // Validation errors should appear
        cy.contains('First Name is required').should('be.visible');
    });

    it('should call POST /api/register when form is valid', () => {
        cy.intercept('POST', '/api/register', { statusCode: 200, body: {} }).as('register');

        cy.get('input[formControlName="firstName"]').type('John');
        cy.get('input[formControlName="lastName"]').type('Doe');
        cy.get('input[formControlName="login"]').type('johndoe');
        cy.get('input[formControlName="password"]').type('secret123');

        cy.contains('button', 'Register').click();

        cy.wait('@register').its('request.body').should('deep.equal', {
            firstName: 'John',
            lastName: 'Doe',
            login: 'johndoe',
            password: 'secret123'
        });
    });
});
