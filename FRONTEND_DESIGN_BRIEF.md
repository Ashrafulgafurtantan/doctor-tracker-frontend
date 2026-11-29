# Doctor Tracker — Frontend Design & Implementation Brief

> **Purpose:** Product-specific frontend brief and operating instructions for Claude Desktop, Claude Code, GPT, and the developer.
>
> **Primary rule:** Do not generate a generic admin dashboard. Design Doctor Tracker as a credible, polished healthcare operations SaaS product. The developer must understand every component and frontend file.

---

## 1. Product context

**Product:** Doctor Tracker  
**Product category:** Healthcare practice / clinical operations administration  
**Primary user:** An authenticated administrator managing doctors and patients  
**Frontend:** Next.js (inspect the existing repository to determine version, router, language, and conventions)  
**Backend:** Separate Node.js + Express API (already being developed separately)  
**Database:** MongoDB, accessed only through the backend API  
**API style:** REST  
**Primary screens:** Login, Dashboard, Doctors, Doctor Details, Patients, Create/Edit forms

### Product promise

Doctor Tracker helps administrators understand and manage the doctor–patient network efficiently. The interface should make important information easy to scan, records easy to find, and routine administrative actions predictable.

This is not a patient-facing medical app, hospital ERP, appointment booking system, or electronic health record. Do not invent features from those products.

## 2. Design objective

Build a visually distinctive, production-quality healthcare operations interface that feels designed for a real product and real administrative workflows.

The UI must be:
- Distinctive without being decorative.
- Professional without feeling sterile.
- Data-rich without feeling crowded.
- Calm and trustworthy without relying on stereotypical medical visuals.
- Consistent across all screens.
- Responsive and accessible.
- Fast to scan and efficient to operate.

### Avoid generic AI dashboard patterns

Do not automatically produce:
- A predictable left sidebar + four identical statistic cards + two generic charts + table layout.
- Purple/blue gradients used merely to make the UI look modern.
- Excessive rounded cards around every element.
- Giant headings that waste valuable dashboard space.
- Random decorative circles, blobs, floating shapes, or meaningless icons.
- Emoji as interface icons.
- Arbitrary chart colors without semantic meaning.
- Placeholder activity feeds or invented analytics.
- A generic template with only the product name changed.
- Fake functionality, dead buttons, or decorative controls that look interactive.

A sidebar is allowed if it is the best navigation choice, but it must be justified by the product's information architecture. The anti-pattern is an unconsidered template, not any particular component.

## 3. Art direction process — mandatory design gate

Before writing application UI code:

1. Inspect the actual frontend repository, package files, existing components, and backend API contract.
2. Identify the actual target users and the main job of each screen.
3. Research visual references from credible healthcare operations products and high-quality SaaS products.
4. Present three materially different art directions.
5. For each direction, specify:
   - Design concept and rationale.
   - Color palette with actual HEX values.
   - Typography choices and font roles.
   - Layout and navigation concept.
   - Table and data visualization treatment.
   - Surface, border, shadow, and radius rules.
   - Interaction and motion principles.
   - Strengths and trade-offs.
6. Recommend one direction and explain why it suits this product.
7. Create a compact design system and ASCII wireframes for the main screens.
8. Critique the proposed system against the anti-pattern list in this document.
9. Wait for developer approval before implementing the complete UI.

Do not ask the developer to choose every tiny styling detail. Bring professional recommendations and explain meaningful trade-offs.

## 4. Recommended initial visual exploration

Starting hypothesis, not a fixed final design:

**Clinical Precision + Editorial Clarity**

The interface could combine:
- A restrained, confident healthcare-oriented palette.
- A distinctive display/heading typeface paired with a highly readable UI typeface.
- Strong information hierarchy and precise alignment.
- Tables that feel purpose-built for operational work.
- Subtle separators and selective surface elevation.
- A small number of meaningful accent colors.
- Charts that communicate actual metrics rather than decorate empty space.

Explore alternatives before accepting this direction. Do not default to familiar AI design aesthetics. Do not choose a palette solely because it is popular.

## 5. Screen-specific design requirements

### 5.1 Login

Purpose: allow an administrator to authenticate quickly and securely.

