# DonateHub Software Design Documentation Answers

This document answers the SD Documentation requirements using the existing DonateHub HTML/CSS codebase. It maps the current implementation to each required section and explains how the system satisfies the documented requirements.

---

## APPROVAL SHEET

This Final Project Documentation entitled:

**DonateHub: Static Donation Platform Prototype**

Prepared and submitted by:

In partial fulfillment of the requirements for the subject **Software Design**, has been examined and is hereby recommended for acceptance and approval.

Approved by:

Instructor:

Date: __________________________

---

## ACKNOWLEDGEMENT

I acknowledge the guidance of my instructor, the support of my school, and the encouragement of my family while developing and documenting this DonateHub prototype. I also acknowledge the value of peer review and the resources that helped me prepare this documentation.

---

## ABSTRACT

### Problem

Many small donation portals and fundraising systems lack a simple, user-friendly interface for donors and administrators. Existing manual or legacy systems often require backend infrastructure, which can delay deployment and make early validation difficult.

### Proposed Solution

DonateHub is a static, browser-based prototype designed to represent a donation platform with a donor dashboard, donation workflow, wallet deposit process, account settings, and an administrative interface. The implementation uses only HTML and CSS to demonstrate the app structure and user interactions.

### Technologies Used

- HTML5
- CSS3
- Google Fonts (`Outfit`)

### Expected Outcome

The expected outcome is a validated user interface prototype that demonstrates:

- account registration/login flows
- donation and deposit workflows
- a donor dashboard with navigation
- payment method management
- an admin access route with management dashboard elements

### Importance of the System

DonateHub provides a clear, visual prototype for donation software. It allows stakeholders to review UI design, page flow, and user roles before backend and API development begins.

---

## TABLE OF CONTENTS

1. Introduction
2. Review of Related Literature
3. Feasibility Study
4. Requirements Analysis
5. Figma Design and Wireframes
6. Object-Oriented Design
7. Data Modeling
8. API Design and Integration
9. Source Code Documentation
10. Data Mining Integration
11. Data Visualization
12. Software QA and Testing
13. Deployment and Hosting
14. Security and Privacy Considerations
15. Maintenance and Future Enhancement Plan
16. Conclusion
17. References
18. Appendices

---

# CHAPTER 1: INTRODUCTION

## 1.1 Background of the Study

DonateHub addresses the need for a donation management interface that is easy to evaluate using a prototype before implementing backend services. The current system is static and ideal for visualizing donation-related workflows without server dependencies.

The existing implementation demonstrates a simpler alternative to manually managed donation forms by providing page-based navigation through registration, login, donations, wallet deposits, and administration.

## 1.2 Project Overview

DonateHub is a static donation platform prototype built entirely with HTML and CSS. It includes the following main features:

- landing page and register/login pages
- donor dashboard with quick actions
- donation selection page with category options
- deposit workflow with deposit form, preview, and confirmation
- payment method management pages
- settings and account details page
- admin login page and admin dashboard

Users involved:

- donor users who register, log in, donate, deposit, and manage settings
- administrators who access the admin route and review the admin dashboard

Core purpose:

- to provide a well-designed interface for donation management
- to validate navigation and UX flow before backend implementation

## 1.3 Statement of the Problem

Current systems often require back-end logic that can be slow to prototype. DonateHub fills the gap by providing a static UI prototype that demonstrates the donation app flow.

Operational challenges addressed include:

- lack of early-stage UI validation for donation systems
- need for a consistent donor onboarding and donation workflow
- need for an admin interface concept alongside a donor dashboard

## 1.4 Objectives of the Study

### General Objective

To design and demonstrate a donation platform prototype that showcases the donor and admin workflows using only HTML and CSS.

### Specific Objectives

1. Create a responsive donor login and registration flow.
2. Build a donor dashboard with quick access to donation and wallet features.
3. Implement a donation category selection page.
4. Design a deposit workflow including form entry and confirmation.
5. Provide account settings and payment method management screens.
6. Create an admin access path and admin dashboard interface.
7. Apply a consistent visual design across all pages.

## 1.5 Scope and Limitations

Included modules:

- registration and login
- donor dashboard
- donation category selection
- deposit workflow
- payment management
- account settings
- admin access flow

Excluded features:

- backend data persistence
- real authentication and authorization
- actual payment processing
- API integration and database models

Constraints:

- static implementation restricted to HTML and CSS
- no JavaScript, no server-side logic, no database

## 1.6 Significance of the Study

### For Users

- provides a clear interface for donors to understand donation workflow

### For Business Owners

- offers a prototype to review donation portal design before developing backend systems

### For Administrators

- demonstrates a conceptual admin dashboard with management options

### For Future Researchers

- serves as a baseline UI design for future development or user testing

### For Society

- encourages efficient donation management design and clearer donor experiences

---

# CHAPTER 2: REVIEW OF RELATED LITERATURE

## 2.1 Related Systems

The current codebase does not directly reference external systems, but the design is conceptually similar to donation portals and crowdfunding platforms that feature:

- donor registration and login
- dashboard overviews
- donation category selection
- payment and deposit management
- admin control panels

## 2.2 Related Studies

This codebase does not include research-paper references. The prototype is purely implementation-focused.

## 2.3 Synthesis

DonateHub differs from existing systems by intentionally limiting the implementation to HTML/CSS and focusing on UI flow rather than backend functionality. It improves on existing early-stage prototypes by providing a consistent, multi-page navigation model.

---

# CHAPTER 3: FEASIBILITY STUDY

## 3.1 Technical Feasibility

### Hardware Requirements

- Any modern device capable of running a web browser.

### Software Requirements

- A web browser (Chrome, Edge, Firefox, etc.).
- No server software is required for local static preview.

### Internet Requirements

- Internet is only required to load Google Fonts unless fonts are cached locally.

### Hosting Requirements

- Static hosting on platforms such as GitHub Pages, Netlify, Vercel, or any web server.

## 3.2 Economic Feasibility

Estimated costs are minimal because the prototype uses free tools and no paid services.

- Development: minimal, as this is a static HTML/CSS project.
- Hosting: can be free using static hosting providers.
- Maintenance: low, since the implementation is simple.

## 3.3 Operational Feasibility

Users can navigate the system using standard browser interactions. The pages are clearly linked and forms are labeled for easy use.

## 3.4 Schedule Feasibility

The repository structure and single stylesheet suggest a short development timeline for the prototype. A Gantt chart is not included in code, but the actual implementation scope is small.

---

# CHAPTER 4: REQUIREMENTS ANALYSIS

## 4.1 Functional Requirements

The current code implements the following major functions:

1. User Registration: `register.html`
2. User Login: `login.html`
3. Dashboard View: `dashboard.html`
4. Donation Selection: `donate.html`
5. Deposit Workflow: `deposit.html`, `deposit-form.html`, `deposit-review.html`, `deposit-success.html`
6. Account Settings: `settings.html`
7. Payment Methods: `payment-methods.html`
8. Admin Access: `admin-login.html`
9. Admin Dashboard: `admin-menu.html`
10. Navigation and UI consistency across pages: `assets/css/styles.css`

## 4.2 Non-Functional Requirements

Non-functional qualities satisfied by the current implementation include:

- Usability: clear forms, visible buttons, consistent layout.
- Performance: static pages with no scripts load quickly.
- Availability: can be opened locally or deployed as a static website.
- Scalability: the UI structure can be extended with additional pages.
- Maintainability: shared stylesheet and repeated layout patterns make updates easier.

## 4.3 System Users and Roles

### Donor

- Registers using `register.html`
- Logs in using `login.html`
- Accesses the dashboard on `dashboard.html`
- Donates via `donate.html`
- Deposits funds via `deposit.html` and supporting deposit pages
- Manages payments via `payment-methods.html`
- Edits account preferences via `settings.html`

### Administrator

- Logs in via `admin-login.html`
- Uses the admin dashboard on `admin-menu.html`

### Guest / Visitor

- Views the landing page `index.html`
- Can access login and registration pages

---

# CHAPTER 5: FIGMA DESIGN AND WIREFRAMES

## 5.1 UI/UX Design Principles

### Design Consistency

- Reuses common styles for buttons, cards, panels, and typography from `assets/css/styles.css`.

### User-Friendly Navigation

- Uses sidebar navigation in the dashboard and admin menu.
- Includes clear action buttons and links to move between related pages.

### Mobile Responsiveness

- Responsive CSS rules adapt layout for smaller screens (`@media (max-width: 1080px)` and `@media (max-width: 720px)` in `assets/css/styles.css`).

## 5.2 Wireframes

Implemented screens include:

- Login Page: `login.html`
- Dashboard: `dashboard.html`
- Admin Panel: `admin-menu.html`
- Main Feature Page: `donate.html` and `deposit.html`
- Mobile View: responsive rules in `assets/css/styles.css`
- Desktop View: default layout in `dashboard.html` and `admin-menu.html`

## 5.3 Figma Prototype Screens

No Figma prototype is included in the repository. The current HTML pages serve as the live UI screens.

---

# CHAPTER 6: OBJECT-ORIENTED DESIGN

## 6.1 Class Identification

Because the current implementation is static HTML/CSS, object-oriented design is conceptual rather than coded.

Possible conceptual classes:

- `User` (registration, login, settings)
- `Donation` (donate flow, category, amount)
- `Wallet` (deposit workflow, balance display)
- `PaymentMethod` (payment methods page)
- `AdminDashboard` (admin menu and summary cards)

## 6.2 UML Class Diagram

Not present in code. The system is a static interface without class definitions.

## 6.3 Use Case Diagram

Not present in code. The UI flows can be described as use cases for donor and admin roles.

## 6.4 Sequence Diagram

Not present in code. The prototype does not implement dynamic behavior.

## 6.5 Activity Diagram

Not present in code.

---

# CHAPTER 7: DATA MODELING

## 7.1 Entity Identification

Implied entities from form fields and page data:

1. User: name, email, phone, password
2. Donation: category, amount
3. Deposit: method, account_name, reference, card details, amount
4. PaymentMethod: type, label, details
5. Admin: email, password

## 7.2 ERD

Not implemented in code. The static prototype has no database model.

## 7.3 Database Schema

Not implemented in code.

## 7.4 Data Dictionary

Not implemented in code.

---

# CHAPTER 8: API DESIGN AND INTEGRATION

## 8.1 API Purpose

The current system does not use APIs. It is a static prototype intended to demonstrate user interface flow before API integration.

## 8.2 API Endpoints

No endpoints are implemented in the repository.

## 8.3 JSON Request and Response

Not applicable. Forms use HTML `GET` requests and navigation.

## 8.4 Postman Testing Evidence

Not available. There is no backend or API in this implementation.

---

# CHAPTER 9: SOURCE CODE DOCUMENTATION

## 9.1 Source Code Structure

Project structure:

- Root HTML files: `index.html`, `login.html`, `register.html`, `dashboard.html`, `donate.html`, `deposit.html`, `deposit-form.html`, `deposit-review.html`, `deposit-success.html`, `payment-methods.html`, `settings.html`, `admin-login.html`, `admin-menu.html`
- Styles: `assets/css/styles.css`

## 9.2 Important Source Code

### `dashboard.html`

- Defines donor navigation sidebar.
- Implements quick action cards with SVG icons.
- Displays wallet balance, donation totals, and recent activity.

### `donate.html`

- Provides donation category selection.
- Uses custom category cards with SVG icons and selected-state styles.
- Includes donation amount input and submission button.

### `deposit-form.html`

- Contains deposit forms for E-Wallet and Card methods.
- Uses HTML validation attributes for fields.

### `admin-menu.html`

- Implements an admin dashboard with sidebar navigation and summary cards.
- Uses CSS to create a distinct admin layout and style.

### `assets/css/styles.css`

- Defines theme variables, shared styles, buttons, panels, responsive rules, and form styling.

## 9.3 Code Explanation

- HTML pages define content structure, form fields, links, and navigation.
- CSS provides a unified theme across the project and consistent spacing, colors, and responsive behavior.
- Because this is a static prototype, the logic is limited to page structure and styling.

## 9.4 Repository Link

No repository link is included in the current codebase.

---

# CHAPTER 10: DATA MINING INTEGRATION

## 10.1 Data Collected

Not implemented. The current UI does not collect or process data beyond static form inputs.

## 10.2 Classification Rules

Not implemented.

## 10.3 Clustering or Pattern Discovery

Not implemented.

## 10.4 Smart Feature Integration

Not implemented. The prototype provides static UI elements only.

---

# CHAPTER 11: DATA VISUALIZATION

## 11.1 Dashboard Design

The donor dashboard and admin dashboard use summary cards, status indicators, and activity entries to present data visually.

## 11.2 Charts Required

No charts are implemented. The current code uses static badges and panels instead of bar, pie, or line charts.

---

# CHAPTER 12: SOFTWARE QA AND TESTING

## 12.1 Testing Strategy

The current implementation supports manual validation through browser-based page navigation and built-in HTML validation.

- Manual Testing: verify page links, form input constraints, and responsive layouts.
- Automated Testing: not implemented.
- Functional Testing: supported by form controls and navigation.
- Regression Testing: not implemented.

## 12.2 Test Cases

Not included in code. Suggested manual test cases would cover registration, login, donation selection, deposit workflow, settings navigation, and admin access.

## 12.3 White-box and Black-box Testing

- White-box: not applicable, since no code logic exists beyond static HTML/CSS.
- Black-box: interface validation is possible through user interaction.

## 12.4 Bug Tracking

Not implemented.

---

# CHAPTER 13: DEPLOYMENT AND HOSTING

## 13.1 Deployment Platform

The static project can be hosted on any static hosting platform such as:

- GitHub Pages
- Netlify
- Vercel
- Static web server

## 13.2 Live System Proof

No live deployment proof is included in the repository.

---

# CHAPTER 14: SECURITY AND PRIVACY

## Security Considerations

The prototype includes front-end form fields for credentials but does not implement authentication or secure storage.

## Privacy Considerations

No data storage or transmission controls are implemented in the static version.

## Backup and Recovery

Not applicable in this static implementation.

---

# CHAPTER 15: MAINTENANCE AND FUTURE ENHANCEMENTS

Future enhancements for the current project could include:

- backend user authentication and database storage
- API endpoints for donation and deposit workflows
- real payment integration
- analytics charts and data mining
- role-based admin access control
- deployment documentation and live proof

---

# CHAPTER 16: CONCLUSION

The current DonateHub codebase is a complete static prototype that demonstrates the user interface and workflow of a donation platform. It covers onboarding, dashboard navigation, donation category selection, deposit flows, payment methods, and an admin menu.

The project is suitable as a design prototype and foundation for future backend implementation, even though it lacks database models, APIs, and automated testing.

---

# REFERENCES

No external references are included in the current codebase.

---

# APPENDICES

No additional appendices are included in the current codebase.
