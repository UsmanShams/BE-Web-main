# Bilal Enterprises website

Static site for Bilal Enterprises, Petromin engine oil distribution.

- `public/` is the website (served as-is, no build step).
- `render.yaml` deploys it to Render as a static site (New > Blueprint > pick this repo).
- `google-sheet-form/Code.gs` is the Google Apps Script that saves form requests to a Google Sheet
  and emails them. After deploying it as a web app, paste its `/exec` link into `SHEET_URL`
  in `public/index.html`.

Video footage: Mixkit (Mixkit Stock Video Free License).
