describe('Page Student Create', () => {
    beforeEach(() => {
        cy.loginAsFakeUser();
        cy.visit('/students/create');
    });

    it('should display the create student form', () => {
        cy.get('form').should('exist');
        cy.get('input[formControlName="firstName"]').should('exist');
        cy.get('input[formControlName="lastName"]').should('exist');
        cy.get('input[formControlName="email"]').should('exist');
    });

    it('should stay on the page and show errors if form is invalid (empty)', () => {
        cy.contains('button', 'Create').click();
        cy.url().should('include', '/students/create');
        cy.contains('First Name is required').should('be.visible');
    });

    it('should call POST /api/students and redirect to /students on success', () => {
        cy.intercept('POST', '/api/students', { fixture: 'student.json' }).as('createStudent');
        cy.intercept('GET', '/api/students', { fixture: 'students.json' }).as('getStudents');

        cy.get('input[formControlName="firstName"]').type('Alice');
        cy.get('input[formControlName="lastName"]').type('Martin');
        cy.get('input[formControlName="email"]').type('alice@test.com');

        cy.contains('button', 'Create').click();

        cy.wait('@createStudent');
        cy.url().should('include', '/students');
    });

    it('should navigate back to /students when clicking "Cancel"', () => {
        cy.intercept('GET', '/api/students', { fixture: 'students.json' }).as('getStudents');
        cy.contains('button', 'Cancel').click();
        cy.url().should('include', '/students');
    });
});
