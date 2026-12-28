# 🐄 Pasture

**Every pull request on your team is a cow.**

<div align="center">

<a href="https://pasture-six.vercel.app/pasture-tv.mp4"><img src="docs/media/pasture-tv.webp" alt="The Pasture infomercial, with captions. Follow a pull request from the review pen to the merged herd. Click to watch with sound." width="840" /></a>

▶️ [**Watch the infomercial with sound (1:58)**](https://pasture-six.vercel.app/pasture-tv.mp4) · 📸 [**4K photo gallery**](docs/gallery.md)

🌾 [**pasture-six.vercel.app**](https://pasture-six.vercel.app) · 🐄 [**cow code**](https://github.com/callumreid/cow_code) for the full bovine agent experience

</div>

A green field with five fenced pens: **drafts**, **awaiting review**, **changes requested** and
**ready to merge** across the front, and the **merged** herd out back by the pond. Every pull
request anyone on your team touched in the last 24 hours is a cow in the pen for its stage. When a
PR moves on, the hand of god comes down, picks the cow up and carries it to its new pen. A brand-new
PR is lowered in from the sky. A closed one is taken away. One time in ten a flying saucer turns up
instead and does the job with a tractor beam.

Everyone on the team wears a different coloured cowbell collar, and the who's who menu says which
colour is whose. Hover a cow for its PR. Click it to lift it up, legs dangling, and read what is
holding it up. Double-click to open the PR on GitHub. It moos. The bell in the header makes every
cow moo as the hand of god picks it up (off by default; `?moo=1` in the URL turns it on for a TV).

Cows waiting for review start losing weight after an hour. The flies show up, the ribs start
showing, and at 24 hours the cow is a walking skeleton with its collar still on. Hover or lift
one to see its health and wait. Cows recover when they leave review. [Watch a day go by in
12 seconds](https://pasture-six.vercel.app/health) with a sample cow, no sign-in needed.

The clock uses the latest review request, ready-for-review, reopening or review dismissal,
falling back to when the PR opened. A push that triggers an inferred re-review uses the head
commit time. Comments and check runs don't feed the cows. Only awaiting review and re-review
count, even when other blockers share a pen.

Kobi the farmer walks the fences with a pitchfork, Moon and Bean at his heels. Click him and he
tells you to get back to work. The rest of the office pets run laps around the pens having a nice
time: Waffles, Casper and the two black cats, Felix and Haru. Hover any of them for an introduction.
Every so often Casper rolls onto his back and wiggles in the grass. Click him for a hop, even mid-roll.

The sky over the field is San Francisco's. The sun sits where it really is (the light and the
shadows follow it), the colours run night to golden hour to day, stars and a moon come out, clouds
thicken with the cloud cover, and it rains on the field when it rains in the city. `?sky=off`
freezes a nice afternoon for screenshots.

Leave it on a TV with the **Tour** button on (or `?tour=1`) and the camera drifts around the farm
on its own: a slow push in on each pen, a low pass along the fences, a look at the barn, back out
wide. Touch it and it holds still for a minute. Off past the barn is the bay, the city, and the
Golden Gate Bridge; this is a farm, after all, so they are a long way off. Once an hour of tour it
is UPSIDEDOWN TIME: the world rolls over, every cow falls off the earth into the sky, it fades to
black, and then the tour carries on as if nothing happened (`?flipEvery=60` for the impatient).

A cow in the merge queue hovers and turns slowly until its turn comes. John Pork lives in the
barn loft and shows his face at the window now and again.

When the team has an event on, the barn doors swing open and inside there is a disco ball: beams
sweeping, lights twinkling across the floor and out over the grass, bulbs blinking along the eave.
The doors open fifteen minutes before the event and close when it ends. Events come from public
calendar feeds (`PASTURE_EVENTS_ICS`: a Luma calendar's feed, a public Google Calendar) or a
hand-written list (`PASTURE_EVENTS`), on the home organization's field. `?party=1` throws the
doors open for a look.

An optional [release integration](docs/release-integrations.md) can replace the merged-history
herd with what is actually waiting to be released. The large back pasture divides evenly into
**waiting for release** and **recently released**, and an active release changes the weather while
a service-labelled mothership gathers over the field. Pasture can observe GitHub Deployments with
the same credential it already uses for pull requests, or consume a small provider-neutral JSON
feed for other release systems. With no release source configured, the original
merged-within-the-timeframe field is unchanged.

When a Datadog monitor goes into alert, a wolf comes out of the trees and prowls the fence line
until it clears. One wolf per firing alert (up to eight); hover one for the monitor's name, click
it to open the monitor. When an alert clears, Moon or Bean chases the wolf off. Wolves only show on the home organization's field, to its members.

<img src="docs/media/pasture.jpg" alt="the field: 125 merged cows out back, 55 open ones in the front pens" width="840" />

Set the window to 90 days on a busy team and the whole quarter turns up: the merged pen grows to
hold it, the back fence walking off toward the barn (which steps back to make room), thousands of
cows fading into the distance, and once the fence can go no further the cows shrink a little to
fit. The newest merges stand at the front. GitHub's search stops at a thousand results per query,
so the field reads the window in date slices, in parallel, and keeps the newest ten thousand
merges; the back pen is drawn as one instanced herd, so a few thousand cows cost about what a few
dozen used to. A lifted merged cow fetches its diff on its own, since asking for thousands of diffs
at once is what made a big window slow.

## OpenChamber extension

Use your own GitHub account to see your pull requests in OpenChamber. [Install Pasture for OpenChamber](extensions/openchamber-pasture/README.md) for setup, permissions and feature limits.

## Use it

### Public PRs without signing in

Open [the public pasture](https://pasture-six.vercel.app/public). Choose **Author** for a GitHub
username, **Organization** for a team, or **Repositories** for up to five public repositories.
Separate names with commas or spaces, using up to 160 characters including commas. Try
[Pasture and Cow Code together](https://pasture-six.vercel.app/public?by=repo&q=callumreid%2Fpasture%2Ccallumreid%2Fcow_code).
Select **Edit public view** to change the list. The URL contains your selection, so you can bookmark
it or share it.

Your browser asks GitHub for public PRs directly, without cookies or a token. No GitHub grant
is needed. The field starts with all open PRs and the last 30 days of merges. It checks every
three minutes while visible. GitHub's anonymous search limits apply. Each search reads up to
100 recently updated results and the field flags partial results. An approval can move a cow
to **Approved**. Public search can't verify CI or merge readiness.

### Private PRs and team features

[Sign in with GitHub](https://pasture-six.vercel.app) only if your organization allows the
[OAuth permissions](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/scopes-for-oauth-apps).
The optional sign-in requests broad read and write access to public and private repositories
through `repo`, plus organization access through `read:org`. Pick an organization, your own PRs,
or **Choose repositories…** at the top left. The repository picker filters what Pasture loads.
It does **not** restrict the OAuth grant. To remove an earlier grant, revoke Pasture in
[GitHub settings](https://github.com/settings/applications).

The signed-in field starts at 24 hours and refreshes every minute for that window. It checks
all open PRs in scope on each refresh and tops up its merge history with new merges.

## Put it on a TV

`scripts/mini/install.sh` turns any Mac into an always-on display: a launchd agent runs the server
on `127.0.0.1:3517` using the `gh` CLI's login (no sign-in, never logs out), and a second agent
keeps a kiosk Chrome window on the field.

```bash
git clone https://github.com/callumreid/pasture.git && cd pasture
gh auth login                               # once, if gh is not signed in
PASTURE_DEFAULT_ORG=your-org PASTURE_AWAKE=1 scripts/mini/install.sh
```

Then Control Center → Screen Mirroring → your TV, or an HDMI cable. `PASTURE_AWAKE=1` keeps a
laptop from sleeping while it feeds the TV. `scripts/mini/pasture-tv off` hides the kiosk window
and `on` brings it back; re-run the installer after a `git pull` to rebuild and restart. Add
`PASTURE_RELEASE_GITHUB=1` to the installer command to enable the optional release pasture using
the same `gh` login.

GitHub gives each account five thousand GraphQL points an hour, and every TV, script and agent
signed in as that account shares them. One field on a 24-hour window uses a few hundred an hour;
a second kiosk on the same login doubles that. If the hour's budget runs out, the field keeps
the last herd it read (on disk too, so a rebuild does not lose it), says so in the corner, and
catches up when the budget resets rather than emptying the pens.

Changing to a shorter time window can reuse a wider saved herd from the same account and
scope. The slice stays anchored to the original snapshot time and is labelled stale until
GitHub refreshes it; **Active** also filters open PRs by their last update. A narrower snapshot
cannot supply missing history for a wider window, and an Active snapshot cannot supply All open.
TV snapshots live in `~/.cache/pasture/herds` (override with `PASTURE_CACHE_DIR`), with atomic
writes and automatic migration from the old temporary cache. Signed-in hosted users keep
account-isolated memory caches only; their herds are never written to shared disk.

## Run your own

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fcallumreid%2Fpasture&env=AUTH_GITHUB_ID,AUTH_GITHUB_SECRET,AUTH_SECRET,PASTURE_DEFAULT_ORG&envDescription=A%20GitHub%20OAuth%20app%27s%20client%20id%20and%20secret%2C%20a%20random%20session%20secret%2C%20and%20the%20organization%20the%20field%20opens%20on&project-name=pasture&repository-name=pasture)

1. Create a GitHub **OAuth App** (Settings → Developer settings → OAuth Apps → New). Homepage URL
   is your deployment; the callback URL is `https://<your-host>/api/auth/callback/github`. Leave
   "Expire user access tokens" **off**: the app has no refresh flow and an expiring token would log
   a TV out every eight hours.
2. Set `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, a long random `AUTH_SECRET`, and
   `PASTURE_DEFAULT_ORG` (people who are not in that organization start on their own instead).
3. Deploy. Locally: `cp .env.example .env.local`, fill it in, `npm install`, `npm run dev`.

Wolves need Datadog: `DD_API_KEY`, `DD_APP_KEY` (an application key with `monitors_read`) and
`DD_SITE`. `DD_MONITOR_QUERY` narrows which monitors count (default `status:alert`). Leave them
unset and there are no wolves.

For release weather and release paddocks, set `PASTURE_RELEASE_GITHUB=1`. Pasture then discovers
production-like GitHub environments and polls their deployment ledger with the same GitHub token;
`PASTURE_RELEASE_GITHUB_REPOS` can narrow a large organization. An HTTP feed remains available for
systems whose release truth is not visible in GitHub. See
[release integrations](docs/release-integrations.md) for both options.

Public mode works with no GitHub configuration. For a private, self-hosted field, limit the
server's `GITHUB_TOKEN` to repositories and read permissions your organization approves.
Everyone who can reach the server can use that token's access, so restrict access to the server.
Set `PASTURE_DEFAULT_ORG=repos:owner/one,owner/two` to start with a repository list. `PASTURE_GH_CLI=1` asks the `gh` CLI
for a token at request time instead (what the TV installer and local development use).

## How a cow picks its pen

One stage per PR, the most actionable problem first: draft → in the merge queue → changes
requested (or re-review requested, if the author pushed since) → checks failing → unresolved
comments → awaiting review → ready. Drafts, changes requested and ready get their own pens;
everything else waits in "awaiting review".

A pull request closed without merging is a cow that catches fire where it stands: it chars,
collapses into the grass and leaves a scorch mark that fades. A cow whose PR just vanished from the
open list waits in its pen for a few minutes so GitHub's merged search can catch up; that way a
merge reads as a move to the back pen, not a disappearance.
If a whole herd changes at once (you switched organizations or timeframes), the field just updates.
The hand is for moments, not migrations.

## Under the hood

Next.js on Vercel, Auth.js for the GitHub sign-in, GitHub's GraphQL search for the herd, three.js
for the field. Everything on the field is built from primitives and canvas textures; there are no
model files. A cow is seven meshes sharing one texture atlas per breed (38 breeds, Nguni, Aurochs
and the Japanese breeds included, coats painted on the fly), so a few hundred fit in a frame. Breed selection
is deterministic for a fixed catalogue: it uses the PR hash modulo the number of breeds. Adding these
six breeds changes that divisor from 32 to 38, so most existing PRs will appear as a different breed
after this update. Their breed remains stable as they move between pens within a catalogue version.

```bash
npm run dev         # local dev server
npm run typecheck   # tsc
npm test            # vitest: pens, members, breeds, collars, stage derivation
npm run build       # production build
npm run media       # re-record docs/media/hand-of-god.* from a running dev server
```

## 🐄 Want the whole cow?

This is one field out of [**cow code**](https://github.com/callumreid/cow_code), a full terminal
and desktop AI coding agent lovingly led out to pasture. Over there the Pasture is a panel beside
your sessions, the cows are your own PRs, and the same farm keeps them updated, fixes their review
comments and merges them when they are ready, with the Farmer's Office watching over the lot. This
repo is only the field, for a whole team, on a TV, with no agent required. For the full bovine agent
experience, go get the cow: <https://github.com/callumreid/cow_code>.