Include:
- Product identity and a short, meaningful product description.
- Email and password inputs.
- Show/hide password interaction.
- Clear validation and authentication errors.
- Loading and disabled submit states.
- Keyboard accessibility.
- Responsive layout.

Do not add social login, sign-up, password reset, MFA, or SSO unless the backend/product requirements support them.

### 5.2 Dashboard

Purpose: answer quickly: how many doctors and patients are managed, how are patients distributed, and how are key counts changing over time?

Required information:
- Total doctors.
- Total patients.
- Patients per doctor.
- Date-based statistics.

Design requirements:
- Establish a meaningful visual hierarchy.
- Do not make every metric equally prominent.
- Use chart types appropriate to the data.
- Include readable axes, labels, legends, tooltips, and date ranges where relevant.
- Handle zero data and missing data honestly.
- Clearly distinguish loading, empty, and error states.
- Avoid fake recent activity or invented KPIs.
- Avoid unnecessary chart decoration.

### 5.3 Doctors list

Purpose: find and manage a doctor efficiently.

Required information/actions:
- Doctor name.
- Specialization.
- Hospital.
- Phone.
- Email.
- Search.
- Agreed filters, including date-related filtering.
- Server-side pagination.
- Create-doctor action.
- Open doctor details.

Design requirements:
- Make the table/list easy to scan.
- Use a deliberate column hierarchy.
- Keep important actions discoverable.
- Use sensible text truncation with access to complete values.
- Provide empty, no-results, loading, and error states.
- Avoid putting every row action behind multiple clicks.
- Do not implement filters that the backend does not support.

### 5.4 Doctor details

Purpose: understand the selected doctor and manage the patients associated with them.

Include:
- Doctor identity and relevant information.
- Associated patient count only when grounded in API data.
- Associated patient list.
- Add-patient action.
- Clear navigation back to doctors.
- Loading, error, and empty states.

### 5.5 Patients list

Purpose: find, inspect, and maintain patient records.

Include only patient fields confirmed by the agreed data model and API.
- Search.
- Condition/date/doctor filters as supported.
- Server-side pagination.
- Edit and delete actions.
- Clear doctor association where relevant.

Do not invent medical conditions or imply clinical decision support.

### 5.6 Create/edit forms

- Use clear labels and helpful validation messages.
- Group fields according to user tasks.
- Distinguish required and optional fields.
- Preserve user input after recoverable API errors.
- Prevent accidental duplicate submissions.
- Provide success/error feedback.
- Confirm destructive actions.
- Keep forms usable on narrow screens.

## 6. Design system deliverables

Before broad implementation, create and document:

### Color
- Primary brand color.
- Secondary/supporting color.
- Accent color.
- Page background.
- Surface/background levels.
- Primary and secondary text.
- Borders and separators.
- Success, warning, danger, and information colors.
- Chart palette with semantic rules.

Provide HEX values and explain contrast/use. Do not use color alone to communicate status.

### Typography
- Display/heading role.
- Body/UI role.
- Numeric/data role if useful.
- Font weights and type scale.
- Line-height and letter-spacing guidance.

Use fonts that are actually available and can be loaded reliably. Avoid arbitrary font mixing.

### Layout
- Desktop content width.
- Navigation dimensions.
- Page gutters.
- Responsive breakpoints.
- Grid rules.
- Table density.
- Mobile navigation behavior.

### Components
Define visual and interaction rules for:
- Buttons.
- Inputs and selects.
- Search.
- Date filters.
- Tables.
- Pagination.
- Cards and metric blocks.
- Badges/status labels.
- Dropdown menus.
- Dialogs and confirmations.
- Toasts/notifications.
- Loading skeletons.
- Empty states.
- Error states.
- Charts.

### Motion
Use motion to explain state changes and provide feedback. Keep transitions short, purposeful, and respectful of reduced-motion preferences. Avoid animation that delays administrative work.

## 7. Frontend engineering constraints

First inspect the repository and preserve its actual technology choices. Do not replace the framework, router, styling system, or data-fetching library without a documented reason and developer approval.

