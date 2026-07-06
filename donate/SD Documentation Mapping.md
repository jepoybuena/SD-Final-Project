# Software Design Documentation Mapping

This document maps the current DonateHub static implementation to the required Software Design (SD) Documentation sections. It uses the existing HTML/CSS codebase as the basis for answers and points out missing implementation areas without modifying the current logic.

---

## 1. Introduction

### SD Requirement
- Background of the study
- Project overview
- Statement of the problem
- Objectives of the study
- Scope and limitations
- Significance of the study

### Existing Implementation
- Static donation platform prototype built with HTML and CSS.
- Provides donor-facing pages for onboarding, login, dashboard, donation selection, deposit workflows, settings, and admin access.
- Uses a simple multi-page navigation model.

### Related Files/Functions
- `index.html`
- `login.html`
- `register.html`
- `dashboard.html`
- `donate.html`
- `deposit.html`
- `settings.html`
- `admin-login.html`
- `admin-menu.html`
- `assets/css/styles.css`

### Explanation of How the Code Satisfies the Requirement
- The codebase demonstrates an application that addresses donation management and donor interaction.
- `index.html` and `login.html` show the entry points for users and the login user flow.
- `dashboard.html` provides the core donor dashboard, illustrating the platform’s main features and user interface.
- `donate.html`, `deposit.html`, `deposit-form.html`, `deposit-review.html`, and `deposit-success.html` capture the donation and wallet workflow.
- `settings.html` and `payment-methods.html` show account management and payment preference functionality.
- `admin-login.html` and `admin-menu.html` provide a separate admin route and management interface.

### Missing Parts
- No backend data persistence is implemented.
- No real authentication or authorization beyond HTML form submissions.
- No explicit “problem statement” text in the code itself; that belongs in documentation.

---

## 2. Review of Related Literature

### SD Requirement
- Related systems (local and foreign)
- Related research papers
- Synthesis

### Existing Implementation
- The code does not directly include literature review content.
- The current system is a static UI prototype and does not reference external systems or research.

### Related Files/Functions
- Not applicable; no direct literature artifacts in code.

### Explanation of How the Code Satisfies the Requirement
- This section is documentation-only and not implemented in code.
- The UI and workflow can be compared to donation platforms like GoFundMe, PayPal Charity, and local donation portals, but those comparisons should be written in the SD documentation.

### Missing Parts
- No local/foreign system comparisons.
- No research-paper references.
- No synthesis text in code.

---

## 3. Feasibility Study

### SD Requirement
- Technical, economic, operational, and schedule feasibility.

### Existing Implementation
- The codebase is a low-resource static prototype built with basic web technologies.
- It demonstrates what can be delivered using only HTML/CSS.

### Related Files/Functions
- `assets/css/styles.css` (technical feasibility for styling)
- HTML pages show low complexity, no server-side logic required.

### Explanation of How the Code Satisfies the Requirement
- Technical feasibility: the platform runs purely in a browser and requires only static web hosting.
- Operational feasibility: the UI flow is straightforward and navigable using standard HTML links and forms.
- Economic feasibility: the implementation uses free fonts and no external libraries beyond plain HTML/CSS, showing cost-effective design.
- Schedule feasibility: multiple pages and a single stylesheet indicate a simple development scope for a prototype.

### Missing Parts
- No explicit cost estimates or Gantt chart.
- No formal hardware or hosting requirements defined in code.

---

## 4. Requirements Analysis

### SD Requirement
- Functional requirements
- Non-functional requirements
- System users and roles

### Existing Implementation
- Functional user flows exist for: registration, login, dashboard access, donation, deposit, payment management, account settings, and admin menu.
- Non-functional design priorities are implied by responsive layout, readable typography, and visual clarity.
- Roles are implied by page segmentation: donor user and admin user.

### Related Files/Functions
- `register.html` (user registration flow)
- `login.html` (user login flow)
- `dashboard.html` (donor dashboard)
- `donate.html` (donation concept selection)
- `deposit.html` (wallet and deposit entry)
- `settings.html` (account preferences)
- `admin-login.html` / `admin-menu.html` (admin role)
- `assets/css/styles.css` (usability, consistency, responsive styling)

### Explanation of How the Code Satisfies the Requirement
- Functional requirements mapping:
  - User Registration: `register.html`
  - User Login: `login.html`
  - Dashboard View: `dashboard.html`
  - Donation Selection: `donate.html`
  - Deposit Workflow: `deposit.html`, `deposit-form.html`, `deposit-review.html`, `deposit-success.html`
  - Account Settings: `settings.html`
  - Payment Methods: `payment-methods.html`
  - Admin Access: `admin-login.html`, `admin-menu.html`
- Non-functional requirements mapping:
  - Usability: clear forms, labels, and panels across all pages.
  - Accessibility: uses standard form controls and semantic HTML structure.
  - Visual consistency: single stylesheet provides a unified theme.
  - Performance: static pages with no scripts are lightweight.
