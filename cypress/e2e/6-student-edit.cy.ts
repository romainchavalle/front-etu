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

    it('should show validation errors when clearing required fields and submitting', () => {
        cy.get('input[formControlName="firstName"]').clear();
        cy.get('input[formControlName="lastName"]').clear();
        cy.get('input[formControlName="email"]').clear();

        cy.contains('button', 'Save').click();

        cy.get('.invalid-feedback').should('be.visible');
        cy.get('.invalid-feedback').should('contain', 'First Name is required');
        cy.get('.invalid-feedback').should('contain', 'Last Name is required');
        cy.get('.invalid-feedback').should('contain', 'Email is required');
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

    it('should display an error if the student fetch fails (e.g. 404)', () => {
        // Re-visit the page with a failing intercept since beforeEach succeeded
        cy.intercept('GET', '/api/students/2', {
            statusCode: 404,
            body: 'Not found'
        }).as('getStudentFail');

        cy.visit('/students/2/edit');
        cy.wait('@getStudentFail');

        cy.get('.alert-danger').should('be.visible').and('contain', 'Student not found.');
    });

    it('should display an error if the form submission fails', () => {
        cy.intercept('PUT', '/api/students/1', {
            statusCode: 400,
            body: { message: 'Validation error' }
        }).as('updateFail');

        cy.get('input[formControlName="firstName"]').clear().type('Alice Invalid');
        cy.contains('button', 'Save').click();

        cy.wait('@updateFail');
        cy.get('.alert-danger').should('be.visible').and('contain', 'Validation error');
    });
});
