import '@cypress/code-coverage/support';

// Commande personnalisée pour gérer l'authentification via cy.session()
Cypress.Commands.add('loginAsFakeUser', () => {
    cy.session('fakeUser', () => {
        // Simule un utilisateur authentifié en positionnant un faux token JWT
        // cy.session() met en cache ce state et le restaure automatiquement entre les tests
        cy.window().then((win) => {
            win.localStorage.setItem('jwt_token', 'fake-jwt-token');
        });
    });
});