- System users and roles:
  - Donor: interacts with registration, login, dashboard, donations, deposits, and settings.
  - Administrator: enters admin login and uses the admin menu.

### Missing Parts
- No explicit user role definitions or permissions code.
- No backend validation or role enforcement.
- No fully fleshed-out functional requirement document within the code.

---

## 5. Figma Design and Wireframes

### SD Requirement
- UI/UX design principles
- Wireframes for login, dashboard, reports, admin panel, main feature, mobile/desktop views
- Figma prototype screenshots and navigation flow

### Existing Implementation
- The HTML pages serve as the implemented UI screens.
- The code contains a consistent design language across pages and components.

### Related Files/Functions
- `login.html`
- `register.html`
- `dashboard.html`
- `donate.html`
- `deposit.html`
- `settings.html`
- `admin-login.html`
- `admin-menu.html`
- `assets/css/styles.css`

### Explanation of How the Code Satisfies the Requirement
- UI/UX principles:
  - Consistency: same `button`, `panel`, `hero-card`, and typography styles across pages.
  - Navigation: sidebar and top-level page links create a consistent flow.
  - Mobile responsiveness: CSS includes responsive breakpoints for `.app-layout`, `.content`, `.sidebar`, `.admin-layout`, and `.admin-grid`.
- Wireframe mapping:
  - Login Page: `login.html`
  - Dashboard Page: `dashboard.html`
  - Admin Panel: `admin-menu.html`
  - Main Feature Page: `donate.html` and `deposit.html`
  - Mobile View: responsive CSS in `assets/css/styles.css` handles smaller screens.

### Missing Parts
- No Figma design or prototype attachments in the repo.
- No explicit wireframe diagrams are present.

---

## 6. Object-Oriented Design

### SD Requirement
- Class identification, UML class diagram, use case diagram, sequence diagram, activity diagram

### Existing Implementation
- The implementation is static HTML/CSS without object-oriented code.
- UI components and page modules can be described as conceptual objects.

### Related Files/Functions
- `assets/css/styles.css`
- HTML pages as screen modules

### Explanation of How the Code Satisfies the Requirement
- Conceptual class mapping:
  - `User` → represented by registration and login forms.
  - `Donation` → donate page and donation selection controls.
  - `Wallet` → deposit workflow and balance panels.
  - `PaymentMethod` → payment methods page and add method form.
  - `AdminDashboard` → admin menu page and management cards.
- Since the code contains no JavaScript or backend classes, the design section should document these conceptual classes rather than actual classes.

### Missing Parts
- No actual class definitions or UML diagrams in code.
- No sequence/activity diagrams implemented.

---

## 7. Data Modeling

### SD Requirement
- Entity identification, ERD, database schema, data dictionary

### Existing Implementation
- No database models or schema exist in the static implementation.
- Form fields imply entities and data fields.

### Related Files/Functions
- `register.html` (user data fields)
- `login.html` (authentication fields)
- `donate.html` (category and amount)
- `deposit-form.html` (deposit method and transaction fields)
- `payment-methods.html` (payment method metadata)

### Explanation of How the Code Satisfies the Requirement
- Implied entities:
  - User: name, email, phone, password
  - Donation: category, amount
  - Deposit: method, account_name, reference, card details, amount
  - PaymentMethod: type, label, details
- The static forms provide input field names that can be translated into table columns for a real implementation.

### Missing Parts
- No ERD, no database schema file, no SQL or model definitions.

---

## 8. API Design and Integration

### SD Requirement
- API purpose, endpoints, JSON request/response examples, Postman evidence

### Existing Implementation
- No API code exists; the app is a static HTML prototype.
- All forms use HTML form submission with `method="get"` and page navigation.

### Related Files/Functions
- `donate.html`
- `deposit-form.html`
- `deposit-review.html`
- `payment-methods.html`

### Explanation of How the Code Satisfies the Requirement
- The current system uses page-based workflow rather than API integration.
- Form inputs are passed through query strings only for demonstration.

### Missing Parts
- No API endpoints or request/response definitions.
- No backend integration or Postman evidence.

---

## 9. Source Code Documentation

### SD Requirement
- Source code structure, important source code, code explanation, repository link

### Existing Implementation
- The repo is organized as a static website with HTML pages and a shared CSS stylesheet.

### Related Files/Functions
- `assets/css/styles.css`
- All `.html` files in the repo root

### Explanation of How the Code Satisfies the Requirement
- Source code structure:
  - Root contains all page HTML files.
  - `assets/css/styles.css` contains shared visual design and responsive layout.
- Important source code examples:
  - `dashboard.html` contains UI navigation and donor dashboard layout.
  - `donate.html` contains category selection and donation form.
  - `deposit-form.html` and `deposit-review.html` implement the deposit workflow.
  - `admin-menu.html` demonstrates admin UX with sidebar navigation.
