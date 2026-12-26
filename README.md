# CCNA 200-301 Exam Studio (v1.1)

A **lightweight, zero-dependency, bug-free, GitHub Pages-ready** interactive practice exam platform built for the **Cisco CCNA 200-301 v1.1** certification.

## Features
- **All 6 Official Exam Domains** with blueprint weights (Network Fundamentals 20%, Network Access 20%, IP Connectivity 25%, IP Services 10%, Security Fundamentals 15%, Automation & Programmability 10%)
- **6 Distinct Question Formats**:
  - Single Choice (MCQ)
  - Multiple Select ("Choose two" / "Choose three")
  - Written / Cisco IOS CLI Input (with smart normalization + hints + clickable common wrong answers)
  - Interactive Matching / Drag-and-Drop Pairs (click or drag!)
  - Interactive Ordering / Sequence (move buttons or drag!)
  - True / False Scenario Checks
- **Clickable "Why Correct / Why Wrong" Explanations** on **every single option** (plus "Show All Why Right / Why Wrong" toggle, Exam Tips, and Personal Study Notes)
- **Different Questions Every Time**:
  - **Smart Freshness Engine** prioritizes unseen & previously missed questions automatically
  - **Infinite Dynamic Procedural Lab (`data/generator.js`)** synthesizes brand-new verified IPv4 subnetting, VLSM host count, wildcard mask, IPv6 EUI-64, Longest Prefix Match, Syslog trap, and CLI command questions on every run
  - Option & question shuffling on every attempt
- **Full Filter & Test Builder**: Filter by Domain, Specific Subtopic, Question Format, Difficulty, Status (Unanswered / Missed / Correct / Bookmarked), Count, Timer & Exam Mode (Tutor / Timed Mock / Topic Drill)
- **54 Active-Recall 3D Flashcards** (`data/flashcards.js`): Flip cards with `Space`, rate with `1/2/3` (*Again / Hard / Good*), filter by Domain or "Need review only", shuffle, and track mastery!
- **Pearson VUE Exam Experience**: Strike-through option elimination (`×`), Flag for Review, Question Navigator, Pause Timer overlay, Distraction-Free Focus Mode (`⛶`), Font Size (`A-`/`A+`), Read-Aloud (`🔊`), Copy CLI Exhibit button, Live Tutor score counter, and Pass Celebration banner (`≥ 825 / 1000`).
- **Daily Habits & Analytics**: Daily study goal ring, study streak tracker, target exam date countdown, Blueprint Weight vs. Accuracy table, subtopic weakness detector, printable reports, and JSON progress export/import.
- **Built-in Study Tools**: IPv4 Subnet & Wildcard Calculator with clickable `/21`–`/30` CIDR Cheat Table, Quick Reference Cheat Sheet (ADs, Ports, Syslog 0–7, Multicast), Light/Dark Theme, and Keyboard Shortcuts.

## Concurrency & Zero-Crash Scaling
This site is **100% static client-side HTML/CSS/JS** with **zero backend server and zero database**. When hosted on **GitHub Pages**, files are served globally through GitHub’s CDN and every user runs the app completely inside their own browser with isolated `localStorage` state.
- **No server bottleneck**: Whether 10, 1,000, or 100,000 users take exams at the exact same moment, there is no backend process or database to overload or crash.
- **Client-side crash protection**: Includes global error/rejection recovery screens, safe `localStorage` fallbacks (works even in strict Private/Incognito mode), and history/cache size caps so memory never bloats.

## Run Locally
Double-click `index.html` in your browser — works offline with zero server or `npm install` needed!

## Host on GitHub Pages (Free in 1 Minute)
1. Push all files in this folder (including `.nojekyll`) to a GitHub repository.
2. Open **Settings → Pages**.
3. Under **Source**, choose **Deploy from a branch** → branch `main`, folder `/ (root)`.
4. Save — your site will be live at `https://<your-username>.github.io/<repo-name>/`!

## SEO & Ranking Checklist (Get Found on Google)
All technical SEO files are already included: optimized `<title>` & `<meta>` tags, Open Graph & Twitter preview card (`og-cover.svg`), `JSON-LD` `WebApplication` + `FAQPage` rich-snippet schema, `robots.txt`, `sitemap.xml`, and semantic `<noscript>` fallback.
1. After publishing to GitHub Pages, replace `https://YOUR-USERNAME.github.io/YOUR-REPO/` in `index.html` (`canonical`, `og:url`), `robots.txt`, and `sitemap.xml` with your real live URL.
2. Open [Google Search Console](https://search.google.com/search-console), add your GitHub Pages URL (use the HTML tag verification method), and submit `sitemap.xml`.
3. Optionally share your free tool in CCNA study communities (Reddit `r/ccna`, LinkedIn, GitHub README topics like `ccna`, `ccna-200-301`, `networking`, `practice-exam`) — real useful shares & backlinks are what push free study sites to the top of Google.
