# Doctor Tracker --- Master Project Context & Development Playbook

> **Purpose:** This is the single shared source of truth for GPT,
> Claude, and the developer working on the Doctor Tracker interview
> assignment.
>
> **Working principle:** The developer must understand every file,
> function, dependency, API contract, data model, query, deployment
> setting, and architectural decision. Do not generate or merge code
> that the developer cannot explain.

------------------------------------------------------------------------

## 1. Project identity

  -----------------------------------------------------------------------
  Item                                Value
  ----------------------------------- -----------------------------------
  Project name                        Doctor Tracker

  Project type                        Interview assignment /
                                      administrative web application

  Primary users                       Authenticated administrators

  Frontend                            Next.js --- separate application

  Backend                             Node.js + Express --- separate
                                      standalone application

  Database                            MongoDB

  API style                           REST

  Deployment target                   AWS

  Source control                      Two separate GitHub repositories:
                                      frontend and backend

  API documentation                   Swagger / OpenAPI

  Current phase                       Planning and project understanding

  MongoDB connection                  To be supplied by the developer
                                      later; never commit credentials
  -----------------------------------------------------------------------

### 1.1 Elevator pitch

Doctor Tracker is a secure administrative web application that enables
authenticated administrators to manage doctors and their patients from
one place. It provides searchable, filterable, paginated records,
doctor--patient relationships, and a dashboard with meaningful
operational statistics and visualizations. The system is designed with a
responsive, polished user experience, maintainable frontend and backend
architecture, validated REST APIs, and efficient MongoDB queries.

## 2. Source specification and interpretation

The original source is the seven-page document
**Fullstack_Task_Frontend_Focused_Updated_1 (1) (1).pdf**.

### 2.1 Requirements extracted from the assignment

#### Authentication

-   Only authenticated users can access the portal.
-   Implement secure login.
-   Protect routes using authentication and authorization mechanisms.

#### Doctor management

An administrator must be able to: - Create a doctor with: - Name -
Specialization - Hospital - Phone - Email - View all doctors. - Search
doctors. - Filter doctors, including date-wise and other relevant
filters. - Paginate doctor records. - View the patients corresponding to
a doctor. - Add a patient under a specific doctor. - Delete a patient
from a doctor's patient list.

#### Patient management

A dedicated patient page must support: - Listing all patients. - Editing
patient information. - Deleting patients. - Pagination. - Search. -
Filtering, including date-wise and patient-condition filters.

> **Specification gap:** The supplied document does not define the
> patient's fields, patient-condition values, or exact validation rules.
> Do not silently invent business rules. Propose a minimal model and
> confirm/record assumptions before implementation.

#### Dashboard and data visualization

The admin dashboard should show: - Total doctors. - Total patients. -
Patients per doctor. - Date-based statistics. - Charts/graphs using a
suitable analytics library.

The implementation should emphasize: - Clean data aggregation. -
Optimized query performance. - Meaningful visual insights.

#### UI/UX

The application must have: - Modern, visually appealing UI. - Clean
layout. - Appropriate spacing and visual hierarchy. - Responsive desktop
and mobile layouts. - Smooth navigation. - Good UX practices. - Clear
navigation between Dashboard, Doctors, and Patients.

#### Performance and engineering practices

-   Optimize search, filtering, and pagination queries.
-   Add appropriate MongoDB indexes.
-   Use efficient query patterns.
-   Avoid unnecessary frontend re-renders.
-   Maintain clean folder structures and reusable components.
-   Validate API input.
-   Handle errors consistently.
-   Use appropriate state management and data-fetching strategies.

#### Evaluation criteria

The assignment evaluates: - Code structure and cleanliness. - Query
optimization. - UI/UX quality. - Data visualization. - Performance. -
Authentication. - Next.js and MongoDB best practices. - Scalability
considerations.

#### README requirements

The final README must include: - One-paragraph elevator pitch. -
Step-by-step local setup guide. - `.env.example`. - High-level system
architecture and data flow. - Deep dive into two technical decisions. -
High-quality desktop and mobile screenshots.

The assignment asks for the deployed project link and GitHub repository
links, with credentials if required. Prefer providing a reviewer/demo
account through a secure, documented process rather than sharing
personal or production credentials.

### 2.2 Architecture decision for this project

The PDF page 5 contains mixed wording: it mentions a full-stack Next.js
architecture in one part, but explicitly lists a separate Next.js client
application and a separate standalone Node.js/Express server in another.

**Project decision:** use two independently deployable applications: 1.
Next.js frontend repository. 2. Express backend repository.

This decision follows the explicit separate-application stack and the
developer's requirement for two GitHub repositories. Do not introduce
Next.js API routes as a second backend unless a documented requirement
changes this decision.

### 2.3 Requirement traceability

  --------------------------------------------------------------------------------
  Requirement                      Planned module          Evidence of completion
  -------------------------------- ----------------------- -----------------------
  Secure login                     Authentication          Login tests,
                                                           protected-route tests

  Doctor                           Doctors                 UI workflow and API
  create/list/search/filter/page                           tests

  Doctor's patients                Doctor detail           Relationship and
                                                           workflow tests

  Add/delete patient under doctor  Doctor detail /         API and UI tests
                                   Patients                

  Patient list/edit/delete         Patients                CRUD and validation
                                                           tests

  Patient search/filter/page       Patients                Query and UI tests

  Dashboard metrics                Dashboard               Aggregation tests and
                                                           UI

  Charts                           Dashboard               Correctly mapped API
                                                           data

  Responsive interface             Frontend                Desktop and mobile
                                                           screenshots

  MongoDB optimization             Backend                 Index review and query
                                                           analysis

  API documentation                Backend                 Swagger/OpenAPI
                                                           endpoints

  Deployment                       Both repositories       Public/private
                                                           deployment URLs and
                                                           smoke tests

  Technical documentation          Both repositories       README and decision
                                                           records
  --------------------------------------------------------------------------------

------------------------------------------------------------------------

## 3. Technology constraints and selection policy

The assignment has already prescribed the core stack. Do not spend time
replacing it with a different stack.

### 3.1 Fixed technologies

  Layer                 Required technology
  --------------------- --------------------------------------------
  Frontend framework    Next.js
  Backend runtime       Node.js
  Backend framework     Express
  Database              MongoDB
  API communication     REST
  Hosting target        AWS
  Repository strategy   Separate frontend and backend repositories

### 3.2 Authentication decision

**Accepted direction:** JWT access token + rotating opaque refresh token.

- Access token: signed JWT with a short configurable lifetime.
- Refresh token: cryptographically random opaque token with a longer configurable lifetime.
- Persist only a secure hash of the refresh token in MongoDB; never store the raw refresh token.
- Deliver the refresh token using a Secure, HttpOnly cookie in deployed environments.
- Keep access tokens in frontend memory rather than localStorage.
- Rotate refresh tokens on every successful refresh.
- Revoke the previous token atomically when issuing its replacement.
- Detect reuse of a previously rotated/revoked token and revoke the associated token family/session according to the documented policy.
- Support logout and logout-all-devices.
- Protect cookie-authenticated refresh/logout endpoints against CSRF.
- Coordinate concurrent refresh requests in the frontend so one expired access token does not trigger many simultaneous refresh operations.

Initial discussion defaults: access token 5–15 minutes; refresh token 7 days. These are configurable starting values, not hard-coded guarantees. Final values and cookie policy must be documented.

**Important distinction:** The refresh token does not need to be a JWT. An opaque random token is easier to revoke and rotate because the server validates it against stored session/token state. The access token remains a JWT as requested.

### 3.3 Supporting tools

These are proposed supporting tools, not additional requirements
explicitly mandated by the assignment. Confirm compatibility and explain
the reason before adding them.

  -----------------------------------------------------------------------
  Concern                 Candidate               Reason
  ----------------------- ----------------------- -----------------------
  Language                TypeScript              Static typing and
                                                  maintainability

  API documentation       Swagger UI + OpenAPI    Reviewable API contract

  Request validation      Zod or Joi              Consistent request
                                                  validation

  MongoDB integration     Mongoose or official    Schema/model or
                          MongoDB driver          direct-driver access

  Frontend data fetching  TanStack Query          Server-state caching
                                                  and request lifecycle

  Forms                   React Hook Form + Zod   Form state and
                                                  validation

  Charts                  Recharts or another     Dashboard
                          compatible library      visualizations

  UI styling              Tailwind CSS with a     Responsive visual
                          consistent component    implementation
                          system                  

  Testing                 Vitest/Jest, Supertest, Unit, integration, and
                          and a browser E2E tool  workflow coverage

  Code quality            ESLint, Prettier,       Consistent code quality
                          TypeScript checks       

  API exploration         Swagger UI / Postman    Manual API verification

  Version control         Git + GitHub            Separate repositories
                                                  and reviewable history
  -----------------------------------------------------------------------

**Selection rule:** Before installing a package, document its purpose,
why native framework capabilities are insufficient, and whether it adds
meaningful maintenance cost. Avoid duplicate libraries solving the same
problem.

### 3.3 Decisions that remain open

Do not pretend these have already been selected: - Exact Next.js version
and router mode. - TypeScript configuration. - MongoDB access library
(Mongoose vs native driver). - Authentication mechanism (cookie-based
session or token-based approach). - Password hashing library and
session/token lifetime. - Patient fields and condition taxonomy. - Soft
delete vs permanent delete. - Whether multiple admin roles are
required. - Chart library. - AWS deployment topology and domain/HTTPS
arrangement. - Logging, monitoring, backups, and alerting approach.

Resolve these in the relevant planning tasks, record the decision, and
update this document.

------------------------------------------------------------------------

## 4. Product scope

### 4.1 In scope

1.  Admin authentication.
2.  Main application shell and navigation.
3.  Dashboard metrics and charts.
4.  Doctor CRUD and listing workflows.
5.  Doctor search, filtering, and pagination.
6.  Doctor detail with associated patients.
7.  Patient creation under a doctor.
8.  Patient listing and management.
9.  Patient edit and delete.
10. Patient search, filtering, and pagination.
11. Responsive UI.
12. API validation and consistent errors.
13. MongoDB indexes and efficient queries.
14. Swagger/OpenAPI documentation.
15. Automated tests.
16. Deployment to AWS.
17. Separate GitHub repositories.
18. Complete technical documentation and screenshots.

### 4.2 Not assumed to be in scope

Unless the company clarifies otherwise, do not add: - Doctor
self-service accounts. - Patient login or patient portal. - Appointment
scheduling. - Prescriptions. - Billing or payments. - Medical
record/document storage. - Email/SMS notifications. - Multiple
organizations or tenant isolation. - Complex role/permission
management. - Real-time chat or WebSockets. - Mobile native
applications.

These features could consume time and create unnecessary complexity
without improving assignment coverage.

------------------------------------------------------------------------

## 5. Proposed domain model

The model below is a starting proposal, not a claim that the source
specification defines every field. Confirm missing patient details
before implementing them.

### 5.1 Admin

Potential fields: - `_id` - `name` - `email` (unique, normalized) -
`passwordHash` - `role` (only if roles are actually needed) -
`createdAt` - `updatedAt`

Security: - Never store plaintext passwords. - Never return password
hashes in API responses. - Normalize email consistently. - Apply rate
limiting to login. - Use secure cookie settings if cookie-based
authentication is chosen. - Do not put secrets in source control.

### 5.2 Doctor

Fields directly required by the assignment: - `_id` - `name` -
`specialization` - `hospital` - `phone` - `email`

Recommended operational fields: - `createdAt` - `updatedAt`

Potential decisions: - Whether doctor email must be unique. - Whether
phone numbers are unique. - Whether doctors can be deleted when patients
are associated. - Whether records should be archived instead of
permanently deleted.

### 5.3 Patient

The assignment does not enumerate patient fields. A minimal proposal for
discussion: - `_id` - `doctorId` --- reference to the responsible
doctor - `name` - `condition` --- only after the allowed values/meaning
are agreed - `phone` --- if required - `createdAt` - `updatedAt`

Avoid collecting unnecessary personal or medical information. Use
synthetic demo records for the assignment. Decide whether a patient can
have one doctor or multiple doctors before choosing the relationship
representation.