Rules:
- The frontend communicates with the Express backend through its documented REST API.
- Do not connect directly to MongoDB from the browser.
- Do not invent API endpoints, fields, enums, or response structures.
- Read the backend's actual API contract and Swagger/OpenAPI documentation before integration.
- Keep API calls out of presentational components where practical.
- Separate reusable UI from feature-specific workflows.
- Use server state and local UI state appropriately.
- Avoid unnecessary global state.
- Avoid duplicate fetching and uncontrolled request loops.
- Keep forms typed and validated.
- Handle authentication and token refresh according to the agreed backend contract.
- Never put access tokens or refresh tokens in localStorage.
- Keep secrets out of browser-visible environment variables.
- Ensure the frontend handles expired sessions and failed refresh safely.
- Avoid premature abstraction and overengineering.
- Do not rewrite working backend code to accommodate an invented frontend contract.

## 8. Component and folder architecture

Do not create the final folder tree before inspecting the current repository.

Propose a feature-oriented structure appropriate to the existing Next.js router and codebase. Explain:
- What belongs in app/routes.
- What belongs in feature modules.
- What belongs in shared components.
- Where API clients and typed contracts live.
- Where hooks and utilities live.
- Where design tokens and global styles live.
- Where tests live.

Do not create a wrapper component for every HTML element. Abstraction must reduce duplication or clarify responsibility.

Maintain a frontend file inventory with:
- Path.
- Responsibility.
- Important exports.
- Dependencies.
- Tests.
- Whether the developer understands it.

## 9. API integration contract

Before connecting a screen:
1. Inspect the backend Swagger/OpenAPI document or actual route/controller/service implementation.
2. Confirm method, path, authentication requirement, request shape, response shape, pagination metadata, errors, and filter semantics.
3. Create or update frontend types based on the real contract.
4. Implement the API client.
5. Add loading, empty, success, and failure behavior.
6. Test the complete workflow.

If the backend is incomplete, identify the missing contract and ask for alignment. Do not silently mock production behavior.

Mock data may be used for a clearly identified design prototype, but it must be isolated and replaced by real API integration before the relevant feature is marked complete.

## 10. Responsive and accessibility requirements

Inspect at minimum:
- Wide desktop.
- Typical laptop.
- Tablet.
- Narrow mobile.

Verify:
- Navigation works at each width.
- Tables remain usable.
- Forms fit without horizontal overflow.
- Dialogs fit within the viewport.
- Charts remain readable.
- Text contrast is sufficient.
- Keyboard focus is visible.
- Inputs have labels.
- Buttons have understandable names.
- Status is not conveyed by color alone.
- Reduced-motion preferences are respected.

## 11. Visual QA — mandatory browser feedback loop

Do not consider a screen complete because the code compiles.

For every major screen:
1. Run the actual frontend.
2. Open it in a browser using the available browser automation tool.
3. Inspect desktop and mobile layouts.
4. Capture screenshots.
5. Compare against the approved design system.
6. Identify concrete issues.
7. Fix them.
8. Repeat until acceptance criteria are met.

Check:
- Alignment and spacing consistency.
- Typography hierarchy.
- Density and whitespace.
- Overflow and truncation.
- Hover, focus, active, disabled, and loading states.
- Empty and error states.
- Navigation and functional controls.
- Browser console errors.
- Network/API failures.
- Responsive behavior.

Do not claim browser testing or screenshot inspection occurred unless it actually occurred.

## 12. Implementation workflow

Work one task at a time.

For every task, Claude must provide:

### Before coding
- Task ID and objective.
- User workflow being improved.
- Acceptance criteria.
- Relevant backend contract.
- Files expected to change and why.
- Design decisions.
- Risks and dependencies.

### During coding
- Implement only the approved scope.
- Reuse established tokens and components.
- Avoid unrelated refactoring.
- Keep changes small and understandable.
- Explain important functions and component responsibilities.

### After coding
- List every changed/created file and its responsibility.
- Explain important functions, props, hooks, and data flow.
- Run relevant lint, type checks, tests, and build.
- Report actual command results.
- Inspect the UI in a browser when applicable.
- Update design documentation and task checklist.
- Record any new technical decisions.

Do not move to the next dependent task until the current task is verified and the developer understands it.

## 13. Suggested implementation phases

### FE-00 — Repository and API reconnaissance
- [ ] Inspect frontend repository and package configuration.
- [ ] Identify Next.js version, router, TypeScript status, styling and data-fetching conventions.
- [ ] Inspect backend routes and Swagger/OpenAPI.
- [ ] Identify auth flow and cookie/CORS requirements.
- [ ] List existing components and constraints.
- [ ] Report gaps; do not code UI yet.