- Code explanation:
  - HTML pages define page structure, navigation, and form fields.
  - CSS provides theming, panel styling, button styles, and responsive breakpoints.

### Missing Parts
- No README or repository link in code.
- No in-code comments or documentation blocks.

---

## 10. Data Mining Integration

### SD Requirement
- Data fields, classification rules, clustering/pattern discovery, smart features

### Existing Implementation
- No actual data mining or analytics engine is implemented.
- The admin page contains static analytics-style summary cards.

### Related Files/Functions
- `admin-menu.html` (analytics summary cards)
- `dashboard.html` (balance and activity summary)

### Explanation of How the Code Satisfies the Requirement
- The current implementation is a UI prototype and does not perform data mining.
- The static stats and admin panels imply analytics capability, but no real data processing exists.

### Missing Parts
- No data collection, classification rules, clustering, or smart feature logic.

---

## 11. Data Visualization

### SD Requirement
- Dashboard design, charts required, explanation

### Existing Implementation
- Uses static summary cards and activity items, but no dynamic charts.

### Related Files/Functions
- `dashboard.html`
- `admin-menu.html`

### Explanation of How the Code Satisfies the Requirement
- The dashboard design shows an information hierarchy with stats cards and recent activity.
- The admin dashboard uses badge components for totals and monthly metrics.
- Visual styling creates a consistent analytics page in the UI.

### Missing Parts
- No bar charts, pie charts, line graphs, or SVG chart code.

---

## 12. Software QA and Testing

### SD Requirement
- Testing strategy, test cases, white-box/black-box testing, bug tracking

### Existing Implementation
- No test scripts or QA automation exist.
- The interface is a static prototype.

### Related Files/Functions
- N/A for code-based tests.

### Explanation of How the Code Satisfies the Requirement
- Manual QA can be inferred from the page flows and HTML validation attributes.
- Form fields include HTML validation such as `required`, `type="email"`, `minlength`, and `pattern`, which support basic input validation at the browser level.

### Missing Parts
- No actual test cases, test plan, or bug tracking logs in the repo.

---

## 13. Deployment and Hosting

### SD Requirement
- Deployment platform, live system proof

### Existing Implementation
- The project is a static website that can deploy to any static host.

### Related Files/Functions
- All HTML and CSS files

### Explanation of How the Code Satisfies the Requirement
- Since this is a static HTML/CSS app, it is deployable on platforms like Netlify, Vercel, GitHub Pages, or any web server.
- No server-side requirements exist.

### Missing Parts
- No deployment proof, URL, or hosting configuration included.

---

## 14. Security and Privacy Considerations

### SD Requirement
- User authentication, password security, data privacy, backup/recovery

### Existing Implementation
- Authentication and data storage are not implemented; forms only simulate login and registration.
- Input validation is limited to HTML field types and required attributes.

### Related Files/Functions
- `login.html`
- `register.html`
- `admin-login.html`

### Explanation of How the Code Satisfies the Requirement
- The current system demonstrates form structure for credentials but does not manage secure storage.
- `type="email"`, `type="password"`, and `minlength` provide front-end input constraints.

### Missing Parts
- No actual authentication logic, password hashing, encryption, privacy controls, or backup processes.

---

## 15. Maintenance and Future Enhancements

### SD Requirement
- Future modules, updates, scalability, long-term improvements

### Existing Implementation
- The code is organized so future JavaScript, backend, and API integration can be added on top of existing pages.

### Related Files/Functions
- All `.html` files and `assets/css/styles.css`

### Explanation of How the Code Satisfies the Requirement
- The current static architecture provides a clear UI baseline for future enhancements.
- The page-level navigation and shared stylesheet make it simple to extend with actual backend flows.

### Missing Parts
- No documented maintenance plan in code.

---

## 16. Conclusion

### SD Requirement
- Summarize achievements, business value, future impact

### Existing Implementation
- The current code demonstrates a design prototype for donation management and user workflows.

### Related Files/Functions
- Entire repository

### Explanation of How the Code Satisfies the Requirement
- The system shows a functioning front-end experience for donors and admins in a prototype format.
- It highlights how donors can register, login, donate, deposit, and manage payment methods.

### Missing Parts
- No formal written conclusion is present in code.

---

## References and Appendices

### Existing Implementation
- No references or appendices files are present in the codebase.

### Missing Parts
- No bibliography, external citations, or deployment proof attachments.

---

## Summary of Missing Implementation Areas
- Backend services, database models, API endpoints, data mining, analytics charts.
- Deployment evidence, testing artifacts, UML diagrams, Figma prototypes.
- Actual secure authentication and role-based access control.

This mapping is intentionally based on the existing static implementation and avoids changing the current working code.