### 5.4 Relationship and deletion policy

Initial proposal: each patient references one doctor through `doctorId`,
because the assignment repeatedly describes patients under a specific
doctor. Validate this assumption.

Before implementing deletion, decide: - What happens to a doctor's
patients if the doctor is deleted? - Is patient deletion permanent or
soft delete? - Should deleted records be excluded from counts and
charts? - Are audit fields required?

Never leave orphaned references silently. Enforce the chosen policy in
service logic and tests.

------------------------------------------------------------------------

## 6. API design principles

Use versioned REST endpoints, consistent naming, status codes,
pagination, filtering, validation, and response shapes.

The following is a proposed initial contract. Finalize request/response
fields after the domain model is agreed.

### 6.1 Authentication

  Method   Endpoint                Purpose
  -------- ----------------------- ---------------------------------
  POST     `/api/v1/auth/login`    Authenticate admin
  POST     `/api/v1/auth/logout`   End session
  GET      `/api/v1/auth/me`       Get current authenticated admin

### 6.2 Doctors

  --------------------------------------------------------------------------------------
  Method                  Endpoint                               Purpose
  ----------------------- -------------------------------------- -----------------------
  GET                     `/api/v1/doctors`                      List doctors with query
                                                                 parameters

  POST                    `/api/v1/doctors`                      Create doctor

  GET                     `/api/v1/doctors/:doctorId`            Get doctor details

  PATCH                   `/api/v1/doctors/:doctorId`            Update doctor

  DELETE                  `/api/v1/doctors/:doctorId`            Delete/archive doctor
                                                                 according to policy

  GET                     `/api/v1/doctors/:doctorId/patients`   List a doctor's
                                                                 patients

  POST                    `/api/v1/doctors/:doctorId/patients`   Create patient under a
                                                                 doctor
  --------------------------------------------------------------------------------------

### 6.3 Patients

  Method   Endpoint                        Purpose
  -------- ------------------------------- ------------------------
  GET      `/api/v1/patients`              List patients
  GET      `/api/v1/patients/:patientId`   Get patient details
  PATCH    `/api/v1/patients/:patientId`   Update patient
  DELETE   `/api/v1/patients/:patientId`   Delete/archive patient

### 6.4 Dashboard

  -----------------------------------------------------------------------------------------
  Method                  Endpoint                                  Purpose
  ----------------------- ----------------------------------------- -----------------------
  GET                     `/api/v1/dashboard/summary`               Total doctors and
                                                                    patients

  GET                     `/api/v1/dashboard/patients-per-doctor`   Patient counts grouped
                                                                    by doctor

  GET                     `/api/v1/dashboard/trends`                Date-based statistics
  -----------------------------------------------------------------------------------------

Avoid one endpoint per individual dashboard card if a small number of
well-designed aggregation endpoints can provide the required data
efficiently.

### 6.5 List query conventions

Example:
`GET /api/v1/doctors?page=1&limit=10&search=cardio&sortBy=createdAt&sortOrder=desc`

Potential filters: - `page` - `limit` - `search` - `sortBy` -
`sortOrder` - `startDate` - `endDate` - `specialization` - `hospital`

Patient filters may include: - `doctorId` - `condition` - `startDate` -
`endDate` - `search` - `page` - `limit`

Rules: - Validate and cap `limit`. - Whitelist sortable fields; never
pass arbitrary client sort keys directly into MongoDB. - Validate
ObjectIds. - Define whether date filters apply to `createdAt` or another
field. - Use consistent timezone handling and document it. - Return
pagination metadata. - Avoid loading every record into memory just to
paginate in the browser.

### 6.6 Standard response shape

Proposed success response:

