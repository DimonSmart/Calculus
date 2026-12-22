# Calculus

Calculus is a lightweight calculator for expressions that mix arithmetic with natural-language notes. The product is intended to be delivered as two independent applications: a Flutter mobile app for Android and iOS, and a standalone React web app published through GitHub Pages. Both implement the same calculator behavior, but do not share application code.

## Live web app

**[Open Calculus](https://dimonsmart.github.io/Calculus/)**

![Calculus web app screenshot](docs/screenshots/calculus-web.jpg)

## Implementation status

- **Web:** Implemented as a standalone React application in `web/`.
- **Mobile:** Planned as an independent Flutter application for Android and iOS; implementation has not started yet.

This status describes the current state of the repository. The product requirements and cross-platform architecture below describe the intended product, including both applications.

Instead of entering only a formula, users can write calculations the way they would on paper:

```text
1 for the cat feeder + 2 by the table + 2 * 4 in the room = outlets
4 in the hall + 4 in the corridor + 1 for the vacuum cleaner = outlets

40 meters in the hall / 4 meters per skirting board = skirting boards
```

Calculus extracts the numbers and arithmetic operators, ignores ordinary text, evaluates each expression, and displays the result together with the user-defined unit.

## Goals

- Make everyday calculations readable without separate notes or spreadsheets.
- Show results immediately while the user edits an expression.
- Aggregate results that use the same unit.
- Keep the application simple, local-first, and usable on mobile and desktop.

## Main interface

The screen contains a list of calculation rows. Each row has:

1. An **expression** field where the user enters numbers, arithmetic operators, and free-form notes.
2. A live **result** displayed between the expression and the unit.
3. A **unit** field containing an arbitrary label, such as `outlets`, `skirting boards`, `meters`, or `euros`.
4. A control to remove the row.

A new empty row is available at the end of the list. Preferably, a new empty row is added automatically when the user starts filling in the last row.

The result is shown immediately before the unit, for example:

```text
1 for the cat feeder + 2 by the table + 2 * 4 in the room    11 outlets
```

The interface should be compact and responsive, adapting to mobile and desktop screen sizes.

## Expression parsing and calculation

Text outside quoted sections is ignored, while numeric tokens and arithmetic operators outside quoted sections are retained.

Supported arithmetic:

- Addition: `+`
- Subtraction: `-`
- Multiplication: `*`
- Division: `/`
- Parentheses and normal operator precedence
- Negative and decimal numbers

Words may appear before, after, or between numbers and operators. If two numeric values are separated only by ignored text and have no explicit operator between them, treat them as addition. This allows notes such as `4 in room 2` to be interpreted as `4 + 2`.

### Quoted comments

Any text enclosed in matching quotation marks is a comment and is completely ignored during calculation, including numbers and arithmetic symbols inside it.

Support at least:

- Single quotes: `'...'`
- Double quotes: `"..."`
- Typographic quotation marks: `«...»` and `“...”`

Examples:

| Input | Effective expression | Result |
| --- | --- | ---: |
| `4 in room 2` | `4 + 2` | 6 |
| `4 in room "№2"` | `4` | 4 |
| `3 + 2 by window 'number 5'` | `3 + 2` | 5 |
| `10 near «apartment 42» / 2` | `10 / 2` | 5 |
| `(2 windows + 3 doors) * 2` | `(2 + 3) * 2` | 10 |

Quoted sections must be removed before extracting numbers and operators. An unmatched opening quote should produce a clear invalid/incomplete-expression state rather than accidentally including the quoted content.

## Live calculation and errors

Recalculate a row whenever its expression changes. No Calculate button is needed.

- While an expression is empty or incomplete, do not show a numeric result.
- Show a clear error state for invalid expressions, division by zero, or unsupported syntax.
- An invalid row must not prevent other valid rows from being calculated.
- Invalid or incomplete rows are excluded from totals.
- Do not silently guess when an expression cannot be parsed.

## Totals

At the bottom of the list, show a live summary grouped by unit.

Rows with the same unit label are summed together. Unit labels are arbitrary text; matching should be case-insensitive and ignore leading/trailing whitespace. Display a consistent form of the unit label in the summary.

Example:

```text
11 outlets
 9 outlets
10 skirting boards

TOTAL
20 outlets
10 skirting boards
```

Different units are never combined or converted automatically. For example, `meters` and `centimeters` are separate totals.

## Editing rows

Users can:

- Add a row.
- Edit an expression or unit at any time.
- Delete a row.

Changes to either field update the result and totals immediately.

## Persistence

Save the current calculation sheet locally and restore it when the application is reopened. The first version does not require accounts, a backend, cloud synchronization, or network access.

## Applications and architecture

### Mobile app

Planned; not implemented yet.

- **Framework:** Flutter
- **Language:** Dart
- **Targets:** Android and iOS
- Keep expression parsing and evaluation independent from Flutter widgets.

### Web app

Implemented in `web/`.

- **Framework:** React
- Use web-native technologies and polished, responsive web controls. Do not use Flutter for the web app.
- Build and deploy independently as a static site through GitHub Pages.

### Separation and shared assets

- The mobile and web apps are separate implementations with independent source code, dependencies, UI components, models, and business-logic code.
- Do not create shared code packages or reuse executable code between the applications.
- Both apps must independently implement the same calculator behavior described in this document.
- Static images and icons may be shared; this is the only permitted shared project content between the implementations.
- Keep equivalent automated tests for parsing, evaluation, quoted comments, error handling, and aggregation in each implementation.
- Use responsive layouts appropriate to each platform.

## Out of scope for the first version

- User accounts and authentication
- Cloud synchronization
- Server-side storage
- Automatic unit conversion
- AI-based interpretation of notes

## Core product principle

**Write calculations the way a person naturally writes them down; Calculus extracts the arithmetic, calculates the result, and keeps the explanation readable.**

## Web application

The standalone React implementation lives in `web/`. It uses React, TypeScript, Vite, and web-native controls. It has its own parser, calculation logic, tests, and local persistence; it does not import or share executable code with the Flutter mobile application.

### Run locally

```bash
cd web
npm install
npm run dev
```

### Verify and build

```bash
cd web
npm test
npm run build
npm run preview
```

The Vite build uses `/Calculus/` as its base path in GitHub Actions, matching the repository's GitHub Pages project-site URL. The workflow in `.github/workflows/deploy-web.yml` runs tests, builds the static site, and deploys it to GitHub Pages when files under `web/` change or when manually triggered.

Before the first deployment, enable **Settings → Pages → Build and deployment → GitHub Actions** in the repository.
