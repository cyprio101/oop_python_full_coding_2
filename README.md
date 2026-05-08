# BioMed OOP Lab

BioMed OOP Lab is an interactive Python OOP learning and assessment web application for Biomedical Engineering students. It includes five exam-style biomedical scenarios, an in-browser Python editor, Pyodide execution, rubric-based introspection, progressive hints, local progress saving, teacher mode, and report export.

## Features

- Five biomedical OOP assessment questions:
  - Smart Insulin Delivery System
  - Hospital Equipment Inventory
  - Patient Record and Drug Delivery Management
  - Biomedical Signal Processing Device Simulator
  - Drug Formulation and Delivery Optimization System
- Bundled CodeMirror Python editor with syntax highlighting, line numbers, indentation, bracket matching, and autocompletion.
- Client-side Python execution through Pyodide in a Web Worker.
- Rubric-based assessment using Python introspection.
- Initial score and best score tracking in `localStorage`.
- Progressive hint system that becomes more specific after repeated failed attempts.
- Teacher mode showing expected class structures.
- Final summary page with recommendations.
- Markdown export and browser print/PDF export.
- Static hosting friendly for GitHub Pages.

## Run Locally

Install the JavaScript dependencies once:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Then open the local URL printed by Vite, usually:

```text
http://127.0.0.1:5173
```

You can also build the production site:

```bash
npm run build
```

The production files will be created in:

```text
dist/
```

The first code run downloads Pyodide from the CDN, so it may take a few moments. The editor dependencies are installed locally and bundled into the production build.

## GitHub Pages

Recommended GitHub Pages setup:

1. Push the full project folder to GitHub, including `package.json`. If you run `npm install` locally first, also commit `package-lock.json`.
2. Go to repository **Settings → Pages**.
3. Under **Build and deployment**, choose **GitHub Actions**.
4. Push to `main` or `master`. The included workflow installs dependencies, runs `npm run build`, and deploys `dist/`.

Alternative manual deployment:

1. Run `npm install`.
2. Run `npm run build`.
3. Upload or deploy the generated `dist/` folder.

## Project Structure

```text
.
├── index.html       # App shell
├── styles.css       # Responsive visual design
├── app.js           # UI, question data, progress, editor, exports
├── worker.js        # Pyodide runner and Python assessment rubrics
├── package.json     # Vite and bundled editor dependencies
├── .github/workflows/deploy.yml # GitHub Pages deployment workflow
├── requirements.txt # Notes for static deployment
└── README.md        # Setup and usage guide
```

## Safety Notes

Student code runs inside Pyodide in a browser Web Worker. The main UI terminates long-running executions after a timeout. This is suitable for browser-based learning and assessment, but it is not a high-security grading sandbox for hostile code.

## Extending Questions

Question content, starter code, hints, theory tips, rubrics, and teacher-mode expected structures are defined in `app.js`. The executable grading logic is in `worker.js`, one assessment function per question.

To add or update a question:

1. Add or edit the question object in `app.js`.
2. Add a matching `assessQuestionN` function in `worker.js`.
3. Keep rubric IDs aligned between the UI rubric and worker result items.

## Report Export

The final summary page can export:

- Markdown report, downloaded as `biomed-oop-report.md`.
- PDF report through the browser print dialog. Choose “Save as PDF”.
