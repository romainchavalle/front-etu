# 🎓 Student Portal - Frontend (Angular)

> A modern, secure, and rigorously tested Single Page Application (SPA) for student management.

![Angular](https://img.shields.io/badge/Angular_19-DD0031?style=for-the-badge&logo=angular&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=for-the-badge&logo=typescript&logoColor=white)
![Angular Material](https://img.shields.io/badge/Material-3f51b5?style=for-the-badge&logo=angular&logoColor=white)
![Cypress](https://img.shields.io/badge/Cypress-17202C?style=for-the-badge&logo=cypress&logoColor=white)
![Jest](https://img.shields.io/badge/Jest-C21325?style=for-the-badge&logo=jest&logoColor=white)

## 📖 Overview & Business Logic

The **Student Portal Frontend** is the user interface designed for university administrators and teaching staff to manage student data.

From a **functional perspective**, it enables staff to:
- Browse and search a directory of enrolled students.
- Register new students and edit their academic profiles.
- Securely authenticate into the system to access sensitive data.

From a **technical perspective**, it is an enterprise-grade Angular application designed to interact with a secure Java/Spring Boot backend API. This project strongly emphasizes **Code Quality and Test-Driven Development (TDD)**, featuring exhaustive unit, integration, and End-to-End (E2E) testing.

---

## 🏗️ Architecture & Features

The application is structured using Angular's best practices, with a strict separation between core logic, shared UI, and feature pages.

### 🔐 Security & Core
- **JWT Authentication Flow:** Fully implemented login and registration system.
- **Route Protection:** Uses an `AuthGuard` (`src/app/core/guard/auth.guard.ts`) to prevent unauthorized access to protected routes.
- **HTTP Interceptors:** An `AuthInterceptor` automatically injects Bearer tokens into outgoing API requests.

### 👥 Student Management (CRUD)
- **Student List:** Displays all students with pagination/filtering.
- **Student Creation/Edition:** Reactive Forms for creating and updating student profiles.
- **Student Details:** Dedicated view for individual student data.

### 🎨 UI / UX
- **Angular Material:** The entire UI is built using the `shared/material.module.ts` for a clean, responsive, and accessible Google Material Design interface.

---

## 🧪 Comprehensive Testing Suite

This project stands out for its rigorous testing implementation, covering the entire application lifecycle.

### 1. End-to-End (E2E) Testing with Cypress
Located in `cypress/e2e/`, the Cypress suite runs automated browser tests simulating real user journeys against mocked backend data (`fixtures/`):
- `1-register.cy.ts` & `2-login.cy.ts`
- `3-student-list.cy.ts`
- `4-student-create.cy.ts`
- `5-student-detail.cy.ts`
- `6-student-edit.cy.ts`

### 2. Unit & Integration Testing
Every single component and service is paired with its test files:
- **Unit Tests (`*.spec.ts`):** Isolated component logic and service mocking.
- **Integration Tests (`*.integration.spec.ts`):** Ensuring component interactions and DOM updates work as expected.
- **Code Coverage:** Managed by Istanbul (`webpack.istanbul.js`) to guarantee high test coverage.

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+)
- Angular CLI (v19+)

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/romainchavalle/student-portal-frontend.git
   cd student-portal-frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the Development Server:**
   ```bash
   ng serve
   ```
   Navigate to `http://localhost:4200/`.

### Running Tests

- **Run Unit/Integration tests:**
  ```bash
  npm run test
  ```
- **Run E2E Cypress tests:**
  ```bash
  npx cypress open
  ```

---
*Developed by Romain Chavalle.*
