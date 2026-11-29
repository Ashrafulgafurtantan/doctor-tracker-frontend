# Doctor Tracker — Frontend Design & Implementation Contract

**Status:** Binding specification  
**Product:** Doctor Tracker  
**Audience:** Claude Desktop working in the existing frontend repository  
**Design intent:** A distinctive, calm, premium clinical-operations product — not a generic AI dashboard.

---

## 0. Instruction priority

This document is the design source of truth. The installed `impeccable` and `taste-skill` skills are tools to improve execution and critique; they are **not permission to replace, reinterpret, or randomly vary the decisions below**.

When instructions conflict, follow this order:

1. Existing project requirements and actual backend/API contract
2. This document's explicit design tokens and component rules
3. Existing repository conventions that do not conflict with items 1–2
4. Skill recommendations
5. Your own judgement

Do not invent product requirements, patient fields, doctor fields, dashboard metrics, API endpoints, or workflows. If the assignment, backend, Swagger document, or existing code does not establish something, report it as **unknown** and ask one focused question. Do not fill the gap with a plausible guess.

**Do not start implementation immediately.** First inspect the repository and backend contract, then report findings and the proposed file-level plan. Do not modify files until the user approves the plan.

---

## 1. Product and visual direction

### Product definition

Doctor Tracker is a healthcare practice-administration application. Its primary user is an administrator who manages doctors and patients and needs to find records, understand their status, and complete routine administrative tasks efficiently.

The interface should communicate:

- Trust and operational clarity
- Precision without looking sterile
- Calm confidence rather than hospital-emergency visual language
- High information density with clear hierarchy
- A mature, carefully art-directed SaaS product

### Fixed art direction

Use this direction exactly:

**“Clinical Precision / Editorial Clarity”**

The visual character is a warm off-white workspace, deep evergreen navigation and actions, crisp white data surfaces, restrained amber emphasis, strong typographic hierarchy, and precise table alignment.

Do not present alternative design directions. Do not ask the AI to choose a palette, font, radius, spacing scale, or component style. They are all fixed below.

### Explicitly prohibited

Do not use:

- Purple, violet, indigo, or blue-purple gradients
- Gradient backgrounds, gradient text, glassmorphism, or neon accents
- A generic dashboard made from four identical KPI cards followed by arbitrary charts
- Huge decorative illustrations, floating blobs, glowing effects, or random abstract shapes
- Emoji as interface icons
- Random icon libraries mixed together
- Excessive pill-shaped buttons or fully rounded cards
- A card inside every card
- Large empty hero sections on authenticated admin screens
- Fake charts, fake activity, fake patient/doctor records, or invented metrics
- Placeholder text such as “Lorem ipsum”, “John Doe”, or “Acme Inc.”
- Decorative charts that do not answer a real operational question
- Random changes to the design tokens between pages
- Unrequested animations, parallax, animated counters, or page-transition effects

Use icons only when they improve recognition. Use the icon library already installed in the repository. If none exists, ask before adding one. Use one consistent icon family and a consistent 1.75px stroke weight.

---

## 2. Fixed design tokens

