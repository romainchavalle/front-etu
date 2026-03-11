describe('Page Student Edit', () => {
    beforeEach(() => {
        cy.loginAsFakeUser();
        cy.intercept('GET', '/api/students/1', { fixture: 'student.json' }).as('getStudent');
        cy.visit('/students/1/edit');
        cy.wait('@getStudent');
    });

    it('should display the edit form pre-filled with student data', () => {
        cy.get('input[formControlName="firstName"]').should('have.value', 'Alice');
        cy.get('input[formControlName="lastName"]').should('have.value', 'Martin');
        cy.get('input[formControlName="email"]').should('have.value', 'alice@test.com');
    });

    it('should call PUT /api/students/1 and redirect to /students on success', () => {
        cy.intercept('PUT', '/api/students/1', { fixture: 'student.json' }).as('updateStudent');
        cy.intercept('GET', '/api/students', { fixture: 'students.json' }).as('getStudents');

        cy.get('input[formControlName="firstName"]').clear().type('Alice Updated');
        cy.contains('button', 'Save').click();

        cy.wait('@updateStudent').its('request.body').should('include', { firstName: 'Alice Updated' });
        cy.url().should('include', '/students');
    });

    it('should navigate back to /students when clicking "Cancel"', () => {
        cy.intercept('GET', '/api/students', { fixture: 'students.json' }).as('getStudents');
        cy.contains('button', 'Cancel').click();
        cy.url().should('include', '/students');
    });
});
