import { defineConfig } from 'cypress';
import codeCoverageTask from '@cypress/code-coverage/task';

export default defineConfig({
    e2e: {
        baseUrl: 'http://localhost:4200',
        setupNodeEvents(on, config) {
            codeCoverageTask(on, config);
            return config;
        },
        specPattern: 'cypress/e2e/**/*.cy.ts',
        supportFile: 'cypress/support/e2e.ts',
    },
});