Implement these as central design tokens (CSS variables or the project's existing token mechanism). Do not scatter raw hex values through components. Do not create alternate shades unless a token below explicitly defines one.

### 2.1 Color palette

| Token | Exact value | Usage |
|---|---:|---|
| `--color-canvas` | `#F5F7F4` | Main application background |
| `--color-surface` | `#FFFFFF` | Tables, forms, menus, dialogs |
| `--color-surface-subtle` | `#EEF2EE` | Quiet inset areas and selected neutral rows |
| `--color-sidebar` | `#173B35` | Primary sidebar background |
| `--color-sidebar-hover` | `#214A43` | Sidebar hover |
| `--color-sidebar-active` | `#2B5A50` | Active navigation background |
| `--color-text` | `#172B27` | Main text and headings |
| `--color-text-secondary` | `#5F706B` | Supporting text |
| `--color-text-muted` | `#82908B` | Hints, timestamps, tertiary labels |
| `--color-border` | `#DCE5DF` | Standard borders and dividers |
| `--color-border-strong` | `#C7D4CC` | Focused grouping and stronger separators |
| `--color-primary` | `#176B5B` | Primary actions and links |
| `--color-primary-hover` | `#125648` | Primary action hover |
| `--color-primary-soft` | `#E7F1ED` | Selected states and subtle primary backgrounds |
| `--color-accent` | `#D6A34A` | Small, intentional emphasis only |
| `--color-accent-soft` | `#F8F0DF` | Accent background |
| `--color-success` | `#287A58` | Success states |
| `--color-success-soft` | `#E8F3EC` | Success background |
| `--color-warning` | `#A96E1B` | Warning states |
| `--color-warning-soft` | `#FBF2E2` | Warning background |
| `--color-danger` | `#B54747` | Destructive actions and errors |
| `--color-danger-soft` | `#F9EAEA` | Error background |
| `--color-info` | `#386A82` | Informational states |
| `--color-info-soft` | `#EAF1F5` | Informational background |
| `--color-overlay` | `rgba(17, 35, 30, 0.42)` | Modal overlay |

Rules:

- Evergreen is the primary brand color. Do not substitute blue.
- Amber is an accent, not a second primary color. Use it sparingly.
- Status colors must always be accompanied by text or an icon; never communicate status through color alone.
- Body text must meet WCAG AA contrast against its background.
- Do not use the accent color for large surfaces or long text.

### 2.2 Typography

Use these exact font families:

- **Headings and display:** `Manrope`
- **Body, labels, controls, and tables:** `DM Sans`
- **Numeric identifiers and tabular data where alignment matters:** `IBM Plex Mono`

Load them using the repository's existing font-loading approach. For Next.js, prefer `next/font/google` if network/build policy permits; otherwise use the project's established local-font method. Do not add a font-loading dependency.

Fallback stacks:

```css
--font-heading: "Manrope", ui-sans-serif, system-ui, sans-serif;
--font-body: "DM Sans", ui-sans-serif, system-ui, sans-serif;
--font-mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, monospace;
```

Fixed type scale:

| Token | Size | Line height | Weight | Usage |
|---|---:|---:|---:|---|
| `--text-xs` | `12px` | `16px` | `500` | Helper text, compact metadata |
| `--text-sm` | `14px` | `20px` | `400` | Table cells, secondary labels |
| `--text-md` | `16px` | `24px` | `400` | Default body text |
| `--text-lg` | `18px` | `28px` | `500` | Section introductions |
| `--text-xl` | `20px` | `28px` | `600` | Card and panel headings |
| `--text-2xl` | `24px` | `32px` | `650` | Page section heading |
| `--text-3xl` | `30px` | `38px` | `700` | Page title |
| `--text-4xl` | `36px` | `44px` | `700` | Login title or one key dashboard figure |

Typography rules:

- Use Manrope for page titles and major section headings only.
- Use DM Sans for all normal UI text, buttons, fields, tables, navigation, and helper text.
- Use IBM Plex Mono only for IDs, reference codes, and numeric columns where tabular alignment materially helps.
- Do not use font weights below `400` or above `700`.
- Do not use all-caps for page titles. Small overline labels may use `12px`, weight `600`, letter spacing `0.08em`.
- Do not make every label bold.
- Use tabular numerals for counts, dates, and amounts where supported.
- Do not introduce additional font families.

### 2.3 Spacing scale

Use an 8px base rhythm. The only permitted spacing values are:

`4px, 8px, 12px, 16px, 20px, 24px, 32px, 40px, 48px, 64px, 80px`

Token mapping:

| Token | Value |
|---|---:|
| `--space-1` | `4px` |
| `--space-2` | `8px` |
| `--space-3` | `12px` |
| `--space-4` | `16px` |
| `--space-5` | `20px` |
| `--space-6` | `24px` |
| `--space-8` | `32px` |
| `--space-10` | `40px` |
| `--space-12` | `48px` |
| `--space-16` | `64px` |
| `--space-20` | `80px` |

Do not use arbitrary values such as 13px, 18px, 27px, or 37px. If a layout does not fit, adjust its structure using this scale rather than inventing a new value.

### 2.4 Layout dimensions

Desktop reference viewport: **1440 × 900**.

| Element | Exact desktop value |
|---|---:|
| Sidebar width | `248px` |
| Top header height | `72px` |
| Main content max width | `1440px` |
| Main content horizontal padding | `32px` |
| Main content top padding | `32px` |
| Main content bottom padding | `48px` |
| Page section vertical gap | `32px` |
| Standard grid gap | `24px` |
| Compact grid gap | `16px` |
| Form max width | `720px` |
| Login panel max width | `440px` |
| Table cell horizontal padding | `16px` |
| Table cell vertical padding | `14px` |

Responsive rules:

- `>= 1280px`: 248px sidebar; 32px page padding.
- `768px–1279px`: 224px sidebar; 24px page padding.
- `< 768px`: sidebar becomes a drawer; 16px page padding; header remains 64px high.
- `< 480px`: page padding remains 16px; multi-column forms become one column; primary actions may become full width.
- Never solve mobile overflow by shrinking text below the typography scale. Reflow, wrap, or provide intentional horizontal table scrolling.

### 2.5 Borders, radii, and shadows

Borders:

| Token | Exact value |
|---|---|
| Standard | `1px solid #DCE5DF` |
| Strong | `1px solid #C7D4CC` |
| Focus | `2px solid #176B5B` |
| Error | `1px solid #B54747` |

Corner radii:

| Token | Value | Usage |
|---|---:|---|
| `--radius-sm` | `6px` | Badges, compact controls |
| `--radius-md` | `10px` | Inputs, buttons, dropdowns |
| `--radius-lg` | `14px` | Cards, panels, dialogs |
| `--radius-xl` | `18px` | Login container only |
| `--radius-pill` | `999px` | Status badges only |

Do not use 24px+ rounded cards. Do not make every control pill-shaped.

Shadows:

```css
--shadow-card: 0 1px 2px rgba(23, 43, 39, 0.04),
               0 4px 12px rgba(23, 43, 39, 0.04);

--shadow-dropdown: 0 8px 24px rgba(23, 43, 39, 0.12);

--shadow-dialog: 0 20px 60px rgba(17, 35, 30, 0.18);
```

Use the card shadow only when separation from the canvas is needed. Most cards should rely on a border, not a heavy shadow. Never use glowing shadows.

### 2.6 Component dimensions

| Component | Exact specification |
|---|---|
| Primary button | Height `44px`, horizontal padding `16px`, radius `10px` |
| Secondary button | Height `44px`, horizontal padding `16px`, radius `10px` |
| Compact button | Height `36px`, horizontal padding `12px`, radius `8px` |
| Text input | Height `44px`, horizontal padding `12px`, radius `10px` |
| Select | Height `44px`, horizontal padding `12px`, radius `10px` |
| Search field | Height `44px`, radius `10px` |
| Textarea | Minimum height `112px`, padding `12px`, radius `10px` |
| Table header | Minimum height `44px` |
| Table row | Minimum height `56px` |
| Status badge | Minimum height `24px`, horizontal padding `8px`, radius `999px` |
| Avatar | `36px` standard, `40px` profile |
| Icon button | `36 × 36px`, radius `8px` |
| Dialog | Maximum width `560px`, radius `14px` |
| Tooltip | Maximum width `240px` |

Button typography: `14px`, weight `600`, line height `20px`.

Input typography: `14px`, weight `400`, line height `20px`.

Labels: `14px`, weight `600`, line height `20px`; helper/error text: `12px`, line height `16px`.

### 2.7 Motion

Keep motion functional and restrained:

- Hover/focus color transition: `150ms ease`
- Dropdown/dialog opacity and transform: `180ms ease-out`
- Use a maximum `4px` vertical translate for entering overlays.
- Do not animate page content on every navigation.
- Respect `prefers-reduced-motion`.
- No spring/bounce effects, animated counters, or decorative loops.

---

### 2.8 Approved amendments (2026-11-29)

Approved by the developer after Phase A reconnaissance. They resolve gaps inside this document; no existing value changes.

| # | Gap | Resolution |
|---|---|---|
| A1 | Compact button, icon button and navigation item specify an `8px` radius that is not in the radius table | Add `--radius-control: 8px`, used only by those three components |
| A2 | Header is `72px` on desktop, but the `< 768px` rule says it "remains 64px" | Header is `72px` at `>= 768px` and `64px` below `768px` |
| A3 | Table cell vertical padding `14px` is not on the spacing scale | Keep `14px` as a documented table-only exception |
| A4 | Sidebar default text `#D5E2DC` has no token | Add `--color-sidebar-text: #D5E2DC` |
| A5 | Toasts are mentioned in the brief but have no specification here | No toast component: success and error feedback is shown inline, next to the action |
| A6 | The focus token (`2px solid #176B5B`) measures 1.92:1 on the sidebar and 1.23:1 on the active navigation item; WCAG non-text contrast needs 3:1 | On the sidebar and the mobile drawer only, the focus outline colour is `--color-sidebar-text` `#D5E2DC` (9.19:1). Shape stays `2px solid`. Everywhere else the focus token is unchanged |
| A7 | The header's left side repeated the page title shown directly below it | Header left shows a breadcrumb only on detail and edit pages (e.g. Doctors › Dr. name); top-level pages show nothing there, the page `h1` carries the title. Header right holds the account menu |

## 3. Application shell

### Desktop shell

- Fixed left sidebar: `248px` wide, full viewport height, background `#173B35`.
- Header: `72px` high, white background, bottom border `#DCE5DF`.
- Main canvas: `#F5F7F4`.
- Sidebar contains the product wordmark, primary navigation, and bottom-aligned account area.
- Main content uses the dimensions defined in Section 2.4.

### Sidebar

Navigation order:

1. Dashboard
2. Doctors
3. Patients

Do not add navigation items for appointments, billing, prescriptions, analytics, settings, or other modules unless they exist in the actual assignment and backend.

Sidebar details:

- Horizontal padding: `16px`.
- Wordmark area height: `72px`.
- Navigation top margin: `24px`.
- Navigation item height: `44px`.
- Navigation item radius: `8px`.
- Navigation item horizontal padding: `12px`.
- Icon size: `18px`.
- Icon-to-label gap: `12px`.
- Item text: `14px`, weight `500`.
- Default text/icon: `#D5E2DC`.
- Hover background: `#214A43`.
- Active background: `#2B5A50`.
- Active text/icon: `#FFFFFF`.
- Active state uses a `3px` left indicator in `#D6A34A`; do not use a gradient.

### Header

- Left: current page title or breadcrumb, depending on existing route structure.
- Right: only real, required controls (for example, user menu and logout).
- Header horizontal padding: `32px` desktop, `16px` mobile.
- Do not add notification, help, search, or settings icons unless those actions actually exist.

---

## 4. Screen specifications

Build only the screens required by the assignment and supported by the backend. The descriptions below define presentation, not permission to invent data.

### 4.1 Login

- Background: `#F5F7F4`.
- Centered white panel, maximum width `440px`.
- Panel padding: `40px`.
- Panel radius: `18px`.
- Panel border: standard border.
- Panel shadow: `--shadow-card`.
- Product title: Manrope, `30px`, weight `700`, line height `38px`.
- Supporting text: DM Sans, `14px`, line height `20px`, color `#5F706B`.
- Form fields use the exact input dimensions in Section 2.6.
- Primary submit button spans the panel width.
- Do not add social login, SSO, remember-me, password-reset, or registration flows unless supported by the requirements/API.
- Show real validation and server errors; never display a fake successful login.

### 4.2 Dashboard

The dashboard must answer useful administrative questions using real backend data.

- Page title: `30px` Manrope, weight `700`.
- Introductory line: `14px` DM Sans, color `#5F706B`.
- Use a maximum of **three** summary metrics, and only if the API provides the data and the metrics are meaningful.
- Summary metric panels: white, `14px` radius, standard border, `24px` padding.
- Metric label: `14px`, color `#5F706B`.
- Metric value: `30px` Manrope, weight `700`.
- Do not invent trends, percentages, comparisons, targets, or charts.
- If there is no meaningful dashboard endpoint/data, show a useful operational overview with links to Doctors and Patients rather than fabricated analytics.
- Do not render empty chart containers.

### 4.3 Doctors list

- Page title and supporting description at the top.
- Primary action: `Add doctor`, only if create functionality exists.
- Search input: `320px` desktop width, `44px` height.
- Filters only for fields supported by the backend.
- Table columns must be based on the actual API/data contract. The expected candidate fields are name, specialization, hospital, phone, and email; confirm each exists before rendering it.
- Table background: white.
- Table border: standard.
- Header background: `#EEF2EE`.
- Header text: `12px`, weight `600`, color `#5F706B`.
- Row minimum height: `56px`.
- Cell padding: `16px` horizontal, `14px` vertical.
- Name: `14px`, weight `600`, color `#172B27`.
- Secondary values: `14px`, color `#5F706B`.
- Row hover: `#F5F7F4`.
- Actions: use a visible, accessible action button/menu; do not rely on hover-only controls.
- Include loading, empty, error, and populated states.
- Pagination must reflect the real API behavior. Do not fake client-side pagination if the backend does not support it.

### 4.4 Doctor details

- Use a clear page heading with doctor name and supported actions.
- Group related information into a maximum of three information sections.
- Use a two-column layout on desktop only when content benefits from it; one column on mobile.
- Do not invent biography, availability, appointment history, ratings, or performance data.
- Use the same typography, borders, and spacing tokens as the list screen.

### 4.5 Patients list

- Follow the Doctors list layout and table rules.
- Patient columns and filters must come exclusively from the assignment and actual API contract.
- Do not assume or create clinical fields such as diagnosis, blood group, medications, allergies, or medical history unless they are explicitly part of the required product.
- Treat patient information as sensitive: do not expose more information in list rows than the task requires.
- Include loading, empty, error, and populated states.

### 4.6 Create/edit forms

- Form maximum width: `720px`.
- Use a white panel with standard border, `14px` radius, and `24px` padding.
- Desktop: two columns only for logically paired, short fields. Long text fields occupy the full width.
- Mobile: one column.
- Label sits above the field with `8px` gap.
- Field-to-field vertical gap: `20px`.
- Section-to-section vertical gap: `32px`.
- Required indicator: text/asterisk in danger color, with accessible required semantics.
- Validation message appears directly below its field with `4px` top gap.
- Save and Cancel actions appear at the bottom, with `12px` gap.
- Disable duplicate submissions while saving.
- Confirm destructive actions.
- Never silently discard unsaved changes.
- Only include fields defined by the assignment and API.

---

## 5. Data, API, and state rules

1. Read the existing backend implementation and Swagger/OpenAPI specification before connecting screens.
2. Treat the backend API contract as the source of truth for fields, validation, pagination, sorting, filtering, and error shapes.
3. Do not connect the browser directly to MongoDB.
4. Do not invent endpoints, request properties, response properties, enum values, or sample data.
5. Do not silently rename backend fields in a way that hides contract mismatches. Use explicit mapping functions where needed.
6. Keep API calls in a dedicated service/API layer; do not scatter raw `fetch` calls throughout page components.
7. Handle loading, empty, success, validation-error, unauthorized, forbidden, network-error, and server-error states.
8. Use the project's existing state-management and data-fetching conventions unless there is a concrete defect.
9. Do not add Redux, Zustand, TanStack Query, or another state library without first explaining why the existing solution is insufficient and obtaining approval.
10. Do not store access tokens or refresh tokens in `localStorage` or `sessionStorage`.
11. Follow the backend's agreed authentication contract. Refresh tokens must remain in Secure, HttpOnly cookies; never read them from browser JavaScript.
12. Do not log tokens, passwords, patient details, or other sensitive data.
13. Never place secrets in frontend environment variables prefixed for browser exposure.
14. Use environment variables for API base URLs; document the required variable names without including secrets.

---

## 6. Frontend engineering rules

- Inspect `package.json`, lockfile, source tree, routing, styling, component library, linting, TypeScript configuration, and existing patterns before proposing changes.
- Preserve the existing framework, router, package manager, and conventions unless the user explicitly approves a migration.
- Use TypeScript if the existing project uses it. Do not convert the project between JavaScript and TypeScript without approval.
- Prefer small, composable components over giant page components.
- Avoid premature abstraction. Do not create a design-system framework inside the app.
- Centralize tokens and reusable primitives.
- Keep business/data logic out of presentational components where practical.
- Use semantic HTML and accessible labels.
- Every interactive control must work. Do not create decorative buttons.
- No `any` types unless unavoidable and documented.
- No swallowed exceptions or empty catch blocks.
- Do not suppress lint/type errors to make the build pass.
- Do not add packages for functionality that can be implemented cleanly with the current stack.
- Before adding any dependency, report its purpose, bundle/runtime impact, and why existing dependencies are insufficient; wait for approval.
- Do not rewrite unrelated files or reformat the whole repository.
- Keep diffs focused on the current task.

### Suggested component boundaries

Adapt these to the existing repository rather than forcing a folder restructure:

- `app` / route pages: route composition only
- `components/layout`: sidebar, header, app shell
- `components/ui`: button, input, select, badge, dialog, table primitives
- `features/doctors`: doctor-specific pages, forms, components, hooks, API functions, types
- `features/patients`: patient-specific pages, forms, components, hooks, API functions, types
- `features/dashboard`: dashboard-specific view and data mapping
- `lib/api`: API client and shared error handling
- `lib/auth`: frontend auth coordination, following the backend contract
- `styles` or existing global stylesheet: design tokens and global rules
- `types`: only genuinely shared types

Do not create empty folders or speculative modules.

---

## 7. Accessibility and responsive quality

- Meet WCAG 2.2 AA for contrast and keyboard interaction where applicable.
- All inputs must have programmatic labels.
- All icon-only buttons must have accessible names.
- Visible keyboard focus must use the fixed focus token.
- Do not use color as the only signal for status or validation.
- Dialogs must manage focus correctly and close with Escape when appropriate.
- Tables must have semantic headers.
- At 320px viewport width, forms and primary actions must remain usable.
- Test at these exact viewport sizes:
  - Desktop: `1440 × 900`
  - Laptop: `1280 × 800`
  - Tablet: `768 × 1024`
  - Mobile: `390 × 844`
  - Small mobile: `320 × 720`

---

## 8. Mandatory workflow for Claude

### Phase A — Repository and API reconnaissance (no code changes)

Inspect:

- Frontend repository structure
- `package.json` and lockfile
- Framework and exact versions
- Router and route conventions
- Styling solution and existing components
- Current pages and assets
- Backend routes/controllers/services/models
- Swagger/OpenAPI documentation
- Authentication and refresh-token contract
- Available scripts for lint, typecheck, test, and build

Then report:

1. What is already implemented
2. What is missing for the required UI
3. Confirmed API endpoints and fields
4. Unknowns or contract mismatches
5. Existing dependencies that can be reused
6. Proposed files to create or modify, with a one-line reason for each
7. Risks and questions

Do not modify files in this phase.

### Phase B — Design-token and shell implementation

After approval:

1. Implement only the exact tokens in this document.
2. Implement the application shell and responsive sidebar/header.
3. Implement reusable primitives required by the first screen.
4. Run lint, typecheck, and build.
5. Show screenshots at the specified desktop and mobile sizes.
6. Compare the implementation against this document and correct deviations.

Do not implement all feature pages in this phase.

### Phase C — Feature implementation

Implement in this order, one task at a time:

1. Login and authentication UI
2. Doctors list
3. Doctor create/edit/details (only supported operations)
4. Patients list
5. Patient create/edit/details (only supported operations)
6. Dashboard using confirmed backend data
7. Final responsive and accessibility pass

Before each task, state:

- Exact files to be created/modified
- API endpoints and types being used
- Components being reused
- Acceptance criteria

After each task:

- Explain each changed file and its responsibility.
- Explain important functions and state transitions.
- Run relevant tests, lint, typecheck, and build.
- Report failures honestly.
- Wait for approval before moving to the next task.

### Phase D — Visual QA

Use the available browser automation tool (Playwright if configured) to:

1. Start the actual frontend and backend.
2. Navigate through the real user flows.
3. Capture screenshots at all five viewport sizes.
4. Check overflow, alignment, typography, contrast, empty states, errors, and loading states.
5. Check that every visible action works.
6. Fix visual defects and repeat the screenshots.
7. Report what was actually tested. Never claim a browser test or screenshot was completed if it was not.

---

## 9. Design review checklist

Before calling a screen complete, verify every item:

- [ ] Uses the exact fixed palette
- [ ] Uses Manrope, DM Sans, and IBM Plex Mono only in their assigned roles
- [ ] Uses the exact type scale and weights
- [ ] Uses only the approved spacing scale
- [ ] Uses the specified layout dimensions at the target viewport
- [ ] Uses only the approved border, radius, and shadow tokens
- [ ] Has consistent button, input, table, and badge dimensions
- [ ] Does not contain invented data, metrics, fields, or actions
- [ ] Has loading, empty, error, and success states where relevant
- [ ] Works at desktop, tablet, and mobile sizes
- [ ] Supports keyboard use and visible focus
- [ ] Has no dead buttons or fake interactions
- [ ] Has no unnecessary dependencies
- [ ] Passes lint, typecheck, tests, and production build
- [ ] Has been visually checked in a real browser

---

## 10. Change-control rule

You are not authorized to alter this specification on your own.

If a token or layout value appears unsuitable:

1. Do not silently change it.
2. Identify the exact value and the concrete problem it causes.
3. Show the smallest proposed change.
4. Explain the effect on consistency, accessibility, and responsive behavior.
5. Wait for explicit user approval.
6. If approved, update this document first, then update the implementation.

Do not make a new design decision just because a skill suggests it. Do not vary the design from screen to screen.

---

# Claude Desktop — Initial instruction prompt

Paste this prompt after adding this document to the frontend repository:

```text
Act as the Senior Frontend Engineer and Design Systems Engineer responsible for implementing the Doctor Tracker frontend.

Read these files before doing anything:
1. PROJECT_CONTEXT.md
2. FRONTEND_DESIGN_BRIEF.md
3. DOCTOR_TRACKER_FRONTEND_CONTRACT.md (this document)

Also inspect the actual frontend repository and backend implementation. The repository and API are the source of truth for what is already built and which fields/endpoints exist.

I have installed the `impeccable` and `taste-skill` skills. Use them to critique quality and execution, but this contract overrides any skill recommendation that conflicts with its explicit values. Do not ask the skills to choose a visual direction. The visual direction, fonts, palette, spacing, dimensions, borders, radii, shadows, and component sizes are already selected.

NON-NEGOTIABLE RULES:
- Do not generate a generic AI dashboard.
- Do not invent requirements, data, metrics, fields, endpoints, or interactions.
- Do not change any design token or introduce a new font, color, spacing, radius, shadow, or component dimension.
- Do not add a dependency without explaining why and receiving my approval.
- Do not refactor unrelated code.
- Do not write code before completing the reconnaissance phase.
- Do not implement multiple feature phases in one task.
- Explain every file you create or modify and every important function.
- Use the real backend API; never connect the browser directly to MongoDB.
- Do not store authentication tokens in localStorage or sessionStorage.
- Do not claim tests or browser checks passed unless you actually ran them.

YOUR FIRST TASK IS PHASE A ONLY:
1. Inspect the frontend repository and report the exact framework/version, router, styling system, package manager, existing dependencies, current routes, and current components.
2. Inspect the backend routes, models, validation, Swagger/OpenAPI, and authentication/refresh-token behavior.
3. Build a confirmed frontend-to-backend API mapping. Mark anything not proven by source code or Swagger as UNKNOWN.
4. Identify which screens and fields are genuinely required and supported.
5. Propose a focused file-by-file implementation plan.
6. List risks, missing information, and questions that block implementation.

Do not create, edit, delete, install, or format any files during Phase A. Do not start designing alternative concepts. Do not ask me to choose colors or fonts.

At the end, stop and wait for my approval. I will review your findings before authorizing Phase B.
```

---

## 11. Definition of done

The frontend is complete only when the required screens use the real API, all important states are implemented, the fixed design contract is followed consistently, the application works at the specified viewport sizes, accessibility basics are covered, and lint/typecheck/tests/build pass.

A visually attractive screenshot alone is not completion. A working application that ignores the design contract is not completion either.
