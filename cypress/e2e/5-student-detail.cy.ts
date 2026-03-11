describe('Page Student Detail', () => {
    beforeEach(() => {
        cy.loginAsFakeUser();
        cy.intercept('GET', '/api/students/1', { fixture: 'student.json' }).as('getStudent');
        cy.visit('/students/1');
        cy.wait('@getStudent');
    });

    it('should display the student details', () => {
        cy.contains('Alice').should('be.visible');
        cy.contains('Martin').should('be.visible');
        cy.contains('alice@test.com').should('be.visible');
    });

    it('should navigate to /students/1/edit when clicking "Edit"', () => {
        cy.intercept('GET', '/api/students/1', { fixture: 'student.json' }).as('getStudentForEdit');
        cy.contains('button', 'Edit').click();
        cy.url().should('include', '/students/1/edit');
    });

    it('should navigate back to /students when clicking "Back to list"', () => {
        cy.intercept('GET', '/api/students', { fixture: 'students.json' }).as('getStudents');
        cy.contains('button', 'Back to list').click();
        cy.url().should('include', '/students');
    });
});