``` json
{
  "success": true,
  "message": "Doctors retrieved successfully",
  "data": [],
  "meta": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

Proposed error response:

``` json
{
  "success": false,
  "message": "Validation failed",
  "error": {
    "code": "VALIDATION_ERROR",
    "details": []
  }
}
```

Keep response contracts stable and document them in OpenAPI. Do not
expose stack traces or internal database errors to clients.

------------------------------------------------------------------------

## 7. Frontend experience and visual direction

The assignment explicitly emphasizes visual quality. Treat the interface
as a polished administrative product, not a default CRUD template.

### 7.1 Visual direction

Target: - Modern healthcare-administration SaaS aesthetic. - Clear
typography and strong hierarchy. - Calm, professional color system. -
Restrained accent colors. - Consistent spacing and alignment. -
Thoughtful cards, tables, filters, forms, and empty states. - Responsive
desktop and mobile layouts. - Accessible contrast, labels, focus states,
and keyboard interaction.

Do not copy a random dashboard template without adapting it to the
product's information architecture.

### 7.2 Main navigation

Primary sections: 1. Dashboard 2. Doctors 3. Patients

Also provide: - Application identity/logo area. - Current admin
identity. - Logout. - Clear active navigation state. - Mobile navigation
appropriate to the chosen layout.

### 7.3 Required screens

  -----------------------------------------------------------------------
  Screen                              Key UI elements
  ----------------------------------- -----------------------------------
  Login                               Brand, email/password form,
                                      validation, loading and error
                                      states

  Dashboard                           Summary cards, patients-per-doctor
                                      chart, date trend, useful recent
                                      activity if justified

  Doctors                             Search, filters, date range,
                                      table/list, pagination, create
                                      action

  Create doctor                       Validated form for required doctor
                                      fields

  Doctor details                      Doctor profile and associated
                                      patient list

  Add patient                         Patient form associated with the
                                      selected doctor

  Patients                            Search, condition/date filters,
                                      table/list, pagination

  Edit patient                        Pre-filled validated form

  Confirm delete                      Clear entity identity and
                                      consequences
  -----------------------------------------------------------------------

### 7.4 Every data screen must include states

-   Initial loading.
-   Background refetch where relevant.
-   Empty dataset.
-   No search/filter matches.
-   Validation errors.
-   API/server errors.
-   Successful create/update/delete feedback.
-   Disabled/loading submit actions.
-   Pagination boundary behavior.

Avoid layout shifts and avoid showing misleading zero values while
dashboard requests are still loading.

### 7.5 Responsive acceptance

At minimum, inspect: - Wide desktop. - Typical laptop. - Tablet. -
Narrow mobile.

Tables may use a responsive alternative such as horizontal scrolling or
stacked record cards, but important actions must remain discoverable.

------------------------------------------------------------------------

## 8. Backend architecture principles

Use a modular Express application with clear separation of
responsibilities.

Potential request flow:

`HTTP request → route → authentication/authorization middleware → validation middleware → controller → service → repository/model → MongoDB`

Responsibilities: - **Routes:** declare endpoints and middleware. -
**Middleware:** authentication, validation integration, request context,
error handling. - **Controllers:** translate HTTP input/output; avoid
business logic. - **Services:** enforce business rules and coordinate
operations. - **Repositories/models:** database access and
persistence. - **Validators:** request schemas. - **Utilities:** shared,
genuinely reusable helpers. - **Config:** validated environment
configuration. - **Errors:** typed application errors and centralized
mapping.

Do not create unnecessary abstraction layers. The architecture should be
understandable and proportionate to this assignment.

### 8.1 Error handling

-   Use one centralized error-handling middleware.
-   Distinguish validation, authentication, authorization, not-found,
    conflict, rate-limit, and unexpected server errors.
-   Log unexpected errors with a request/correlation ID.
-   Do not leak secrets, stack traces, or raw MongoDB errors to the
    browser.
-   Ensure asynchronous route errors reach the central handler.

### 8.2 Security baseline

-   Hash passwords with a well-reviewed password-hashing algorithm.
-   Use secure, HttpOnly, appropriately configured cookies if cookie
    sessions are selected.
-   Configure CORS for the actual frontend origin(s), not `*` with
    credentials.
-   Apply login rate limiting.
-   Validate all incoming data.
-   Sanitize/allowlist query and sort fields.
-   Set appropriate security headers.
-   Set request body size limits.
-   Keep secrets in environment variables or AWS secret management.
-   Use least-privilege database credentials.
-   Avoid logging passwords, tokens, connection strings, or sensitive
    patient data.
-   Use HTTPS in deployed environments.

------------------------------------------------------------------------

## 9. MongoDB performance plan

The assignment explicitly evaluates query optimization and indexing.
Performance work must be based on actual query patterns, not indexes
added randomly.

### 9.1 Likely query patterns

-   Find doctor by ID.
-   List doctors sorted by creation date.
-   Search doctors by supported fields.
-   Filter doctors by specialization, hospital, and date range.
-   List patients for one doctor.
-   List all patients with doctor and condition filters.
-   Count doctors and patients.
-   Group patients by doctor.
-   Group records by date for dashboard trends.

### 9.2 Index candidates

These are candidates only. Confirm them against the final schema and
query patterns.

  ----------------------------------------------------------------------------------------
  Collection              Candidate index                          Why
  ----------------------- ---------------------------------------- -----------------------
  admins                  `{ email: 1 }` unique                    Login lookup

  doctors                 `{ createdAt: -1 }`                      Default recent-first
                                                                   list

  doctors                 `{ specialization: 1, createdAt: -1 }`   Specialization filter
                                                                   and sort

  patients                `{ doctorId: 1, createdAt: -1 }`         Doctor's patient list

  patients                `{ condition: 1, createdAt: -1 }`        Condition/date
                                                                   filtering

  patients                `{ createdAt: -1 }`                      Recent-first patient
                                                                   list
  ----------------------------------------------------------------------------------------

Do not create every candidate automatically. Check selectivity, write
overhead, index size, and explain plans. Text search strategy depends on
the chosen search semantics and MongoDB deployment capabilities.

### 9.3 Query practices

-   Apply filtering, sorting, and pagination in MongoDB.
-   Project only fields needed by the response.
-   Use bounded page sizes.
-   Avoid unbounded result sets.
-   Avoid N+1 database query patterns.
-   Use aggregation pipelines for dashboard grouping when appropriate.
-   Consider whether `$lookup` is necessary; do not populate large
    collections unnecessarily.
-   Use `explain("executionStats")` for important queries.
-   Compare `totalDocsExamined`, `totalKeysExamined`, and returned
    document counts.
-   Avoid expensive exact counts on every interaction if the product
    does not require them; document any alternative.
-   Measure before optimizing.

------------------------------------------------------------------------

## 10. Testing strategy

Testing is part of implementation, not a final optional activity.

### 10.1 Backend tests

-   Unit tests for service/business rules.
-   Validation tests for valid and invalid payloads.
-   Integration tests for each API module.
-   Authentication and authorization tests.
-   MongoDB repository/query tests using a safe test database or
    isolated test setup.
-   Aggregation correctness tests.
-   Pagination, sorting, and filter boundary tests.
-   Error response tests.

### 10.2 Frontend tests

-   Component behavior tests for forms and reusable UI.
-   Validation and error-state tests.
-   Query/filter/pagination behavior tests.
-   Authentication guard behavior.
-   Dashboard data rendering tests.
-   Responsive and accessibility checks where practical.

### 10.3 End-to-end workflows

At minimum: 1. Admin logs in. 2. Unauthenticated user is
redirected/blocked. 3. Admin creates a doctor. 4. Doctor appears in the
list. 5. Admin searches and filters doctors. 6. Admin opens a doctor. 7.
Admin creates a patient for that doctor. 8. Patient appears under the
doctor and in the patient page. 9. Admin edits the patient. 10. Admin
filters and paginates patients. 11. Admin deletes a patient according to
the selected deletion policy. 12. Dashboard metrics reflect the
resulting data. 13. Logout invalidates the authenticated session.

### 10.4 Quality gates

Before marking a task complete, run the relevant: - Formatting/lint
checks. - Type checks. - Unit/integration tests. - Build. - Manual
workflow verification.

Never claim tests passed unless they were actually run and the result
was observed.

------------------------------------------------------------------------

## 11. Swagger / OpenAPI plan

Swagger is part of the expected professional API experience.

Backend must provide: - OpenAPI specification. - Swagger UI at a
documented route, for example `/api-docs`. - API title, version,
description, and server URLs. - Request schemas. - Response schemas. -
Authentication scheme. - Query parameter descriptions. - Error response
definitions. - Example payloads where useful.

Documentation must match the actual API behavior. Update the
specification whenever an endpoint or response contract changes. Do not
leave placeholder endpoints documented as implemented.

------------------------------------------------------------------------

## 12. Repository strategy

Create two independent repositories under the developer's GitHub
account.

### 12.1 Frontend repository

Suggested name: `doctor-tracker-frontend`

Responsibilities: - Next.js application. - Screens and layouts. -
Reusable UI components. - Client-side form validation. - API client. -
Server-state/data fetching. - Route protection UX. - Frontend tests. -
Frontend `.env.example`. - Frontend README.

### 12.2 Backend repository

Suggested name: `doctor-tracker-backend`

Responsibilities: - Express server. - REST endpoints. -
Authentication. - Business logic. - Validation. - MongoDB
models/repositories. - Aggregation and query optimization. -
Swagger/OpenAPI. - Backend tests. - Backend `.env.example`. - Backend
README.

### 12.3 Cross-repository contract

Keep the API contract consistent: - Backend owns the API contract. -
Frontend consumes the documented contract. - API changes must be
reflected in frontend types/client and Swagger. - Use a shared package
only if it materially helps and does not complicate the two-repository
submission. - Do not duplicate business logic in the frontend.

### 12.4 Git practices

-   Use meaningful, focused commits.
-   Avoid committing `.env`, secrets, build output, dependency folders,
    or database dumps.
-   Add `.gitignore` from the beginning.
-   Use branches for meaningful features if time permits.
-   Keep README setup steps accurate.
-   Never push a real MongoDB URI or AWS credential to GitHub.

------------------------------------------------------------------------

## 13. AWS deployment plan

Deployment target is AWS, but the exact AWS services and topology are
not yet selected.

Potential simple deployment topology: - Next.js frontend hosted on an
appropriate AWS compute/hosting service. - Express API hosted
separately. - MongoDB hosted by the chosen MongoDB provider or a
deliberately managed MongoDB deployment. - HTTPS and domain routing. -
Environment-specific secrets. - Logs, health checks, and backups.

Do not assume MongoDB must run on the same EC2 instance. Choose based on
operational complexity, cost, availability, backup requirements, and the
interview's expected scope.

### 13.1 Deployment checklist

-   [ ] Confirm AWS account/region and budget.
-   [ ] Select frontend hosting.
-   [ ] Select backend hosting.
-   [ ] Confirm MongoDB hosting/network access.
-   [ ] Configure production environment variables securely.
-   [ ] Configure CORS for deployed frontend origin.
-   [ ] Configure HTTPS and domain/DNS if available.
-   [ ] Configure health endpoint.
-   [ ] Configure process restart and deployment strategy.
-   [ ] Configure logs and basic monitoring.
-   [ ] Configure database backup/restore plan.
-   [ ] Deploy backend and verify health.
-   [ ] Deploy frontend and verify API connectivity.
-   [ ] Run production smoke tests.
-   [ ] Confirm Swagger URL is accessible as intended.
-   [ ] Prepare demo/reviewer account without exposing personal
    credentials.

------------------------------------------------------------------------

## 14. Phase-by-phase delivery plan

Tasks are intentionally small. Complete them in order unless a
dependency requires otherwise. Each task should have a visible outcome
and acceptance criteria.

### Phase 0 --- Understand, clarify, and plan

-   [ ] P0.1 Read the complete assignment specification.
-   [ ] P0.2 Record all explicit requirements in this document.
-   [ ] P0.3 Identify contradictions and missing requirements.
-   [ ] P0.4 Confirm separate Next.js and Express applications.
-   [ ] P0.5 Clarify patient fields and condition values.
-   [ ] P0.6 Decide one-doctor vs multiple-doctor patient relationship.
-   [ ] P0.7 Decide deletion behavior for doctors and patients.
-   [ ] P0.8 Decide authentication/session approach.
-   [ ] P0.9 Record supporting technology decisions and reasons.
-   [ ] P0.10 Define initial screen inventory and visual direction.

**Exit criteria:** Scope, assumptions, architecture, and unresolved
questions are documented. No production code has been generated without
a plan.

### Phase 1 --- Repository and development foundation

-   [ ] P1.1 Create frontend repository.
-   [ ] P1.2 Create backend repository.
-   [ ] P1.3 Initialize Next.js application with the agreed
    language/configuration.
-   [ ] P1.4 Initialize Express application.
-   [ ] P1.5 Add `.gitignore` to both repositories.
-   [ ] P1.6 Add `.env.example` to both repositories.
-   [ ] P1.7 Add formatting, linting, and type-check scripts.
-   [ ] P1.8 Add basic test infrastructure.
-   [ ] P1.9 Add backend health endpoint.
-   [ ] P1.10 Add initial README files.
-   [ ] P1.11 Verify both applications run locally.
-   [ ] P1.12 Make initial focused commits.

**Exit criteria:** Both repositories run locally, configuration is
documented, and no secrets are committed.

### Phase 2 --- Backend foundation and database

-   [ ] P2.1 Define backend folder/module structure.
-   [ ] P2.2 Implement validated environment configuration.
-   [ ] P2.3 Implement MongoDB connection lifecycle.
-   [ ] P2.4 Add startup failure handling for database connection
    errors.
-   [ ] P2.5 Define Admin model/schema.
-   [ ] P2.6 Define Doctor model/schema.
-   [ ] P2.7 Finalize and define Patient model/schema.
-   [ ] P2.8 Define indexes based on confirmed query patterns.
-   [ ] P2.9 Implement centralized application error types.
-   [ ] P2.10 Implement centralized error middleware.
-   [ ] P2.11 Implement request validation approach.
-   [ ] P2.12 Add request logging without sensitive data.
-   [ ] P2.13 Add API version prefix.
-   [ ] P2.14 Add initial Swagger/OpenAPI setup.
-   [ ] P2.15 Test database connection and model behavior.

**Exit criteria:** Server starts safely, database lifecycle works,
models are agreed, errors are consistent, and API documentation is
available.

### Phase 3 --- Authentication

-   [ ] P3.1 Finalize authentication mechanism.
-   [ ] P3.2 Implement secure password hashing.
-   [ ] P3.3 Create a safe admin bootstrap/seed process.
-   [ ] P3.4 Implement login endpoint.
-   [ ] P3.5 Implement current-admin endpoint.
-   [ ] P3.6 Implement logout/session invalidation.
-   [ ] P3.7 Implement authentication middleware.
-   [ ] P3.8 Add login rate limiting.
-   [ ] P3.9 Configure secure cookie/token handling as selected.
-   [ ] P3.10 Test invalid credentials and expired/invalid sessions.
-   [ ] P3.11 Document the authentication flow in Swagger and
    architecture notes.

**Exit criteria:** Protected APIs reject unauthenticated requests and
authentication behavior is tested.

### Phase 4 --- Doctor management API

-   [ ] P4.1 Implement create-doctor validation.
-   [ ] P4.2 Implement create-doctor service and endpoint.
-   [ ] P4.3 Implement doctor detail endpoint.
-   [ ] P4.4 Implement doctor list endpoint.
-   [ ] P4.5 Implement server-side pagination.
-   [ ] P4.6 Implement safe search behavior.
-   [ ] P4.7 Implement agreed filters.
-   [ ] P4.8 Implement sorting allowlist.
-   [ ] P4.9 Implement update endpoint if doctor editing is
    included/approved.
-   [ ] P4.10 Implement doctor deletion/archive policy.
-   [ ] P4.11 Add indexes supported by measured query needs.
-   [ ] P4.12 Add unit and integration tests.
-   [ ] P4.13 Document all endpoints in Swagger.

**Exit criteria:** Doctor workflows work through REST APIs with
validation, predictable errors, pagination, filters, and tests.

### Phase 5 --- Patient management API

-   [ ] P5.1 Finalize patient field and condition definitions.
-   [ ] P5.2 Implement patient creation under a doctor.
-   [ ] P5.3 Validate referenced doctor exists and is eligible.
-   [ ] P5.4 Implement patient detail endpoint.
-   [ ] P5.5 Implement patient list endpoint.
-   [ ] P5.6 Implement server-side pagination.
-   [ ] P5.7 Implement patient search.
-   [ ] P5.8 Implement condition/date/doctor filters as agreed.
-   [ ] P5.9 Implement patient update endpoint.
-   [ ] P5.10 Implement patient deletion/archive policy.
-   [ ] P5.11 Implement doctor's patient list endpoint.
-   [ ] P5.12 Add query indexes based on actual access patterns.
-   [ ] P5.13 Add unit and integration tests.
-   [ ] P5.14 Document endpoints in Swagger.

**Exit criteria:** Patient CRUD and doctor relationship behavior are
complete and tested.

### Phase 6 --- Dashboard and analytics API

-   [ ] P6.1 Define exact metric definitions.
-   [ ] P6.2 Implement total doctor count.
-   [ ] P6.3 Implement total patient count.
-   [ ] P6.4 Implement patients-per-doctor aggregation.
-   [ ] P6.5 Implement date-based statistics.
-   [ ] P6.6 Define date range and timezone semantics.
-   [ ] P6.7 Avoid unnecessary repeated database queries.
-   [ ] P6.8 Test aggregation correctness with known fixtures.
-   [ ] P6.9 Inspect execution plans and optimize where justified.
-   [ ] P6.10 Document dashboard endpoints.

**Exit criteria:** Dashboard endpoints return correct, bounded,
documented metrics with tested aggregation behavior.

### Phase 7 --- Frontend foundation and visual system

-   [ ] P7.1 Define visual references and design direction.
-   [ ] P7.2 Define color, typography, spacing, radius, and shadow
    tokens.
-   [ ] P7.3 Set up global styles and responsive breakpoints.
-   [ ] P7.4 Build application shell.
-   [ ] P7.5 Build desktop navigation.
-   [ ] P7.6 Build mobile navigation.
-   [ ] P7.7 Build reusable buttons, inputs, badges, dialogs, and cards.
-   [ ] P7.8 Build table/list primitives.
-   [ ] P7.9 Build loading, empty, error, and confirmation states.
-   [ ] P7.10 Add accessible focus and form-label behavior.
-   [ ] P7.11 Verify the shell at desktop and mobile widths.

**Exit criteria:** A consistent, responsive design system and
application shell are in place.

### Phase 8 --- Frontend authentication

-   [ ] P8.1 Build login page.
-   [ ] P8.2 Implement frontend validation.
-   [ ] P8.3 Implement API client and shared error handling.
-   [ ] P8.4 Implement authentication state/session awareness.
-   [ ] P8.5 Implement protected navigation.
-   [ ] P8.6 Implement logout.
-   [ ] P8.7 Handle loading, invalid login, and expired session states.
-   [ ] P8.8 Test login/logout and direct protected URL access.

**Exit criteria:** The frontend authentication flow matches the backend
security model.

### Phase 9 --- Doctor management UI

-   [ ] P9.1 Build doctor listing screen.
-   [ ] P9.2 Connect server-side pagination.
-   [ ] P9.3 Add search with sensible request behavior.
-   [ ] P9.4 Add agreed filters and date range.
-   [ ] P9.5 Build create-doctor form.
-   [ ] P9.6 Build doctor detail screen.
-   [ ] P9.7 Display associated patients.
-   [ ] P9.8 Build add-patient workflow from doctor detail.
-   [ ] P9.9 Add delete confirmation and feedback.
-   [ ] P9.10 Handle all loading/empty/error states.
-   [ ] P9.11 Test desktop and mobile behavior.

**Exit criteria:** Doctor workflows are usable end-to-end through the
UI.

### Phase 10 --- Patient management UI

-   [ ] P10.1 Build patient listing screen.
-   [ ] P10.2 Connect server-side pagination.
-   [ ] P10.3 Add search.
-   [ ] P10.4 Add condition/date/doctor filters as agreed.
-   [ ] P10.5 Build edit-patient workflow.
-   [ ] P10.6 Build delete confirmation.
-   [ ] P10.7 Display doctor association clearly.
-   [ ] P10.8 Handle loading/empty/error states.
-   [ ] P10.9 Test desktop and mobile behavior.

**Exit criteria:** Patient workflows are complete and consistent with
the API contract.

### Phase 11 --- Dashboard UI and data visualization

-   [ ] P11.1 Build dashboard layout.
-   [ ] P11.2 Build total-doctors metric card.
-   [ ] P11.3 Build total-patients metric card.
-   [ ] P11.4 Build patients-per-doctor chart.
-   [ ] P11.5 Build date-based statistics chart.
-   [ ] P11.6 Add meaningful labels, legends, and tooltips.
-   [ ] P11.7 Add loading, empty, and error states.
-   [ ] P11.8 Verify chart values against API fixtures.
-   [ ] P11.9 Verify responsive chart behavior.

**Exit criteria:** Dashboard visuals are accurate, understandable, and
responsive.

### Phase 12 --- Integration, quality, and hardening

-   [ ] P12.1 Run all backend tests.
-   [ ] P12.2 Run all frontend tests.
-   [ ] P12.3 Run complete end-to-end workflows.
-   [ ] P12.4 Verify unauthorized API access is blocked.
-   [ ] P12.5 Verify invalid IDs and malformed input.
-   [ ] P12.6 Verify search/filter/pagination combinations.
-   [ ] P12.7 Verify doctor deletion relationship policy.
-   [ ] P12.8 Verify dashboard metrics after CRUD changes.
-   [ ] P12.9 Inspect slow MongoDB queries.
-   [ ] P12.10 Inspect frontend unnecessary requests/re-renders.
-   [ ] P12.11 Run production builds.
-   [ ] P12.12 Review security headers, CORS, rate limits, and secret
    handling.
-   [ ] P12.13 Fix accessibility and responsive issues.
-   [ ] P12.14 Capture known limitations and final decisions.

**Exit criteria:** Critical workflows pass, production builds succeed,
and known limitations are documented.

### Phase 13 --- AWS deployment

-   [ ] P13.1 Confirm AWS deployment design and budget.
-   [ ] P13.2 Prepare production environment configuration.
-   [ ] P13.3 Provision/select backend hosting.
-   [ ] P13.4 Provision/select frontend hosting.
-   [ ] P13.5 Configure MongoDB network access securely.
-   [ ] P13.6 Configure secrets securely.
-   [ ] P13.7 Configure domain and HTTPS if available.
-   [ ] P13.8 Deploy backend.
-   [ ] P13.9 Verify health and Swagger endpoints.
-   [ ] P13.10 Deploy frontend.
-   [ ] P13.11 Verify frontend/backend communication.
-   [ ] P13.12 Run production smoke tests.
-   [ ] P13.13 Verify logs and backup plan.
-   [ ] P13.14 Record deployment and rollback instructions.

**Exit criteria:** Both applications are deployed, secure configuration
is applied, and production smoke tests pass.

### Phase 14 --- Documentation and submission

-   [ ] P14.1 Complete frontend README.
-   [ ] P14.2 Complete backend README.
-   [ ] P14.3 Document local setup and `.env.example`.
-   [ ] P14.4 Document system architecture and data flow.
-   [ ] P14.5 Document two important technical decisions with
    trade-offs.
-   [ ] P14.6 Document API/Swagger URL.
-   [ ] P14.7 Add desktop screenshots.
-   [ ] P14.8 Add mobile screenshots.
-   [ ] P14.9 Add deployed application URL.
-   [ ] P14.10 Add GitHub repository URLs.
-   [ ] P14.11 Prepare safe demo credentials/access instructions.
-   [ ] P14.12 Perform final clean-clone setup verification.

**Exit criteria:** A reviewer can understand, run, inspect, and evaluate
the project using the submitted materials.

------------------------------------------------------------------------

## 15. Developer knowledge and AI collaboration protocol

This section is mandatory for GPT and Claude.

### 15.1 The developer-understanding rule

For every file introduced or changed, the AI must be able to explain: 1.
Why the file exists. 2. Which responsibility it owns. 3. How it is
connected to other files. 4. What each exported function/class does. 5.
What important inputs and outputs are. 6. What errors can occur. 7. What
tests cover it. 8. Why this implementation was chosen over a simpler
alternative.

The AI must explain these points to the developer in plain language
before considering the task fully complete.

### 15.2 Task-by-task execution protocol

For each task:

1.  **Read context:** Read this master file and relevant repository
    instructions.
2.  **Inspect before editing:** Inspect existing files, scripts,
    dependencies, and conventions.
3.  **Restate the task:** Explain the requirement, scope, and acceptance
    criteria.
4.  **Plan:** List files expected to be created/changed and why.
5.  **Teach the concept:** Explain unfamiliar concepts and architectural
    choices before or alongside implementation.
6.  **Implement narrowly:** Make only changes required by the task.
7.  **Explain the diff:** Summarize each changed file and important
    function.
8.  **Test:** Run relevant tests, lint, type checks, and build commands.
9.  **Report truthfully:** Show commands run and actual outcomes. Never
    claim unrun tests passed.
10. **Update documentation:** Update this file and repository docs if
    decisions, contracts, or task status changed.
11. **Knowledge check:** Ask the developer to explain the central
    concept or offer a short review before moving to a conceptually
    dependent task.

### 15.3 No blind code generation

Do not: - Generate an entire application in one prompt. - Create many
files without explaining their purpose. - Add packages without
justification. - Introduce patterns merely because they are
fashionable. - Refactor unrelated code during a feature task. - silently
change API contracts. - Hide important implementation details behind
abstractions. - claim a deployment, test, or command succeeded without
observing the result. - overwrite developer changes without
inspection. - put real secrets in code, docs, screenshots, or commits.

Prefer small, reviewable diffs. If a task requires a larger change,
divide it into sub-tasks.

### 15.4 File inventory

Maintain a file inventory as implementation grows:

  ---------------------------------------------------------------------------------
  File/path      Responsibility   Key                 Tests          Developer
                                  exports/functions                  understands?
  -------------- ---------------- ------------------- -------------- --------------
  To be                                                              No
  populated                                                          

  ---------------------------------------------------------------------------------

Update it whenever a meaningful file is added or its responsibility
changes. Do not list generated build artifacts or dependencies
individually.

### 15.5 Decision log

Maintain records in this format:

  ----------------------------------------------------------------------------------
  ID          Decision       Reason        Alternatives   Consequences   Status
                                           considered                    
  ----------- -------------- ------------- -------------- -------------- -----------
  ADR-001     Separate       Explicit      Full-stack     Two            Accepted
              frontend and   stack and     Next.js        deployments    
              backend        submission                   and API        
              repositories   requirement                  boundary       

  ADR-002     Patient        Assignment    Many-to-many   Must confirm   Superseded
              references     describes     relationship   one-doctor     by ADR-003
              doctor through patients                     assumption     
              `doctorId`     under a                                     
                             doctor                                      
  ----------------------------------------------------------------------------------

ADR-003 onwards are recorded in §22 (2026-11-29).

Add an entry for meaningful architecture, security, data, or tooling
decisions.

------------------------------------------------------------------------

## 16. AI handoff protocol --- GPT to Claude and back

This document must remain tool-agnostic. GPT and Claude should follow
the same project rules.

### 16.1 Starting a new AI session

Paste this instruction:

> Read the complete `PROJECT_CONTEXT.md` before making any changes.
> Treat it as the shared source of truth. First inspect the current
> repository and compare its actual state with the phase checklist. Do
> not assume a task is complete just because this document says so;
> verify the code and tests. Work on one small task at a time. Before
> editing, explain the requirement, acceptance criteria, planned files,
> and relevant concepts. After editing, explain every changed file and
> important function, run the relevant checks, report actual results,
> and update the task status and decision log. The developer must
> understand every file and decision. Do not introduce unapproved
> technologies, scope, or architecture.

### 16.2 Handoff summary template

At the end of every work session, update a section or create a dated
handoff note containing:

``` md
## Handoff — YYYY-MM-DD

