
## Pre-Law Advising Report
- The report's sections are built by `src/lib/reportModel.ts` (pure, display-only) and rendered twice: on screen by `ResultsView` and as a real-text PDF by `ReportPdf` (@react-pdf/renderer). Why: one source keeps screen and PDF identical and the PDF selectable.
- The ABA 509 data-year label is the single `ABA_DATA_YEAR` constant in reportModel.ts. Why: it's updated yearly with the school data.
- Report colors are teal and gold only; no red/green status colors. Why: neutral, non-predictive presentation.
- Student and advisor see the same `ResultsView` report; advisor pages add only `AdvisorNotes`, rendered outside ResultsView and never in the PDF model. Why: one shared report, private notes.
