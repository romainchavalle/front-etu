/// <reference types="cypress" />

declare namespace Cypress {
    interface Chainable {
        /**
         * Commande personnalisée pour simuler un utilisateur authentifié.
         * Utilise cy.session() pour mettre en cache et restaurer la session automatiquement.
         * @example cy.loginAsFakeUser()
         */
        loginAsFakeUser(): Chainable<void>;
    }
}
