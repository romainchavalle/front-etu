describe('Page Student List', () => {
    beforeEach(() => {
        cy.loginAsFakeUser();
        cy.intercept('GET', '/api/students', { fixture: 'students.json' }).as('getStudents');
        cy.visit('/students');
        cy.wait('@getStudents');
    });

    it('should display the list of students', () => {
        cy.contains('Alice').should('be.visible');
        cy.contains('Martin').should('be.visible');
        cy.contains('Bob').should('be.visible');
    });

    it('should navigate to /students/create when clicking "Add Student"', () => {
        cy.contains('button', 'Add Student').click();
        cy.url().should('include', '/students/create');
    });

    it('should navigate to /students/:id when clicking "View"', () => {
        cy.intercept('GET', '/api/students/1', { fixture: 'student.json' }).as('getStudent');
        cy.contains('button', 'View').first().click();
        cy.url().should('match', /\/students\/\d+$/);
    });

    it('should call DELETE /api/students/:id when clicking "Delete" and confirming', () => {
        cy.intercept('DELETE', '/api/students/1', { statusCode: 200, body: {} }).as('deleteStudent');

        cy.window().then((win) => {
            cy.stub(win, 'confirm').returns(true);
        });

        cy.contains('button', 'Delete').first().click();
        cy.wait('@deleteStudent');
        // After delete, list should be refreshed
        cy.wait('@getStudents');
    });
});
