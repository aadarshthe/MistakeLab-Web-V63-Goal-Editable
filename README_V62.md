# MistakeLab 62 — Multi-goal workspaces

## Upgrade safely
1. Export your V61 workspace backup before updating and allow your current cloud sync to finish.
2. Replace the entire website project with the extracted V62 Web ZIP (including hidden .nojekyll and the css, js, assets and vendor directories). Do not upload the ZIP as the website.
3. Install the supplied V62 APK over the V61 APK from this conversation, without uninstalling it. Both use the same development package identifier and signing certificate if installed from that supplied APK series.
4. Use the same existing Supabase account on both. No SQL changes or new Supabase project are needed. Update both clients before creating new goals. Old versions do not understand the multi-goal format and their reset/restore functions can discard inactive goals.

## Switch between exams
Click the active exam name in the web sidebar, My goals in the header, or Switch goal in the Android countdown card. Choose a saved goal to switch in one action. Add another goal to select a new category and set its own exam date. Edit changes that goal's name and date. One saved workspace per supported category; each has independent test files and attempts, mocks, mistakes, notes, bookmarks, study time, revision plans and analytics. Legacy data remains in its original UPSC workspace (or its already-selected V61 goal). The newly created goal starts empty. No separate login is needed.

Fresh visitors still select an exam first. New goals have subject and paper defaults and an editable exam date. Use your own topics and tests. For non-UPSC goals, there is no supplied official question bank, complete syllabus or support for every exam question type; the importer still focuses on four-option single-answer MCQs. Scoring is editable and should be verified for the specific test. Some legacy optional UPSC preparation/prompt resources remain.

## Sync and backups
The same account JSON row stores all goals, with archived workspaces under goalWorkspaces62. UPSC (if present) remains the top-level cloud view for compatibility. An up-to-date client keeps its own selected goal on receiving changes when that goal still exists. New goals and study records sync to other updated signed-in devices. The existing optimistic revision check protects against stale writes; simultaneous conflicting offline edits may still require manual conflict resolution. Original PDF files remain in private storage and download lazily. Cloud sync does not cross guest/account boundaries. Finish or discard an unfinished quiz or import before switching.

Use Files > Export all goals backup to export the full account, including every goal's PDF files (requires access to originals). New backups replace all goals on restore only after confirmation. Older backups replace only the current matching goal. Reset this exam workspace clears the selected goal, retains its name/date and leaves other goals intact. Do not use an older app's reset function with the new account data.

## Verify
Run python3 verify.py and node --test tests/*.test.cjs in the web project or bundled Android assets. Android also runs node --test qa/sync-stress.test.cjs and Gradle unit tests, lint and assembleDebug. Automated checks use synthetic data and mocked Supabase. Real phone UI and signed-in production sync require a live smoke test.
