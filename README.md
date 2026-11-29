# EXAM ANALYSIS — CBSE Gazette Performance & Result Workbench

Analyze CBSE Class 12 School/Roll-No-wise Gazette `.TXT` files (with optional `.CSV`/`.XLSX` student section mapping) to produce visual performance insights, Subject Quality Index, Top 5 subject toppers, Distinction analytics, grade distributions, interactive filter and pivot analyses, individual student scorecards, printable PDF reports, and CSV exports.

All parsing and analytics run 100% locally in the browser with no backend server, database, or API keys required.

---

## Deploy on Cloudflare (Free Tier)

This project is pre-configured with `wrangler.jsonc` (with built-in SPA fallback), `.nvmrc` (Node 22), and `public/_headers` for Cloudflare's free tier (unlimited static asset requests).

### Option A: Auto-Deploy from GitHub (Recommended)
1. Push this repository to GitHub.
2. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create** → **Import a repository**.
3. Select your GitHub repository and use these settings:
   - **Build command**: `npm run build`
   - **Deploy command**: `npx wrangler deploy`
4. Click **Save and Deploy**. Every push to your branch will automatically rebuild and publish to your free `*.workers.dev` URL (or custom domain).

### Option B: One-Command CLI Deploy (Wrangler)
```bash
npm install
npx wrangler login
npm run deploy:cloudflare
```

### Option C: Cloudflare Pages Direct Upload (No Git / No CLI)
1. Run `npm install && npm run build` locally to generate the `dist/` folder.
2. In the Cloudflare Dashboard, go to **Workers & Pages** → **Create** → **Pages** → **Direct Upload**.
3. Drag and drop the `dist/` folder and click **Deploy site**.

---

## Deploy on Streamlit Community Cloud (Python Version)

1. Push this repository to GitHub.
2. Open [share.streamlit.io](https://share.streamlit.io/) and click **New app**.
3. Select your repository and branch, and set **Main file path** to:
   ```text
   streamlit_app.py
   ```
4. Click **Deploy**. Streamlit Cloud will automatically install `requirements.txt` and apply the light academic theme from `.streamlit/config.toml`.

### Run Streamlit Locally
```bash
pip install -r requirements.txt
streamlit run streamlit_app.py
```

---

## Included Features

- **Executive Overview**: Pass rate, Mean/Median/Highest/Lowest Best-5 %, Distinction share, Performance Band distribution, Overall CBSE Grade distribution (`A1`–`E`), Top 5 Students by Subject card grid, Subject Quality Index (`Sum of Marks ÷ Appeared Students`), automated academic audit insights, and Top 5 Performers.
- **Student Section Mapping (`.CSV`/`.XLSX`)**: Upload a 3-column sheet (`Stu_Name`, `CBSE_Roll_No`, `Section`) or download a pre-filled template CSV to filter Quality Index, Distinctions, Top 5, Subject Breakdown, Pivot Matrix, Register, CSV exports, and Printable Reports by Section.
- **Subject Breakdown**: Subject Quality Index / Mean vs. school benchmark comparison, 100% stacked grade distribution (`A1`–`E`), and complete subject statistics table.
- **Custom Analysis & Pivot Builder**: Deterministic, no-AI cohort filter workbench with quick presets, Distinction (75–100 marks) filter, dynamic Row × Column × Metric cross-tabulation (including `Section`), synchronized charts, and CSV exports.
- **Student Register & Scorecard**: Searchable student register with multi-status, section, and subject-wise filters plus individual candidate scorecards comparing subject marks against school averages.
- **Exports**: Download complete result CSV, subject analysis CSV (with Quality Index), subject Top 5 CSV, filtered cohort CSV, and a formatted printable report (save as PDF).