### Current phase
Phase N — Name

### Completed tasks
- [x] Task IDs and concise outcomes

### Current task
- Task ID:
- Objective:
- Acceptance criteria:

### Repository state
- Frontend branch/commit:
- Backend branch/commit:
- Working tree status:

### Important implementation details
- Files created/changed:
- APIs/models affected:
- Dependencies added/removed:

### Verification
- Commands run:
- Test results:
- Build/lint/type-check results:

### Decisions made
- Decision IDs and reasons

### Open questions / blockers
- Explicit unresolved items

### Next exact task
- Task ID:
- First action to take:
```

### 16.3 Switching rules

-   The next AI must inspect the actual repository state before
    continuing.
-   The checklist is a coordination aid, not proof that code exists or
    works.
-   If documentation and code disagree, report the discrepancy and
    verify before changing either.
-   Do not repeat completed work without a reason.
-   Do not assume the previous AI's conclusions are correct without
    checking important implementation details.
-   Keep this document updated so the developer does not have to
    reconstruct context from chat history.

------------------------------------------------------------------------

## 17. Environment variable policy

Never place real values in this document or commit them to GitHub.

### 17.1 Backend `.env.example` candidates

``` env
NODE_ENV=development
PORT=5000
MONGODB_URI=
FRONTEND_ORIGIN=http://localhost:3000
AUTH_SECRET=
COOKIE_NAME=
```

The final variable names depend on the chosen authentication and
deployment design. Remove unused variables and document every retained
one.

### 17.2 Frontend `.env.example` candidates

``` env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api/v1
```

Only expose values prefixed for public use when they are safe for every
browser user to see. Never expose database URIs, private keys, or
authentication secrets through public frontend variables.

### 17.3 Connection-string handling

When the developer supplies a MongoDB connection string: - Treat it as a
secret. - Do not echo it in responses or documentation. - Put it only in
the local environment or approved secret manager. - Confirm database
name and network access without exposing credentials. - Do not run
destructive commands against an unknown or production database. - Prefer
a dedicated project database and least-privilege user. - Use synthetic
data for the assignment unless authorized otherwise.

------------------------------------------------------------------------

## 18. Definition of done

A task is done only when: - The requested behavior is implemented. -
Acceptance criteria are met. - Relevant tests/checks have been run. - No
unrelated changes are included. - The changed code is explained. -
Documentation and API contracts are updated where needed. - The
developer can explain the implementation.

The project is submission-ready only when: - All in-scope requirements
are implemented or explicitly documented as limitations. - Both
repositories build from a clean checkout. - `.env.example` files and
setup instructions work. - Swagger matches the deployed API. - Critical
end-to-end workflows pass. - Dashboard values are correct. - Desktop and
mobile UI evidence is captured. - AWS deployment is verified. - No
secrets are committed. - GitHub and deployment links are ready. - Two
technical decisions are explained with trade-offs.

------------------------------------------------------------------------

## 19. Current project status

**Status (2026-11-29): Phase 1 done, Phase 2 env/DB connection done. See §25 handoff. (Original: planning baseline created; no implementation tasks are marked
complete.)**

### Immediate next steps

1.  Confirm patient fields and the patient-condition definition from the
    company, if available.
2.  Confirm whether one patient belongs to exactly one doctor.
3.  Confirm whether doctor editing is expected; the source explicitly
    lists doctor creation but not doctor editing.
4.  Decide authentication mechanism and supporting libraries.
5.  Create the two repositories and initialize the applications.
6.  Start Phase 1, Task P1.1, and proceed one task at a time.

### Important unresolved questions

  -----------------------------------------------------------------------
  Question                            Why it matters
  ----------------------------------- -----------------------------------
  What fields does a patient have?    Determines schema, forms, filters,
                                      and validation

  What does patient condition mean?   Determines filter values and
                                      chart/business meaning

  Can a patient belong to multiple    Determines relationship model and
  doctors?                            API behavior

  Can doctors be edited?              Doctor CRUD wording is not fully
                                      explicit

  What happens when a doctor with     Prevents orphaned patient
  patients is deleted?                references

  Is there an admin account/seed      Needed to demonstrate secure login
  credential?                         

  Is MongoDB already provisioned?     Affects connection and deployment
                                      planning

  Is an AWS region/domain specified?  Affects deployment architecture
  -----------------------------------------------------------------------

------------------------------------------------------------------------

## 20. Final instruction to every AI assistant

You are assisting with a real interview submission and a learning
exercise. Optimize for a professional result, but never sacrifice the
developer's understanding for speed.

**One task. One clear explanation. A small diff. Verified tests. Updated
documentation. Then move forward.**


## 21. Accepted authentication decision — JWT + refresh-token rotation

The developer selected JWT authentication with a refresh-token feature.

### Accepted design
- JWT access token with short expiration.
- Cryptographically random opaque refresh token with longer expiration.
- Refresh token stored in a Secure, HttpOnly cookie.
- Only a hash of the refresh token is persisted in MongoDB.
- Refresh rotation on every successful refresh.
- Previous refresh token invalidated atomically.
- Reuse detection and token-family/session revocation.
- Logout and logout-all-devices.
- Access token held in frontend memory, not localStorage.
- CSRF protection for cookie-authenticated endpoints.
- Frontend single-flight refresh handling for concurrent failed requests.

### Required learning topics
The developer must understand JWT structure and signature verification, access vs refresh tokens, hashing refresh tokens at rest, rotation, revocation, token-family reuse detection, cookie flags, CORS credentials, CSRF, race conditions, and retry behavior.

### First implementation task
Before writing authentication code, inspect the actual frontend and backend repositories, explain the login/refresh/logout request lifecycle, finalize token claims and persistence model, and list the exact files and dependencies to be introduced. Do not implement until the repositories exist and their current state has been inspected.


## 22. Phase 0 decisions — 2026-11-29

Decisions marked **Accepted (developer)** came from the developer. Decisions marked **Proposed** are Claude defaults: they stand until the developer vetoes them, and they are cheap to change before the Phase 2 models are written.

### 22.1 Decision log (continued)

| ID | Decision | Reason | Alternatives | Consequences | Status |
|---|---|---|---|---|---|
| ADR-003 | A patient can have **many doctors**; a doctor has many patients | Developer requirement | One doctor per patient (`doctorId`) | Relationship is many-to-many; "delete patient from a doctor's list" means *unassign*, not delete the patient | Accepted (developer) |
| ADR-004 | Many-to-many is stored as `doctor_ids: ObjectId[]` on the patient document, with a multikey index | A patient has few doctors (small, bounded array). One query can filter + sort + paginate patients by doctor, condition, date and search together. "Patients per doctor" is one `$unwind` + `$group` | Join collection `doctor_patients` (keeps per-link audit history, but every doctor-filtered list needs a second query or `$lookup`) | Assign/unassign is `$addToSet`/`$pull` on the patient, recorded through the patient's `last_modified_*` fields; no per-link history | Accepted (developer, 2026-11-29) |
| ADR-005 | **Soft delete everywhere**: `is_deleted` flag, never a physical delete | Developer requirement | Hard delete | Every read filters `is_deleted: false`; indexes lead with `is_deleted` or are partial on `is_deleted: false`; counts and charts exclude deleted rows | Accepted (developer) |
| ADR-006 | **Mandatory audit columns on every collection**: `id`, `create_time`, `created_by`, `last_modified_time`, `last_modified_by`, `is_deleted` | Developer requirement | Mongoose `timestamps` (`createdAt`/`updatedAt`) | Implemented once as a shared Mongoose schema plugin. `id` is MongoDB `_id`, returned to clients as `id`. `created_by`/`last_modified_by` hold the admin id (null for seed/system rows) | Accepted (developer) |
| ADR-007 | Field and collection names are **snake_case** (`create_time`, `doctor_ids`, `auth_sessions`) | Matches the mandated audit column names; one naming style across database and API | camelCase fields + snake_case audit fields (mixed) | API JSON is snake_case too; frontend types mirror it | Accepted (developer, 2026-11-29) |
| ADR-008 | A doctor who still has active patients **cannot be deleted** (409 Conflict); unassign them first | With many-to-many, silently pulling the doctor from every patient changes data the admin did not see | Cascade unassign on doctor delete | Explicit, testable rule; the confirm dialog shows the patient count | Accepted (developer, 2026-11-29) |
| ADR-009 | Doctors **can be edited** (PATCH) | A create-only doctor makes typos permanent; small cost | Create-only, per the literal spec | One extra endpoint + edit form | Accepted (developer, 2026-11-29) |
| ADR-010 | Backend: **TypeScript, Express 5, Mongoose, Zod**; tests with **Vitest + Supertest** | Express 5 forwards rejected promises from async handlers to the error middleware natively (no `express-async-errors` wrapper). Mongoose gives schema plugins (needed for ADR-006) and index declarations. Zod validates env config and request bodies with one library | Native driver (no plugin/schema layer); Joi (no TS type inference); Jest (heavier TS setup) | Each package is added in the step that first uses it | Accepted |
| ADR-011 | Frontend: **Next.js 16 App Router, TypeScript, Tailwind CSS**; TanStack Query for server state, React Hook Form + Zod for forms, Recharts for charts (each added in the phase that needs it) | Prescribed stack + §3.3 candidates | Redux (most state here is server state, which TanStack Query caches) | — | Accepted |
| ADR-012 | Local backend port **4000** (frontend 3000) | Port 5000 is used by another local stack on the developer machine | 5000 | `.env.example` and the frontend API URL use 4000 | Accepted |
| ADR-013 | Database: **MongoDB Atlas** (cluster `careguide`), database `doctor_tracker`; the URI lives only in `backend/.env` (gitignored) | Developer supplied an Atlas cluster | Local MongoDB in Docker | Developer rotates the password before going live; automated tests use an in-memory MongoDB, never Atlas | Accepted (developer) |
| ADR-014 | Doctor and admin **email unique among active rows** (unique index with `partialFilterExpression: { is_deleted: false }`) | Duplicate doctors are almost always data-entry mistakes; a plain unique index would block an email forever after soft delete | No uniqueness; plain unique index | Duplicate create returns 409 with a generic message (the email is never echoed) | Accepted (follows ADR-005; flag if doctors may share an email) |
| ADR-015 | Soft-delete filtering is **explicit**: services spread `notDeleted` into every filter and `$match`; no query hook | Mongoose query hooks do not run for `aggregate()`, so a hidden filter would leave dashboard aggregations unprotected while looking safe | `pre('find')` auto-filter | One visible rule to review in every service; covered by tests on find, count and aggregate | Accepted |
| ADR-016 | `validate()` middleware stores parsed body/query/params in `res.locals.validated` | Express 5 makes `req.query` a read-only getter, so parsed values cannot be written back | Parse inside each controller | Controllers read typed, coerced values from one place | Accepted |
| ADR-017 | Passwords hashed with **argon2id** (`argon2` package, library defaults) | Current OWASP recommendation; memory-hard against GPU cracking; prebuilt binaries for Windows/Linux | bcrypt (72-byte input limit, not memory-hard) | Native module; unknown-email logins verify a dummy hash so timing does not reveal valid emails | Accepted |
| ADR-018 | Access tokens: **HS256 JWT via `jose`**, claims `sub` (admin id), `typ: access`, `iss`, `aud`, `iat`, `exp`; 15 min. `requireAuth` does not query the DB | One API both signs and verifies, so a shared secret is enough; `jose` has no dependencies and checks alg/iss/aud/exp | RS256 key pair (needed only if other services verify tokens); `jsonwebtoken` | A token stays valid until expiry after logout or admin deletion (max 15 min); `/me` and future writes load the admin | Accepted |
| ADR-019 | Refresh tokens: 256-bit opaque, SHA-256 hash in `auth_sessions`, HttpOnly cookie `dt_refresh` on path `/api/v1/auth`, rotation by conditional update, reuse revokes the family. **CSRF**: required `X-CSRF-Protection: 1` header + Origin check on cookie endpoints | Implements §21. A custom header cannot be sent cross-site without passing the CORS preflight, which only allows FRONTEND_ORIGIN | Double-submit CSRF token; SameSite alone (not enough if SameSite=none is needed on AWS) | Two tabs refreshing with the same token at the same moment: one loses and the family is revoked (logout). The frontend must single-flight refreshes (P8.4) | Accepted |
| ADR-020 | **Hand-written OpenAPI 3.1** document in `src/docs/openapi.ts`, served by `swagger-ui-express` at `/api-docs`; a test fails when a mounted route is missing from or extra in the spec | Readable, reviewable contract with no extra schema DSL; the drift test keeps it honest | Generate from zod (`zod-to-openapi`) | Each new module adds its paths and extends the drift test | Accepted |
| ADR-021 | **Word-prefix search** on a stored `search_terms` array (lowercased words of name, specialization, hospital, email + phone digits) with a multikey index; each query word becomes an anchored regex `/^word/`, all must match | An anchored regex is an index range scan; `/word/i` (substring) scans every document; `$text` has no partial words; Atlas Search cannot run in local tests | `$regex` substring; `$text` index; Atlas Search | "card" finds "Cardiology", "rdio" does not. Punctuation-only input matches nothing. Terms rebuilt on every `save()`; services must update searchable fields through `save()` | Accepted |
| ADR-022 | **Offset pagination** (`page`, `limit` ≤ 100) with `countDocuments` run in parallel; `_id` tie-breaker in every sort | Admin lists need "page X of Y" and jump-to-page; data volumes are small | Keyset (cursor) pagination: no total pages, no random access | Deep pages cost `skip`; switch to keyset if a list ever grows to very large sizes | Accepted |
| ADR-023 | Date filters: `start_date` / `end_date` accept `YYYY-MM-DD` (UTC day, end inclusive) or an ISO date-time with offset (end exclusive); applied to `create_time` | The frontend sends the admin's local-midnight boundaries as date-times, so timezones are handled without a server-side tz setting | Server-side timezone parameter | One rule for every list endpoint (doctors, patients) | Accepted |
| ADR-024 | Doctor responses include `patient_count`, computed for a whole page with **one** aggregation on `patients` (`$in` + `$unwind` + `$group`) | Lists and detail need the count (also shown in the delete dialog); one query per page avoids N+1 | Stored counter on the doctor (must be kept in sync on every assign/unassign/delete) | Always correct; cost is one indexed aggregation per request | Accepted |
| ADR-025 | Doctor–patient links are managed as a sub-resource: `PUT /doctors/:doctorId/patients/:patientId` assigns (idempotent `$addToSet`), `DELETE` on the same path unassigns (`$pull`; the patient record stays). `PATCH /patients/:id` may also replace the whole `doctor_ids` set | Matches the spec wording ("delete patients from the doctor's patient list") without deleting the patient; REST-idempotent | A `POST /assignments` collection (only worth it with per-link history, which ADR-004 does not keep) | Every assignment path checks the doctor is active, which closes most of the ADR-008 race; a patient may have zero doctors and still appear on the Patients page | Accepted |
| ADR-026 | `date_of_birth` is a calendar date: accepted and returned as `YYYY-MM-DD`, stored as UTC midnight | A birth date has no time or timezone; returning a date-time would shift a day in negative-offset browsers | ISO date-time | Frontend shows the string as is; age computed client-side | Accepted |
| ADR-027 | Patient indexes: `active_recent`, `doctor_active_recent`, `active_condition_recent`, `active_name`, `search_terms_active`; **no gender index** | Each backs a list query verified with `explain()`; gender has three values, so an index would barely narrow scans and adds write cost | Index per filter | Gender filters run on top of the other indexes | Accepted |
| ADR-028 | **Dashboard metric definitions.** total_doctors / total_patients = active rows. unassigned_patients = active patients with no doctor. patients_per_doctor = active patients linked to each active doctor, ranked (top N, default 10). average_patients_per_doctor = links to active doctors ÷ active doctors (a patient with two doctors counts for both). Condition and gender lists always include every value (zero-filled). | P6.1 requires exact definitions; zero-filling keeps chart shapes stable | Counting deleted rows; averaging over doctors with patients only | Summary is 2 round trips: a doctor count and one `$facet` pass over active patients | Accepted |
| ADR-029 | **Trends are bucketed in the admin's time zone** (`timezone` IANA param, default UTC) by day / week (Monday) / month with `$dateTrunc`; buckets are zero-filled server-side; at most 400 buckets; default last 30 days. Range boundaries are converted from local midnight to UTC in `src/lib/calendar.ts` (DST-safe), so the `$match` is an index range on `{ is_deleted, create_time }` | A record created 01:00 in Dhaka belongs to that Dhaka day, not the previous UTC day; converting the bounds first keeps the query on the `active_recent` index | Match on a `$dateToString` expression (no index use); UTC-only buckets | Trends count records created in the period that are still active (deleted ones are excluded) | Accepted |
| ADR-030 | Frontend design source of truth is `frontend/DOCTOR_TRACKER_FRONTEND_CONTRACT.md` (fixed tokens, fonts, dimensions; amendments A1–A5 in its §2.8). Tokens live only in `src/app/globals.css` `@theme`, with every Tailwind default namespace reset to `initial`, so off-contract utilities do not compile; `src/styles/tokens.test.ts` fails on raw colours, arbitrary px classes or off-scale spacing in components | Developer-supplied binding contract; enforcement by tooling instead of review | Tailwind defaults + discipline | Any token change goes through the contract's §10 change control first | Accepted (developer) |
| ADR-031 | Approved frontend dependencies: `lucide-react` (icons, stroke 1.75), `@tanstack/react-query` (server state, added in the auth/data task), `zod` (form validation, added with the first form). Charts are hand-built SVG (no chart library); form state in plain React (no react-hook-form) | Developer approved the Phase A recommendations | Recharts; custom fetch hooks; react-hook-form | Only lucide-react is installed so far | Accepted (developer) |
| ADR-032 | Route protection is client-side: the access token is in memory and the refresh cookie belongs to the API origin (path `/api/v1/auth`), so the Next server cannot see a session. On load the app calls `/auth/refresh` once; refreshes are single-flight per tab and serialised across tabs with the Web Locks API (reuse detection would otherwise log the admin out under StrictMode or with two tabs) | Follows from ADR-019 and the in-memory token rule | `proxy.ts` gate (no session visible to it) | Implemented in the auth task | Accepted (developer) |
| ADR-033 | Mobile navigation drawer is a native modal `<dialog>`: focus containment, Escape, inert page and focus return come from the browser | Less code and correct accessibility | Custom focus trap | jsdom lacks `showModal`; tests stub it | Accepted |
| ADR-034 | Next dev "instant navigation" validation runs only for segments that export `instant` (`experimental.instantInsights.validationLevel: "manual-warning"`) | Portal pages render only after the browser confirms the session (ADR-032); the server-side validator never has a session, so it flagged every portal page as an unrenderable segment | `export const instant = false` on every portal page (same effect, repeated per page) | Dev-only setting; build and runtime unchanged | Accepted |
| ADR-035 | Login UX: validation mirrors the backend schema with zod; wrong email and wrong password show one message ("Email or password is incorrect."); 429 shows the server's text; both fields keep their values after an error; the form locks while submitting; `?next=` is followed only for same-site paths; an expired session shows an info notice | Matches the backend's anti-enumeration design and the contract's form rules | Separate "unknown email" message (would leak which emails exist) | — | Accepted |

### 22.2 Patient model (accepted 2026-11-29)

| Field | Type | Rule |
|---|---|---|
| `name` | string | required, 2–100 chars |
| `gender` | enum | `male`, `female`, `other` |
| `date_of_birth` | date | required, not in the future |
| `phone` | string | required |
| `email` | string | optional |
| `condition` | enum | `stable`, `under_observation`, `critical`, `recovered`; the values live in one constants file shared by validator, model and seed |
| `doctor_ids` | ObjectId[] | at least one when created under a doctor; every id must be an active doctor |
| audit columns | — | per ADR-006 |

### 22.3 Collections

| Collection | Purpose | Key fields (besides audit columns) |
|---|---|---|
| `admins` | Portal users | `name`, `email` (unique), `password_hash` |
| `auth_sessions` | Refresh-token families (§21) | `admin_id`, `family_id`, `token_hash`, `expires_time`, `revoked_time`, `replaced_by` |
| `doctors` | Doctors | `name`, `specialization`, `hospital`, `phone`, `email` |
| `patients` | Patients | §22.2 |

## 23. Architecture plan

### 23.1 System overview

```
Browser
  |  HTTPS
  v
