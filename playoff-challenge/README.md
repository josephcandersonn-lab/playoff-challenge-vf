# Playoff Challenge: setup (about 15 minutes, no coding)

## 1. Put the files on GitHub
1. Make a free account at github.com and sign in.
2. Click the **+** (top right) > **New repository**. Name it `playoff-challenge`, choose **Private**, click **Create repository**.
3. On the next page click **uploading an existing file**.
4. Unzip this download on your computer, open the folder, select everything inside (the `app`, `data`, `lib` folders and the loose files), and drag it all into the GitHub page.
5. Click **Commit changes**.

## 2. Publish it with Vercel
1. Go to vercel.com and choose **Sign up > Continue with GitHub**.
2. Click **Add New > Project**, find `playoff-challenge`, click **Import**, then **Deploy** (the first deploy will show an error about the database; that is expected).
3. Open the project, click **Storage** > **Create Database** > **Neon** (free plan). Accept the defaults. This adds `DATABASE_URL` automatically.
4. Click **Settings > Environment Variables**, add `ENTRY_LOCK` with the first kickoff time in UTC, for example `2027-01-09T21:30:00Z`.
5. Click **Deployments**, open the latest one, choose **Redeploy**. Your site address appears at the top. Send that link to participants.

## Before each season
`data/season.js` holds the players, seeds and results. Replace it when the playoff field is set.

## Settings (Vercel > Settings > Environment Variables)
| Name | What it is |
|---|---|
| `ENTRY_LOCK` | When entries close, in UTC, e.g. `2027-01-09T21:30:00Z` |
| `ADMIN_KEY` | Any password you invent. It protects the preview tools below. |
| `SEASON_YEAR` | ESPN's season year. Last season's playoffs = `2025`. The January 2027 playoffs = `2026`. |

## Preview the site before the playoffs (replays last season's real playoffs)
1. Set `ADMIN_KEY` and `SEASON_YEAR=2025`, then redeploy.
2. Visit `https://YOUR-SITE/api/demo?key=YOUR_ADMIN_KEY&action=seed` to add 30 fake entries.
3. Open the site. The first load pulls last season's playoff games from ESPN and scores everything. Check **Player stats** against the box scores.
4. When you are done, visit `/api/demo?key=YOUR_ADMIN_KEY&action=clear` (removes the fake entries and all pulled stats), change `SEASON_YEAR` to `2026`, and redeploy.

Scores refresh by themselves: whenever someone opens the leaderboard and the data is more than 2 minutes old, it re-pulls from ESPN.
`/api/sync?key=YOUR_ADMIN_KEY` forces a refresh.