### FE-01 — Product and visual research
- [ ] Define user personas and main workflows.
- [ ] Research relevant product references.
- [ ] Present three distinct art directions.
- [ ] Recommend one with rationale.
- [ ] Get developer approval.

### FE-02 — Design system and wireframes
- [ ] Define tokens and typography.
- [ ] Define navigation and layout.
- [ ] Wireframe dashboard.
- [ ] Wireframe doctors list and detail.
- [ ] Wireframe patients list and forms.
- [ ] Define component states.
- [ ] Review anti-pattern checklist.
- [ ] Get developer approval.

### FE-03 — Frontend foundation
- [ ] Implement approved tokens and global styles.
- [ ] Implement application shell and navigation.
- [ ] Implement foundational components.
- [ ] Implement responsive behavior.
- [ ] Add tests for reusable behavior.

### FE-04 — Authentication UI
- [ ] Implement login.
- [ ] Integrate documented login API.
- [ ] Implement access-token memory handling.
- [ ] Implement refresh-cookie flow according to backend contract.
- [ ] Implement logout and expired-session handling.
- [ ] Test concurrent refresh behavior and protected routes.

### FE-05 — Doctors
- [ ] Doctors list, search, filters and pagination.
- [ ] Create doctor form.
- [ ] Doctor details.
- [ ] Associated patients.
- [ ] Add patient workflow.
- [ ] Empty/error/loading states.
- [ ] Browser QA.

### FE-06 — Patients
- [ ] Patient list, search, filters and pagination.
- [ ] Edit patient form.
- [ ] Delete confirmation.
- [ ] Doctor association.
- [ ] Empty/error/loading states.
- [ ] Browser QA.

### FE-07 — Dashboard
- [ ] Integrate summary metrics.
- [ ] Integrate patients-per-doctor data.
- [ ] Integrate date-based statistics.
- [ ] Implement meaningful charts.
- [ ] Verify chart data against API.
- [ ] Browser QA.

### FE-08 — Final quality
- [ ] Desktop/tablet/mobile review.
- [ ] Accessibility review.
- [ ] Browser console and network review.
- [ ] Test all critical workflows.
- [ ] Production build.
- [ ] Capture submission screenshots.
- [ ] Update README and file inventory.

## 14. Claude Desktop starting prompt

Paste this prompt after adding this document to the frontend repository or attaching it to the Claude conversation:

> Act as the Product Designer and Senior Frontend Engineer responsible for Doctor Tracker.
>
> Read `PROJECT_CONTEXT.md` and this `FRONTEND_DESIGN_BRIEF.md` completely. Inspect the actual frontend repository and the backend API implementation/Swagger before making assumptions.
>
> I explicitly do NOT want a generic AI-generated dashboard or a one-shot CRUD template. Follow the mandatory design gate in this document.
>
> For your first task, perform FE-00 only. Inspect the codebase, identify the exact framework/router/libraries and current implementation state, inspect the backend API contract, and report the frontend constraints and unknowns. Do not modify files yet.
>
> After FE-00, move to FE-01: research and present three genuinely different visual directions for this healthcare operations product. Include concrete palette HEX values, typography, navigation/layout concepts, table treatment, chart treatment, and trade-offs. Recommend one direction.
>
> Do not implement the full frontend until I approve the visual direction and design system.
>
> During implementation, work one small task at a time. Explain every file, component, hook, API call and important function. Use real browser testing and screenshots where available. Do not claim tests or visual checks passed unless you actually ran them.
>
> My goal is a professional product and complete understanding of every file—not the fastest code generation.

## 15. Definition of frontend done

A screen is done only when:
- It meets the approved visual direction.
- It uses the shared design tokens.
- Its data comes from the actual backend contract.
- All interactive controls work.
- Loading, empty, error, and success states exist where relevant.
- It works at desktop and mobile sizes.
- Relevant automated tests pass.
- Browser inspection has been performed when available.
- Changed files and important logic have been explained to the developer.

The frontend is submission-ready only when all required product workflows work end-to-end, the UI is visually coherent, the application builds from a clean checkout, and screenshots/documentation are ready.