Next.js frontend (separate repo, port 3000)
  - App Router pages: /login, /dashboard, /doctors, /doctors/[id], /patients
  - TanStack Query caches server state; access token kept in memory
  |  REST + JSON (Authorization: Bearer <access JWT>; refresh token in HttpOnly cookie)
  v
Express API (separate repo, port 4000, prefix /api/v1, Swagger at /api-docs)
  |  Mongoose
  v
MongoDB Atlas (database doctor_tracker)
```

### 23.2 Backend request flow

`request -> helmet / cors / json size limit / request id -> router (/api/v1/...) -> auth middleware -> zod validation -> controller -> service -> Mongoose model -> MongoDB`

Any layer throws a typed `AppError`; one error middleware turns it into the §6.6 error shape.

### 23.3 Backend folder layout

```
backend/
  src/
    app.ts              builds the Express app (no listen) - imported by tests
    server.ts           loads config, connects DB, starts listening, graceful shutdown
    config/env.ts       zod-validated environment
    db/connection.ts    Mongoose connect/disconnect + readiness
    db/audit-plugin.ts  shared audit columns + soft delete (Phase 2)
    middleware/         auth, validate, error handler, not-found
    errors/             AppError types
    modules/
      auth/             routes, controller, service, schemas
      doctors/          routes, controller, service, model, schemas
      patients/         routes, controller, service, model, schemas
      dashboard/        routes, controller, service (aggregations)
    docs/openapi.ts     OpenAPI spec served by swagger-ui
  tests/                vitest + supertest
