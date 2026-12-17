# 🦊🥕 Sinner Tracker - The Fox Dashboard

An unofficial, high-performance web dashboard dedicated to tracking **Jannik Sinner's** ATP journey in real-time. This project combines data automation with a sleek, responsive UI to provide fans with a professional-grade tennis analytics tool.

## Live Demo

Check out the live dashboard [here](https://dimuzzo.github.io/sinner-tracker/).

## Key Features

- **Live-ish Data**: Automated daily updates of ATP Ranking, Points, and Match Statistics using GitHub Actions.
- **ATP Tour Broadcast Typography**: Styled with **Saira Condensed** (display and tabular numbers), **Archivo** (UI and body text), and **JetBrains Mono** (countdowns and micro telemetry).
- **Obsidian Telemetry Theme**: Sleek dark-default interface with a Light Mode toggle, designed to showcase the original `assets/` visuals.
- **Injury & Recovery Tracker**: Configurable medical status module driven by `data/data.json` (`injury.active`, `current_phase` 1-4, `surgery_date`, `expected_return_it/en`) with a quick header toggle for ON/OFF preview.
- **The Fox Stats**: Custom Radar Chart visualizing technical skills (Serve In, BP Saved, Return Won, BP Converted).
- **Surface Mastery**: Doughnut Chart breakdown of wins across Hard, Clay, and Grass courts, with detailed win counts for each surface.
- **Season Overview**: Quick view of ATP ranking, titles, win/loss record, total points, and current winning streak.
- **Next Match & Event**: Dynamic hero section showing the upcoming match, opponent, round, scheduled time, local time zone, and countdown to the next major event (or recovery summary when injured).
- **Tournament Roadmap**: Dynamic timeline of Sinner's elite schedule for the current season, including court type, event dates, and tournament status.
- **Epic Rivalries**: H2H tracking against top rivals (Alcaraz, Djokovic, Zverev) with win percentages plus automated "Nemesis" and "Pigeon" detection.
- **Race to Turin**: Real-time progress bar towards ATP Finals qualification, including the qualification threshold and points difference.
- **Recent Matches**: Recent match results with win/loss filters and opponent/result details.
- **Points Evolution**: Interactive chart showing the evolution of ATP points, with season and net movement views.
- **Tournament Breakdown**: Detailed tournament table showing defending points, earned points, and net difference.
- **Trophy Cabinet**: Filterable trophy collection with repeated titles grouped together by tournament and winning years.
- **Identity Card**: Detailed player bio including height, weight, playing style, birthplace, and coaching team.
- **Responsive UI**: Layout optimized for desktop, tablet, and mobile screens.
- **Dark Mode & Multi-language**: Toggle between light/dark themes and English/Italian languages with dynamically translated labels, dates, surfaces, and statistics.
- **PWA Ready**: Install the dashboard as an app on iOS or Android for a native experience.
- **Offline Support**: Synchronized Service Worker (`v12`) caches dashboard data and assets so the app falls back to the last cached snapshot when offline.
- **Dynamic Status Information**: Online/offline status and the timestamp of the latest data update are displayed directly in the dashboard.
- **Shareable Banner**: Export the main tournament banner as an image for sharing.
- **Accessibility & Responsive Motion**: Keyboard focus support, reduced-motion handling, and responsive components for different screen sizes.

## Security Guards (API Key Protection)

- **Zero Client-Side Secrets**: The frontend (`index.html`, `css/style.css`, `scripts/script.js`, `sw.js`, `data/data.json`) never contains API keys or direct RapidAPI calls.
- **Hardened Python Updater (`scripts/updater.py`)**:
  - Strict `API_KEY` validation (rejects empty values, placeholders, whitespace/CRLF, abnormal lengths, and invalid characters).
  - HTTPS-only requests pinned to `tennis-api-atp-wta-itf.p.rapidapi.com` with `NoCrossHostRedirectHandler` to prevent leaking `X-RapidAPI-Key` on external redirects.
  - Log sanitization (`sanitize_log`) to mask keys or headers in error messages.
  - Anti-leak scan (`assert_no_secret_leak`) before writing `data/data.json` (checks key value, token patterns, and forbidden key names).
  - Atomic writes to `data/data.json` via temporary file and `os.replace`.
  - Built-in `--validate-only` and `--check-security` CLI flags.
- **Hardened GitHub Actions (`.github/workflows/update.yaml`)**:
  - Minimal permissions (`permissions: {}` at workflow level, `contents: write` scoped to the job only).
  - `concurrency` control, `timeout-minutes: 10`, and no `pull_request` trigger.
  - Silent `API_KEY` presence guard step with `set +x`, scoped strictly to steps that require it.
  - Runs `--validate-only --check-security` before committing `data/data.json`.

## Technology Stack

- **Frontend**: HTML5, Custom CSS (Obsidian Telemetry), JavaScript (ES6+).
- **Typography**: Google Fonts (**Saira Condensed**, **Archivo**, **JetBrains Mono**).
- **Charts**: [Chart.js](https://www.chartjs.org/) for interactive data visualization.
- **Image Export**: [html2canvas](https://html2canvas.hertzen.com/) for generating shareable dashboard banners.
- **PWA**: Web App Manifest and Service Worker (`v12`) for installation and offline caching.
- **Automation**: Python script (`updater.py`) running on GitHub Actions.
- **Validation & Security**: Automated schema validation and secret-leak scanning.
- **Data Source**: Tennis API via [RapidAPI](https://rapidapi.com/).

## Project Structure

```text
sinner-tracker/
├── .github/workflows/    # GitHub Actions automation
├── assets/               # Images and icons (icon-192.png, icon-512.png, social-cover.png)
├── css/                  # Stylesheets
├── data/                 # Generated dashboard data
├── scripts/              # Python automation scripts and frontend JavaScript
├── index.html            # Main dashboard page
├── manifest.json         # PWA manifest
├── sw.js                 # Service worker (v12)
├── README.md
└── .gitignore
```

## How It Works (Automation)

The project uses a "serverless" approach to keep data fresh without a backend:

1. **GitHub Action**: A scheduled workflow runs every day at 02:00 UTC.
2. **Python Bot**: The `updater.py` script fetches the latest statistics from the Tennis API using pinned HTTPS requests.
3. **Data Processing**: The updater normalizes tournament names and court information, processes H2H and recent-match data, calculates derived statistics, and handles API errors safely with sanitized logs.
4. **Validation & Security Check**: The generated `data.json` is validated against the expected schema and scanned to ensure no secrets or tokens are leaked.
5. **Data Sync**: The script atomically updates `data/data.json` in the repository.
6. **Static Deploy**: GitHub Pages automatically reflects the changes in `data.json` without any manual intervention.

## Local Setup

If you want to contribute or run this locally:

1. **Clone the repo**:

   ```bash
   git clone https://github.com/dimuzzo/sinner-tracker.git
   ```

2. **Configure API Key**:

   Add your RapidAPI key to your environment variables or **Settings > Secrets and variables > Actions > Secrets** as `API_KEY` (never in Variables). Consider enabling **Secret scanning** and **Push protection** in GitHub Code security.

3. **Run Updater**:

   ```bash
   python scripts/updater.py
   ```

4. **Validate Data & Security**:

   ```bash
   python scripts/updater.py --validate-only --check-security
   ```

5. **Launch Web UI**:

   Open `index.html` with a local HTTP server such as VS Code Live Server.

## License

This project is for educational and fan purposes only. All tennis data is property of their respective owners.

---

*Forza Jannik!* 🎾

---

> Created with passion by [dimuzzo](https://github.com/dimuzzo)