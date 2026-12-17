# RANJANA RESIDENT

A frontend-only marketing website for a premium residential development in Puncak, Bogor, Indonesia. The website presents the development, compares three residence types, displays sample unit availability, and helps prospective buyers estimate monthly mortgage payments.

The visual direction combines contemporary architecture with the cool mountain landscape of Puncak. The interface uses cinematic video, restrained typography, and subtle architectural details.

## Table of Contents

- [Project Overview](#project-overview)
- [Technology Stack](#technology-stack)
- [Features](#features)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Content and Data](#content-and-data)
- [Mortgage Calculator](#mortgage-calculator)
- [Reservation Flow](#reservation-flow)
- [Design and Responsive Behavior](#design-and-responsive-behavior)
- [Accessibility](#accessibility)
- [Media and Credits](#media-and-credits)
- [Testing](#testing)
- [Deployment](#deployment)
- [Project Limitations](#project-limitations)
- [License](#license)

## Project Overview

RANJANA RESIDENT targets prospective homebuyers who want to explore a premium residential development before contacting the sales team.

The website helps visitors answer four questions:

1. What does the development offer?
2. Which residence type fits their needs?
3. Which units are available in the sample inventory?
4. What might the monthly mortgage payment look like?

The interface uses English. Prices use Indonesian rupiah (IDR).

## Technology Stack

| Technology | Role |
| --- | --- |
| HTML5 | Defines page structure, navigation, forms, and semantic content. |
| CSS3 | Handles custom layouts, typography, video positioning, transitions, and visual details. |
| Tailwind CSS | Provides utility classes for spacing, sizing, alignment, and responsive layouts. |
| Vanilla JavaScript | Handles interactive navigation, unit filtering, mortgage calculations, and form validation. |
| Poppins | Provides the primary typeface for headings and body text. |

### Frontend Architecture

The website uses browser-native technologies. It does not require React, Vue, or another JavaScript application framework.

HTML provides the content structure. CSS and Tailwind control presentation. JavaScript reads local data, responds to user actions, and updates the page.

The project does not require a backend server, database, authentication service, or admin dashboard.

### Tailwind CSS

Tailwind utilities help keep responsive layouts and spacing consistent. Custom CSS handles visual details that need more control, such as hero video overlays, editorial typography, and architectural ornaments.

If the project compiles Tailwind locally, use the scripts in `package.json` to generate the production stylesheet. A browser CDN setup, if present, should not replace a production build.

### JavaScript

JavaScript handles the following interactions:

- Open and close the mobile navigation.
- Update residence or availability views when visitors select a filter.
- Recalculate mortgage estimates when inputs change.
- Validate reservation form fields.
- Build an email draft from the visitor's reservation details.

Keep calculation logic separate from DOM updates where possible. This makes it easier to test the mortgage formula without opening the website.

## Features

### Home

The homepage introduces the development through a cinematic hero section.

- The hero uses a local video asset.
- The video should play automatically without sound and loop inline.
- A poster image or static background provides a fallback when video playback is unavailable.
- The headline, “Find your quiet.”, introduces the development's visual identity.
- Calls to action guide visitors toward residences and visit reservations.

### Residences

The website presents three residence types.

| Type | Land | Building | Floors | Bedrooms | Bathrooms | Sample Price |
| --- | --- | --- | --- | --- | --- | --- |
| The Grove | 90 m² | 60 m² | 1 | 2 | 1 | IDR 1,250,000,000 |
| The Mist | 120 m² | 90 m² | 2 | 3 | 2 | IDR 1,750,000,000 |
| The Summit | 180 m² | 140 m² | 2 | 4 | 3 | IDR 2,450,000,000 |

These prices and specifications are demonstration data. Replace them with approved development information before commercial publication.

### Unit Availability

The availability section displays sample unit statuses.

| Unit | Residence | Status |
| --- | --- | --- |
| A-01 | The Grove | Available |
| A-02 | The Grove | Reserved |
| A-03 | The Grove | Sold |
| B-01 | The Mist | Available |
| B-02 | The Mist | Available |
| B-03 | The Mist | Reserved |
| C-01 | The Summit | Available |
| C-02 | The Summit | Sold |

The website reads these statuses from local data. It does not check live sales records.

### Our Story

This section explains the development concept and its architectural direction. It focuses on the relationship between the mountain setting, residential spaces, and everyday living.

### Location

The location section introduces Citeko, Cisarua, in the Puncak area of Bogor. Verify any travel times, distances, and location claims before publishing them.

### Reserve a Visit

Visitors can enter their details and prepare a reservation inquiry by email. The form validates required fields in the browser. It does not confirm a visit or save the submission.

## Project Structure

The following layout is a suggested reference. Match the paths to the actual repository before using them in imports or links.

```text
ranjana-resident/
├── index.html
├── assets/
│   ├── images/
│   ├── videos/
│   └── IMAGE-CREDITS.md
├── css/
│   ├── input.css
│   └── styles.css
├── js/
│   ├── main.js
│   ├── residences.js
│   ├── availability.js
│   ├── mortgage.js
│   └── reservation.js
├── package.json
└── README.md
```

| Path | Purpose |
| --- | --- |
| `index.html` | Main HTML entry point in a single-page layout. |
| `assets/images/` | Residence photos, location images, and video posters. |
| `assets/videos/` | Local hero video files. |
| `assets/IMAGE-CREDITS.md` | Media sources, creators, licenses, and attribution requirements. |
| `css/input.css` | Tailwind source and custom styles, if the project uses a build step. |
| `css/styles.css` | Stylesheet loaded by the browser. |
| `js/` | Navigation, data, calculations, and form interactions. |
| `package.json` | Optional dependency and script definitions. |

## Getting Started

### Requirements

- A modern browser such as Chrome, Firefox, Edge, or Safari.
- A local HTTP server for development.
- Node.js and npm only if the repository uses npm scripts to build Tailwind CSS or run development tools.

### Run with a Static Server

If `index.html` and the browser-ready stylesheets are in the project root:

1. Open a terminal in the project root.
2. Start a local server:

```bash
python -m http.server 8000
```

3. Open `http://localhost:8000`.

On Windows, use `py -m http.server 8000` if the `python` command is unavailable.

### Run with npm

If the repository contains `package.json`, install the dependencies:

```bash
npm install
```

List the available scripts:

```bash
npm run
```

Run the development or build script listed by the repository. For example, use `npm run dev` only if a `dev` script exists.

## Content and Data

Keep residence specifications and unit statuses in a central JavaScript data source where possible. This reduces the risk of showing different prices or statuses across sections.

Example residence record:

```javascript
const residence = {
  id: "grove",
  name: "The Grove",
  landArea: 90,
  buildingArea: 60,
  floors: 1,
  bedrooms: 2,
  bathrooms: 1,
  price: 1250000000
};
```

Store prices as numbers in rupiah. Format them when displaying them:

```javascript
const formatIDR = (amount) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0
  }).format(amount);
```

Use stable IDs to connect residence types with unit records. When updating a price, check that the residence details and mortgage calculator use the same value.

## Mortgage Calculator

The calculator estimates monthly payments using a fixed-rate amortizing loan formula.

### Inputs

| Input | Default | Range |
| --- | --- | --- |
| Property price | Selected residence price | Greater than zero |
| Down payment | 20% | 0% to 100% |
| Annual interest rate | 8% | 0% or higher |
| Loan term | User-selected | 1 to 15 years |

### Calculation

The principal equals the property price minus the down payment.

For a positive monthly interest rate, the estimated monthly payment is:

```text
M = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

Where:

- `M` is the monthly payment.
- `P` is the loan principal.
- `r` is the annual interest rate divided by 12, expressed as a decimal.
- `n` is the number of monthly payments.

For a zero-interest loan, use `M = P / n` to avoid division by zero.

### Example

For The Grove at IDR 1,250,000,000:

- Down payment at 20%: IDR 250,000,000
- Loan principal: IDR 1,000,000,000
- Annual interest rate: 8%
- Loan term: 15 years
- Estimated monthly payment: approximately IDR 9.56 million

The estimate excludes taxes, insurance, administrative fees, and changes in interest rates. Actual lender terms may differ.

## Reservation Flow

1. The visitor opens the reservation form.
2. The visitor enters the requested contact and visit details.
3. JavaScript validates the required fields.
4. The website creates a `mailto:` link with an encoded subject and message.
5. The visitor's email application opens a draft.
6. The visitor reviews and sends the email manually.

The website cannot verify whether the visitor sent the email. It does not store personal details or reserve a unit.

Replace the placeholder address before launch:

```text
reservations@ranjana-resident.example
```

The `.example` domain is for documentation. Use the sales team's real email address in production.

## Design and Responsive Behavior

### Visual Direction

- Forest green, ivory, charcoal, and stone tones form the core palette.
- Warm interior lighting contrasts with the cool mountain environment.
- Poppins provides a consistent typographic system.
- Fine contour lines and architectural ornaments add detail to light backgrounds.
- Restrained transitions keep navigation and content changes easy to follow.

### Hero Typography

Keep “Find your quiet.” readable over the video. Adjust letter spacing, line height, and maximum width across screen sizes. Avoid forcing desktop line breaks onto mobile screens.

### Responsive Layout

The interface should support mobile, tablet, and desktop screens.

- Collapse navigation into a mobile menu when links no longer fit.
- Stack residence content on narrow screens.
- Keep form fields and calculator controls within the viewport.
- Preserve readable text contrast over video and photography.
- Avoid horizontal scrolling at common mobile widths.

## Accessibility

Use semantic HTML and test the interface with a keyboard.

- Give every form input a visible label.
- Provide visible focus states for links and buttons.
- Use meaningful alternative text for informative images.
- Mark decorative ornaments as decorative.
- Respect `prefers-reduced-motion` by reducing animation and showing a static hero fallback when appropriate.
- Make sure the mobile menu exposes its expanded or collapsed state to assistive technology.
- Show validation errors next to the relevant fields.

## Media and Credits

Use locally stored media when the license permits it. Keep source records in `assets/IMAGE-CREDITS.md`.

For each asset, record:

```text
File:
Title:
Creator:
Source URL:
License:
Attribution requirements:
Modifications:
```

Check the license for commercial use and redistribution. A publicly accessible image does not automatically grant permission to use it in property marketing.

Label illustrative floor plans as conceptual. Do not present them as construction drawings.

## Testing

Before publishing, check the following:

### Navigation

- Every menu link opens the intended page or section.
- The mobile menu opens, closes, and responds to keyboard input.
- Footer links and calls to action lead to valid destinations.

### Hero

- The video starts muted when the browser permits autoplay.
- The video loops without displaying unnecessary controls.
- A static fallback remains visible if playback fails.
- The headline stays readable on mobile and desktop.

### Residence and Availability

- Each residence displays the correct specifications.
- Filters show the expected units.
- Reserved and sold units do not appear as available.
- Prices match the calculator inputs.

### Mortgage Calculator

- Changing the down payment updates the principal.
- Changing the rate or term updates the monthly estimate.
- A 0% interest rate produces a valid result.
- A 100% down payment produces a zero loan payment.
- Invalid or negative inputs do not produce `NaN` or `Infinity`.

### Reservation

- Required fields reject empty values.
- The email draft includes the selected residence and visit details.
- Special characters appear correctly in the draft.
- The interface does not claim that a booking is confirmed.

### Browser Checks

Open the browser developer console and check for JavaScript errors, missing assets, and broken links. Test at mobile and desktop widths.

## Deployment

The website can run on a static hosting service such as Vercel, Netlify, or GitHub Pages.

1. Generate production CSS if the project uses a Tailwind build step.
2. Confirm that the deployment directory contains the HTML, CSS, JavaScript, and required media.
3. Upload the static files or connect the repository to the hosting service.
4. Set the build command and output directory to match the repository's actual scripts and file layout.
5. Open the deployed URL and test navigation, video playback, the calculator, and the reservation form.

If the website uses separate HTML pages, preserve their paths during deployment. If it uses client-side routes, configure the host to serve the entry page for those routes.

## Project Limitations

- Unit availability and prices are sample data.
- The website has no live inventory integration.
- Reservation inquiries rely on the visitor's email application.
- The mortgage calculator provides estimates, not lender quotations.
- The website does not store visitor submissions.
- The project has no admin dashboard or authentication system.

A future release could connect the site to an approved inventory service and a reservation endpoint. Those integrations are outside the current frontend-only scope.

## License

No project license is specified in this README. Add the license approved by the project owner before distributing the source code.

Third-party photos, videos, fonts, and icons remain subject to their respective licenses. Review the media credits before publishing.