```

Each module owns its routes, validation, business rules and model, so a reviewer can read one feature in one folder.

### 23.4 Frontend folder layout

```
frontend/
  src/
    app/              routes (App Router); (auth) and (portal) route groups
    components/ui/    buttons, inputs, dialogs, table, badges, cards
    features/         doctors, patients, dashboard, auth - hooks + feature components
    lib/api/          fetch client, single-flight refresh, typed endpoints
    lib/              utilities, constants (condition values mirror the backend)
```

### 23.5 Data flow examples

- **Patients of a doctor:** `/doctors/[id]` -> `useQuery(['patients', {doctor_id, page, search}])` -> `GET /api/v1/doctors/:id/patients?page=1` -> service runs one `find({doctor_ids: id, is_deleted: false, ...filters}).sort({create_time: -1}).skip().limit()` plus `countDocuments` -> `{data, meta}`.
- **Dashboard:** `GET /api/v1/dashboard/summary` (counts + patients per doctor) and `GET /api/v1/dashboard/trends?range=` (date buckets via `$dateTrunc`), each a single aggregation.

## 24. File inventory

| File/path | Responsibility | Key exports/functions | Tests | Developer understands? |
|---|---|---|---|---|
| backend/src/server.ts | Process entry: load env, connect MongoDB, listen, graceful shutdown on SIGINT/SIGTERM; logs startup errors without connection details | `main()` | manual run | No |
| backend/src/app.ts | Builds the Express app (helmet, CORS for the frontend origin, 100 kb JSON limit, `/health`, 404 + error handlers) without listening | `createApp({ frontendOrigin })` | tests/app.test.ts | No |
| backend/src/config/env.ts | Zod-validated environment with defaults; error lists names, never values | `loadEnv(source)`, `Env` | tests/env.test.ts | No |
| backend/src/db/connection.ts | Mongoose connect/disconnect, readiness check | `connectDatabase`, `disconnectDatabase`, `isDatabaseConnected` | tests/app.test.ts | No |
| backend/src/middleware/error-handler.ts | Standard §6.6 error shape for 404, malformed JSON (400/413) and unexpected 500s | `notFoundHandler`, `errorHandler` | tests/app.test.ts | No |
| backend/tests/*.test.ts | Env validation; health 200/503 against in-memory MongoDB; 404/400 shapes; helmet + CORS headers | — | 10 tests | No |
| backend tooling | tsconfig(.build).json, eslint.config.js, vitest.config.ts, .prettierrc.json, .gitignore, .env.example | — | — | No |
| frontend/src/app/layout.tsx, page.tsx | Root layout (title "Doctor Tracker") and Phase 1 placeholder home page | `RootLayout`, `Home` | src/app/page.test.tsx | No |
| frontend tooling | vitest.config.mts (jsdom + tsconfig paths), eslint.config.mjs (Next), .prettierrc.json, .gitignore (keeps .env.example), .env.example | — | — | No |
| backend/src/errors/app-error.ts | Typed `AppError` (status, code, client-safe message, details) + factories | `AppError`, `validationError`, `unauthorized`, `forbidden`, `notFound`, `conflict`, `rateLimited` | tests/errors-and-validation.test.ts | No |
| backend/src/middleware/request-context.ts | Request id (reuses a well-formed `X-Request-Id`), one-line access log without bodies/tokens | `requestContext({ log })` | tests/errors-and-validation.test.ts | No |
| backend/src/middleware/validate.ts | Zod validation of body/query/params into `res.locals.validated`; all issues in one 400 | `validate(schemas)`, `Validated` | tests/errors-and-validation.test.ts | No |
| backend/src/lib/object-id.ts | Strict 24-hex id schema for params/bodies | `objectIdSchema` | tests/errors-and-validation.test.ts | No |
| backend/src/db/audit-plugin.ts | Audit columns + soft delete for every schema; `id` in JSON | `auditPlugin`, `notDeleted`, `auditOnCreate`, `auditOnUpdate`, `softDeleteUpdate`, `AuditFields` | tests/audit-plugin.test.ts | No |
| backend/src/modules/admins/admin.model.ts | `admins` collection; `password_hash` select:false and hidden from JSON | `AdminModel`, `Admin` | tests/models.test.ts | No |
| backend/src/modules/doctors/doctor.model.ts | `doctors` collection; `search_terms` rebuilt on validate; indexes `active_recent`, `active_specialization_recent`, `active_hospital_recent`, `active_name`, `search_terms_active`, `email_unique_active` | `DoctorModel`, `Doctor` | tests/models.test.ts | No |
| backend/src/modules/patients/patient.model.ts | `patients` collection; `doctor_ids` many-to-many; `search_terms` (name, email, phone); indexes per ADR-027 | `PatientModel`, `Patient` | tests/models.test.ts | No |
| backend/src/modules/patients/patient.constants.ts | Allowed `condition` and `gender` values | `PATIENT_CONDITIONS`, `GENDERS` | tests/models.test.ts | No |
| backend/tests/helpers/memory-db.ts | One in-memory mongod per test file; empties collections after each test | `useMemoryDatabase()` | — | No |
| backend/src/modules/auth/auth.routes.ts | Auth endpoints: login (rate limited), refresh, logout, logout-all, me; refresh cookie options | `createAuthRouter`, `REFRESH_COOKIE` | tests/auth.test.ts | No |
| backend/src/modules/auth/auth.service.ts | Login, rotation with reuse detection, logout, logout-all, current admin | `createAuthService`, `AuthService`, `IssuedTokens` | tests/auth.test.ts | No |
| backend/src/modules/auth/auth-session.model.ts | `auth_sessions` collection (refresh-token families); indexes `token_hash_unique`, `admin_family` | `AuthSessionModel`, `AuthSession` | tests/auth.test.ts | No |
| backend/src/modules/auth/tokens.ts | Sign/verify access JWT; generate and hash refresh tokens | `signAccessToken`, `verifyAccessToken`, `generateRefreshToken`, `hashRefreshToken` | tests/auth.test.ts | No |
| backend/src/modules/auth/password.ts | argon2id hash/verify; dummy verify for unknown emails | `hashPassword`, `verifyPassword`, `burnPasswordCheck` | tests/auth.test.ts | No |
| backend/src/modules/auth/auth.schemas.ts | Login body schema (email trimmed + lowercased) | `loginBodySchema` | tests/auth.test.ts | No |
| backend/src/middleware/require-auth.ts | Bearer access-token check, sets `res.locals.auth.adminId` | `requireAuth` | tests/auth.test.ts | No |
| backend/src/middleware/csrf-guard.ts | CSRF header + Origin check for cookie endpoints | `csrfGuard`, `CSRF_HEADER` | tests/auth.test.ts | No |
| backend/src/lib/http.ts | §6.6 success response helper | `sendSuccess`, `PageMeta` | via route tests | No |
| backend/src/docs/openapi.ts | OpenAPI 3.1 document | `openApiDocument` | tests/openapi.test.ts | No |
| backend/src/modules/admins/admin.seed.ts, src/scripts/seed-admin.ts | Idempotent admin bootstrap (`npm run seed:admin`, `--reset-password`) | `seedAdmin`, `seedAdminSchema` | tests/auth.test.ts | No |
| backend/tests/helpers/test-env.ts | Real `loadEnv()` with test values | `testEnv`, `TEST_JWT_SECRET` | — | No |
| backend/src/modules/doctors/doctor.routes.ts | `/api/v1/doctors` endpoints: list, filter-options, create, get, patch, delete | `createDoctorRouter` | tests/doctors.test.ts | No |
| backend/src/modules/doctors/doctor.service.ts | Doctor business rules: search/filter/sort/paginate, patient counts, update via save(), ADR-008 delete check, duplicate email → 409 | `doctorService`, `DoctorResponse` | tests/doctors.test.ts | No |
| backend/src/modules/doctors/doctor.schemas.ts | Zod schemas for body, query (sort allowlist), params | `createDoctorSchema`, `updateDoctorSchema`, `listDoctorsQuerySchema`, `doctorIdParamsSchema`, `phoneSchema`, `emailSchema` | tests/doctors.test.ts | No |
| backend/src/modules/doctors/doctor.openapi.ts | Doctor paths and schemas for the OpenAPI document | `doctorPaths`, `doctorSchemas` | tests/openapi.test.ts | No |
| backend/src/lib/search.ts | search_terms builder and prefix-search filter (ADR-021) | `buildSearchTerms`, `searchTermsFilter`, `escapeRegex` | tests/doctors.test.ts | No |
| backend/src/lib/pagination.ts | Shared page/limit schema and meta | `paginationQuery`, `pageMeta`, `skipFor` | tests/doctors.test.ts | No |
| backend/src/lib/date-range.ts | Shared start/end date schema and filter (ADR-023) | `dateRangeQuery`, `dateRangeFilter`, `dateRangeIsOrdered` | tests/doctors.test.ts | No |
| backend/src/docs/openapi-helpers.ts | Builders for OpenAPI fragments (responses, params, audit fields) | `jsonResponse`, `errorResponse`, `paginationParams`, ... | tests/openapi.test.ts | No |
| backend/tests/helpers/auth.ts | Seeds the test admin and returns an Authorization header | `loginAsAdmin` | — | No |
| backend/src/modules/patients/patient.routes.ts | `/api/v1/patients` (list, get, patch, delete) and `/api/v1/doctors/:doctorId/patients` (list, create, assign, unassign) | `createPatientRouter`, `createDoctorPatientsRouter` | tests/patients.test.ts | No |
| backend/src/modules/patients/patient.service.ts | Patient rules: filtered lists with doctor summaries (one query per page), create under doctor, update via save(), soft delete, assign/unassign with active-doctor checks | `patientService`, `PatientResponse` | tests/patients.test.ts | No |
| backend/src/modules/patients/patient.schemas.ts | Zod schemas: create/update body (date-only DOB, nullable email, doctor_ids), list queries, params | `createPatientSchema`, `updatePatientSchema`, `listPatientsQuerySchema`, `listDoctorPatientsQuerySchema` | tests/patients.test.ts | No |
| backend/src/modules/patients/patient.openapi.ts | Patient paths and schemas for the OpenAPI document | `patientPaths`, `patientSchemas` | tests/openapi.test.ts | No |
| backend/src/lib/contact-schemas.ts | Shared phone and email validators | `phoneSchema`, `emailSchema` | doctors + patients tests | No |
| backend/src/modules/dashboard/dashboard.routes.ts | `/api/v1/dashboard/summary`, `/api/v1/dashboard/trends` | `createDashboardRouter` | tests/dashboard.test.ts | No |
| backend/src/modules/dashboard/dashboard.service.ts | Summary ($facet over patients + doctor count) and trends (bucketed counts, zero-fill) | `dashboardService` | tests/dashboard.test.ts | No |
| backend/src/modules/dashboard/dashboard.schemas.ts | Query schemas (`top`; `start_date`, `end_date`, `interval`, `timezone`) | `summaryQuerySchema`, `trendsQuerySchema` | tests/dashboard.test.ts | No |
| backend/src/modules/dashboard/dashboard.openapi.ts | Dashboard paths and schemas | `dashboardPaths`, `dashboardSchemas` | tests/openapi.test.ts | No |
| backend/src/lib/calendar.ts | Date-string arithmetic, week/month starts, time-zone midnight → UTC (DST-safe), today in a zone | `addDays`, `addMonths`, `startOfWeek`, `startOfMonth`, `startOfDayUtc`, `todayIn`, `isValidTimeZone` | tests/calendar.test.ts | No |
| frontend/AGENTS.md | Generated by Next.js 16 and re-added by `next dev`: tells AI tools to read the bundled Next docs first | — | — | No |

## 25. Handoff — 2026-11-29 (morning, superseded by §26)

### Current phase
Phase 1 — Repository and development foundation: done. Phase 2 started with P2.2–P2.4 (env config, MongoDB connection lifecycle, startup failure handling).

### Completed tasks
- [x] P0.4–P0.10: decisions recorded in §22 (ADR-003 … ADR-013); architecture in §23
- [x] P1.1–P1.12: both repos initialised locally (`git init`, not pushed to GitHub yet), Next.js 16 + Express 5 apps, .gitignore, .env.example, lint / typecheck / test / format scripts, /health, README stubs, first commits
- [x] P2.2–P2.4: validated env, Mongoose connection, startup exits cleanly on bad config or an unreachable DB

### Repository state
- Frontend and backend are separate git repos under `Care Guide/`; one initial commit each; no remote yet.
- `backend/.env` holds the Atlas URI (gitignored). `Care Guide/atlas-credentials.env` sits outside both repos.

### Verification (2026-11-29, observed)
- Backend: `npm run lint` clean, `npm run typecheck` clean, `npm test` 10/10 passed, `npm run build` OK, `npm start` → `/health` 200 with `database: connected` against Atlas.
- Frontend: lint clean, typecheck clean, `npm test` 1/1 passed, `npm run build` OK, dev server renders the page with no console errors.

### Open questions / blockers
- Developer to confirm or veto the Proposed decisions: ADR-004 (embedded `doctor_ids` array vs join collection), ADR-007 (snake_case), ADR-008 (block deleting a doctor with active patients), ADR-009 (doctor edit), §22.2 patient fields and condition values.
- Rotate the Atlas password before going live (it was shared in chat); restrict Atlas network access to the deployment IPs.
- Create the two GitHub repositories and push (developer's account).

### Next exact task
- P3.1 (per §21): explain the login / refresh / logout lifecycle, final token claims, the `auth_sessions` model and the exact files and dependencies, and get approval before writing auth code. Phase 2 models (audit plugin P2.5–P2.8) can run first if the developer prefers.

## 26. Handoff — 2026-11-29 (Phase 2 models, superseded by §27)

### Current phase
Phase 2 — Backend foundation and database: P2.1–P2.13 done. **Remaining: P2.14 (Swagger/OpenAPI setup) and P2.15 (check the models against Atlas).**

### Completed this session
- [x] Developer accepted all proposed defaults (ADR-004, 007, 008, 009, §22.2).
- [x] P2.5–P2.8: Admin / Doctor / Patient models on a shared audit plugin; only indexes with a known query (§24).
- [x] P2.9–P2.11: typed errors, central error mapping (duplicate key → generic 409, Mongoose validation/cast → 400), zod `validate()` middleware.
- [x] P2.12: request id + access log without sensitive data.
- [x] P2.13: `/api/v1` prefix is the convention (routers mount there from Phase 3/4; `/health` stays outside).
- [x] New decisions ADR-014, 015, 016 (§22.1).

### Verification (observed 2026-11-29)
- Backend: `npm test` 38/38 passed (5 files), `npm run lint` clean, `npm run typecheck` clean, `npm run build` OK, `npm run format:check` clean.
- Index use: `explain()` shows a doctor's patient list uses `doctor_active_recent` with no in-memory SORT stage.
- Not yet checked on Atlas: models aren't imported by `server.ts` until routes exist, so the Atlas database has no collections or indexes yet.

### Repository state
- backend `main`: 7 commits, clean; frontend `main`: 3 commits, clean. Both local only, no GitHub remote.

### Open questions / blockers
- Rotate the Atlas password before going live; restrict Atlas network access.
- Create the two GitHub repositories and push.

### Next exact task
- P3.1 (§21 gate): explain the login / refresh / logout lifecycle, token claims, the `auth_sessions` model, and the exact files and dependencies (password hashing library, JWT library, cookie parser, rate limiter), then get approval before writing auth code. P2.14 Swagger can be done just before or alongside the first real endpoints.

## 27. Handoff — 2026-11-29 (Phase 3 auth + Swagger, superseded by §28)

### Current phase
Phase 3 — Authentication: **P3.1–P3.11 done.** Phase 2: **P2.14 (Swagger) done, P2.15 done** (admin + auth_sessions verified on Atlas). Next: Phase 4 — Doctor management API.

### Process note
On 2026-11-29 the developer explicitly waived the §21 "explain before implementing" step for auth ("No need explanation, start the code"). The design follows §21 exactly; the decisions are recorded as ADR-017 … ADR-020.

### Completed this session
- [x] Doctor email uniqueness (ADR-014) and `res.locals.validated` (ADR-016) confirmed by the developer.
- [x] Auth: login (argon2id, rate limited, same 401 for unknown email / wrong password), JWT access token, rotating refresh token with reuse detection, logout, logout-all, `/me`, CSRF guard, `auth_sessions` model.
- [x] Admin bootstrap: `npm run seed:admin`; the admin `admin@doctortracker.test` exists on Atlas. Its password is only in `backend/.env` (`ADMIN_SEED_PASSWORD`).
- [x] Swagger UI at `/api-docs`, spec at `/api-docs/openapi.json`, plus a drift test that compares mounted routes to documented ones.

### Verification (observed 2026-11-29)
- `npm test` 64/64 passed (7 files); lint, typecheck, format check and build are clean.
- Live against Atlas: login 200 + cookie, `/me` 200, refresh 200 (rotated), replaying the old token 401, the new token after the replay 401 (family revoked), wrong password 401.
- Swagger UI renders in the browser with no console errors.

### Known limitations (documented, accepted for this scope)
- After logout an access token stays valid until it expires (max 15 min). This is the JWT trade-off in ADR-018.
- Two browser tabs refreshing at the same instant can revoke the session; the frontend must coordinate refreshes (single-flight; cross-tab later if needed).
- `auth_sessions` rows are never purged (soft-delete rule); add an archive job if volume ever matters.

### Repository state
- backend and frontend `main`, local only; no GitHub remote.

### Next exact task
- P4.1–P4.13: doctors module (create / list with search, filters, pagination and sort allowlist / detail / update / soft delete with the ADR-008 active-patient check), with explain()-based indexes, tests and OpenAPI paths.

## 28. Handoff — 2026-11-29 (Phase 4 doctors API, superseded by §29)

### Current phase
Phase 4 — Doctor management API: **P4.1–P4.13 done.** Next: Phase 5 — Patient management API.

### Completed this session
- [x] `GET /api/v1/doctors`: page/limit (≤100), word-prefix search, specialization + hospital filters, created-date range, sort allowlist (`create_time`, `name`), `patient_count` per row, `meta { page, limit, total, total_pages }`.
- [x] `GET /api/v1/doctors/filter-options`: distinct specializations/hospitals for the filter dropdowns.
- [x] `POST`, `GET /:doctorId`, `PATCH /:doctorId` (doctor edit, ADR-009), `DELETE /:doctorId` (soft delete; 409 while active patients remain, ADR-008).
- [x] All doctor endpoints require the access token. Swagger documents all 12 operations; the drift test covers the doctors router.
- [x] Decisions ADR-021 … ADR-024. API meta uses snake_case `total_pages` (ADR-007).

### Verification (observed 2026-11-29)
- `npm test` 91/91 passed (8 files); typecheck, lint, format check clean.
- Query plans (winning plan, `explain`): default list → `active_recent`, specialization → `active_specialization_recent`, hospital → `active_hospital_recent`, name sort → `active_name`, all with no in-memory SORT; a selective search → `search_terms_active`. For broad searches MongoDB may prefer walking `active_recent` with the page limit, which is cheaper.
- Live on Atlas: create 201 ×2, search "smoke card" → 1 match, hospital filter + name sort, filter-options, PATCH 200, duplicate email 409, DELETE 200 ×2, deleted doctors hidden. Indexes confirmed on Atlas for admins, auth_sessions, doctors. The two "Smoke Test" doctors remain as soft-deleted rows.
- Swagger UI lists all 12 operations with no spec errors.

### Known limitations
- Search matches word prefixes, not substrings in the middle of a word (ADR-021).
- A patient could be assigned to a doctor between the delete check and the soft delete (tiny window); Phase 5 rejects assigning to deleted doctors, and the dashboard/patient lists ignore deleted doctors.

### Next exact task
- P5.1–P5.14: patients module — `POST /doctors/:doctorId/patients` (create under a doctor), `GET /doctors/:doctorId/patients`, assign/unassign an existing patient to a doctor, `GET /patients` (search, condition, doctor, date filters), `GET/PATCH/DELETE /patients/:patientId`, explain-based indexes, tests, OpenAPI.

## 29. Handoff — 2026-11-29 (Phase 5 patients API, superseded by §30)

### Current phase
Phase 5 — Patient management API: **P5.1–P5.14 done.** Next: Phase 6 — Dashboard and analytics API.

### Completed this session
- [x] `GET /api/v1/patients`: page/limit, word-prefix search (name, email, phone digits), `condition`, `gender`, `doctor_id`, created-date range, sort allowlist (`create_time`, `name`); each patient carries its active `doctors` [{id, name, specialization}] from one query per page.
- [x] `GET / PATCH / DELETE /api/v1/patients/:patientId`. PATCH can replace `doctor_ids` (all must be active doctors) and clear `email` with `null`. DELETE is a soft delete.
- [x] `GET / POST /api/v1/doctors/:doctorId/patients` (list with the same filters; create a patient under the doctor); `PUT / DELETE /api/v1/doctors/:doctorId/patients/:patientId` (assign / unassign).
- [x] OpenAPI: 20 operations, drift test covers all four routers. Decisions ADR-025 … ADR-027.

### Verification (observed 2026-11-29)
- `npm test` 112/112 passed (9 files); typecheck, lint, format check, build clean.
- Winning query plans: default list → `active_recent`, condition → `active_condition_recent`, name sort → `active_name`, doctor's list → `doctor_active_recent`; no in-memory SORT.
- Live on Atlas: create doctors, create patient under doctor 1, assign to doctor 2, search+condition list, doctor's list, `patient_count` 1, deleting doctor 1 → 409, patch, unassign, delete patient, delete both doctors. All patient indexes present on Atlas. Smoke rows remain as soft-deleted records.

### Next exact task
- P6.1–P6.10: dashboard API — `GET /api/v1/dashboard/summary` (total doctors, total patients, patients by condition, patients per doctor top N) and `GET /api/v1/dashboard/trends` (new patients / doctors per day/week/month over a range, timezone-aware buckets with `$dateTrunc`), aggregation tests with fixtures, explain review, OpenAPI.

## 30. Handoff — 2026-11-29 (Phase 6 dashboard API) — backend API complete

### Current phase
Phase 6 — Dashboard and analytics API: **P6.1–P6.10 done.** The backend API (Phases 2–6) is complete. Next: Phase 7 — frontend foundation and visual system.

### Completed this session
- [x] `GET /api/v1/dashboard/summary?top=10`: totals, unassigned patients, average patients per doctor, patients by condition and gender (zero-filled), patients-per-doctor ranking (ADR-028).
- [x] `GET /api/v1/dashboard/trends?start_date&end_date&interval=day|week|month&timezone=Asia/Dhaka`: zero-filled buckets of new patients and doctors, totals, ≤ 400 buckets (ADR-029).
- [x] OpenAPI: 22 operations; the drift test covers all five routers.

### Verification (observed 2026-11-29)
- `npm test` 129/129 passed (11 files); typecheck, lint, format check, build clean.
- Aggregation tests use fixed fixtures inserted with exact `create_time`: Dhaka vs UTC day boundaries, out-of-range exclusion, Monday weeks, month buckets, deleted rows excluded, deleted doctors excluded from the ranking and the average, DST-safe midnight conversion (America/New_York).
- `explain()`: the trends `$match` uses `active_recent`.
- Live on Atlas: summary before (0/0), after creating 1 doctor + 2 patients (1 doctor, 2 patients, avg 2, condition split, ranking), daily trends in Asia/Dhaka (30 buckets, today = 2 patients + 1 doctor), monthly trends (12 buckets), cleanup back to 0/0.

### Known limitations
- `per_doctor` returns one row per active doctor with patients before slicing to `top`; fine up to tens of thousands of doctors (16 MB `$facet` limit), revisit beyond that.
- A patient still linked to a deleted doctor (only possible through the ADR-008 race) is not counted as unassigned.

### Next exact task
- P7.1–P7.11: frontend design direction, tokens (color, type, spacing), app shell with desktop sidebar and mobile navigation, reusable UI primitives (button, input, select, badge, card, dialog, table, pagination, empty/error/loading states). Then P8 login with in-memory access token + single-flight refresh.

## 31. Handoff — 2026-11-29 (Frontend Phase A reconnaissance + Phase B tokens and shell)

### Current phase
Frontend Phase B (contract §8) done: design tokens, fonts, application shell, responsive sidebar/header/drawer, Button and IconButton. Next: Phase C task 1 — login and authentication UI.

### Decisions this session
- Developer approved the Phase A plan and all recommendations: lucide-react, TanStack Query, zod (no react-hook-form), hand-built SVG charts; dashboard third metric = unassigned patients; condition badges stable=success, under_observation=warning, critical=danger, recovered=info (text always shown); patient list columns name, condition, assigned doctors, phone, date added; no Add button on the Patients page; assign-existing-patient dialog on doctor details; browser time zone sent to trends; "Log out of all devices" in the account menu.
- Contract amendments A1–A5 recorded in the contract (§2.8). ADR-030 … ADR-033.

### Files (frontend)
| File | Responsibility |
|---|---|
| src/app/globals.css | Contract tokens in `@theme` (defaults reset), `--layout-*` per breakpoint, focus style, reduced motion, scroll lock under an open dialog |
| src/app/layout.tsx | Manrope / DM Sans / IBM Plex Mono via next/font, title template |
| src/app/page.tsx | `/` redirects to `/dashboard` |
| src/app/(portal)/layout.tsx | Wraps authenticated routes in AppShell (session gate comes in the auth task) |
| src/app/(portal)/{dashboard,doctors,patients}/page.tsx | Placeholders: page title + intro only |
| src/components/layout/navigation.ts | NAV_ITEMS, isActivePath, activeNavItem |
| src/components/layout/sidebar-content.tsx | Wordmark + nav (active bg, amber 3px bar, aria-current) for sidebar and drawer |
| src/components/layout/app-shell.tsx | Fixed sidebar ≥768px, header, main column, skip link |
| src/components/layout/app-header.tsx | Sticky header aligned to the main column; mobile menu; section label |
| src/components/layout/mobile-nav.tsx | `<dialog>` drawer below 768px; closes on link, backdrop, Escape, close button, resize to desktop |
| src/components/layout/page-header.tsx | Page title / intro / actions |
| src/components/ui/button.tsx, icon-button.tsx | Contract button sizes and variants; loading state; icon button requires a label |
| src/components/layout/layout.test.tsx, src/components/ui/button.test.tsx, src/styles/tokens.test.ts | 13 tests |

### Verification (observed 2026-11-29)
- lint, typecheck, `npm test` 13/13, `next build` (all routes static), Prettier check: clean.
- Browser (computed values, not only screenshots): at 1440×900 sidebar 248px #173B35, header 72px with #DCE5DF border, page padding 32/32/48, h1 Manrope 30/38/700, intro DM Sans 14/20 #5F706B, nav item 44px / radius 8 / 14px 500 #D5E2DC, active #2B5A50 + white + 3px #D6A34A bar, icons 18px stroke 1.75. 1280: 248px; 768: 224px sidebar, 24px padding; 390 and 320: drawer, header 64px, padding 16px, no horizontal scroll. Drawer: modal, focus moves in, Escape closes, focus returns, page scroll locked, link closes it and navigates. No console errors.
- Impeccable critique (dual-agent): 21/28 (Good). Detector: 0 findings. Fixed: header/content misalignment above 1688px, sidebar overflow, outline colour animating with transitions, mobile menu icon alignment, unequal disabled opacity.

### Open questions for the developer
- RESOLVED 2026-11-29 — contract amendments A6 (sidebar/drawer focus ring uses `--color-sidebar-text`, verified 9.19:1 with keyboard focus in the browser) and A7 (header breadcrumb only on detail/edit pages; nothing on top-level pages; account menu on the right) approved and implemented. The breadcrumb itself is built with the doctor-details task.
- **Muted text:** `--color-text-muted` #82908B is 3.09:1 on canvas and 3.33:1 on white, below AA 4.5:1 for normal text. Proposal: use it only for non-essential text ≥ 18px or as decoration, and use `--color-text-secondary` for hints and timestamps.
- `text-surface` is used for white text (no white text token exists); semantically odd but the same value.

### Next exact task
Phase C-1: login screen + auth client (in-memory token, single-flight refresh + Web Locks, startup refresh, 401 retry, logout / logout-all), install TanStack Query and zod at that point.

## 32. Handoff — 2026-11-29 (Frontend Phase C-1: login and authentication)

### Completed
- Login page (`/login`), session restore on load, route gate for the portal, account menu (Log out, Log out of all devices with confirmation), cross-tab sign-out, API client with refresh-and-retry. Decisions ADR-034, ADR-035.
- New files: `src/lib/api/{config,errors,client}.ts`, `src/lib/auth/{session,auth-provider,redirects}.ts(x)`, `src/features/auth/{login-form,require-auth,account-menu}.tsx`, `src/components/ui/{text-field,alert,confirm-dialog}.tsx`, `src/app/(auth)/login/page.tsx`. Changed: root and portal layouts, header, Button (`ref`), globals.css (login/form/dialog width variables), vitest config (test API URL), next.config (ADR-034). Dependency added: `zod`. `.env.local` (gitignored) created from `.env.example`.

### Verification (observed 2026-11-29)
- `npm test` 45/45 (session, API client, redirects, login form, layout, buttons, token conformance); lint, typecheck, build, Prettier clean.
- Live, real backend + Atlas, in the browser pane:
  - signed out → `/doctors` redirects to `/login?next=%2Fdoctors`;
  - wrong password → "Email or password is incorrect.", both fields kept;
  - developer signed in → landed on `/doctors`; nothing in localStorage/sessionStorage, no cookie readable by JS;
  - two reloads → still signed in; backend log shows exactly one refresh per reload (StrictMode double effect shares one request);
  - two tabs loaded simultaneously → both signed in, both refreshes 200, no reuse rejection (Web Lock serialises them);
  - account menu: Enter opens with focus on first item, arrows wrap, Escape closes and returns focus;
  - Log out of all devices → confirm dialog (modal, 560px, focus on Cancel) → all three tabs on `/login`, backend `POST /logout-all 200`;
  - signed out → `/patients` redirects to `/login?next=%2Fpatients`.
- Not exercised live: plain "Log out" (unit-tested; same code path as logout-all's sign-out), access-token expiry mid-session (unit-tested with 401 → refresh → retry).

### Found, not fixed (backend)
- The backend request log prints paths relative to the mounted router (`POST /login`, not `POST /api/v1/auth/login`) because `requestContext` logs `req.path` after routing. Fix: log `req.originalUrl` without the query string.

### Next exact task
Phase C-2: Doctors list (install TanStack Query; table, search, specialization/hospital/date filters, sort, server pagination, loading/empty/error states).
