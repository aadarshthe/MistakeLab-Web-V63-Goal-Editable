> Historical V61 instructions only. For the current release, read README_V62.md. The single-goal restriction below no longer applies.

# MistakeLab 61 — exam goals and cloud test library

## Upgrade
Back up the current workspace before replacing files. Deploy the complete extracted web project (including index.html, css, js, assets, vendor and .nojekyll) to the existing GitHub Pages repository. Do not publish the Android ZIP or the APK as the website. No database schema migration is required: examGoal is a new optional field in the existing workspace JSON payload. The Supabase project configuration is unchanged.

## First launch
Fresh users choose an exam, enter a title and intended exam date, then sign in or continue locally. Returning users can sign into their existing account instead. Existing records with no exam goal remain UPSC Prelims 2027, 23 May 2027. The account's saved goal wins over a new device's temporary onboarding choice.

Edit the exam name/date from the countdown or Account. Subject lists, test-paper choices and study deadlines follow the goal. For non-UPSC exams use Add my topics; there is no automatically imported official JEE/NEET/CAT syllabus or question bank. Some older optional UPSC study resources remain. The existing quiz importer supports four-option, single-answer questions; not every test format (e.g. numerical answers or multiple correct answers) is supported. Draft scoring is editable before starting a test. A workspace with existing study records cannot change exam category; use a separate account for a separate exam. Existing history is never silently migrated or erased.

## Check sync
Sign into the same account on web and Android, then use Tests > Sync tests. The library loads the structured questions without downloading all archived PDFs. Original documents download when opened; a missing/inaccessible original does not block a quiz. Full backups still require the originals. Keep a local backup and do not overwrite unsynced changes; resolve any revision conflict using the existing backup/reload flow.

If Tests cannot open, the page displays a specific error and offers Try again/Home rather than a blank screen. Update Android System WebView if it is outdated. Guest workspaces do not sync automatically.

## Validation
Run python3 verify.py and node --test tests/*.test.cjs. These are offline integrity and regression checks, not a live authenticated Supabase test or a phone UI certification.
