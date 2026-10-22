# Bad Influence

A prediction party game for two to eight adults. Each player uses their own
computer or phone: answer privately, predict someone else's choice, stake game
points, and reveal together. A shared TV is optional.

The browser uses plain JavaScript, HTML and CSS. The production backend uses
Cloudflare Workers with one SQLite-backed Durable Object per room. Accepted
actions are persisted before acknowledgement; refreshing or restarting the
backend restores the same room, seats, locked choices and scores.

## Play

Open [Bad Influence](https://bad-influence.spencer-8ec.workers.dev).

Create a room, send its invite link or six-character code to your partner,
and both accept the chosen tone. The creator also plays and starts the game.
Choose Mild, After hours, or Couples and five, ten, or fifteen questions.
Answer five questions privately, then predict the other person's five answers
with 10/25/50 points behind each guess. Once everyone is finished, a dramatic
interlude starts an automatic reveal, one prediction every eight seconds.
Anyone can pause it to read; all published results can be reviewed at the end.
Anyone can skip a prompt without penalty. There are no accounts or real wagers.

The deck contains 90 questions: 30 written for each tone. Mild draws from 30,
After hours mixes Mild and After hours for 60, and Couples draws from all 90.
The latest batch adds grounded situations about social pressure, awkward
decisions, communication and relationships. Four different responses make
each reveal a comparison of what you expected and what they actually chose.
See the [question review](docs/question-batch-review.md) for editorial changes.

Choose Untimed (the default), or a 30/60-second budget per question, pooled into
a shared 2:30/5:00 clock for each batch phase. Everyone sees the same deadline,
including after a refresh. Expiry skips incomplete questions privately without
changing points; completed questions still play. Existing rooms keep their
original classic rules.

Music plays during answering and guessing, with tension and verdict sounds
during exposure. Music and Effects buttons independently mute each computer and
remember its preferences. Browsers require a click before audio can play;
hidden tabs go silent. No phone or shared speaker is required.

Screens slide into each new phase. The devil mascot hops and peeks across the
game, with richer red accents, lock-in feedback and animated results.
Reduced-motion preferences remove movement and celebration while
keeping the game readable and playable. GSAP 3.15.0 timelines coordinate screen slides,
staggered choices, mascot hops and reveals; CSS handles simple control feedback.
The pinned GSAP core is served locally, with no remote animation scripts. The compact mascot artwork is served
locally and included in the offline demo and app-shell cache.

Rooms expire after two hours without a game change, or twelve hours from
creation. Anyone with the code can join the lobby or open the read-only display.
Keep the invite among your group. Session credentials stay in the player's
browser and never appear in invite URLs or API caches.

## Develop

Use the pinned mise toolchain (Node 24.22.1, Aube 2.6.0, Wrangler 4.143.0).
Review `mise.toml`, then:

```sh
mise trust
mise run setup
mise run dev
```

Open <http://127.0.0.1:8787>. The local Durable Object database lives in ignored
`.wrangler/` state. Use two independent browser profiles for two players; an
ordinary second tab deliberately restores the existing seat for that room.
Local development does not write production rooms. Stop the preview before a
clean asset rebuild or CI run, and restart it afterward; the local Wrangler
asset watcher can retain stale paths when `dist/` is replaced.

`node server.mjs` still runs the inherited in-memory reference
server. It is useful for engine/API development; its rooms disappear on restart.
Deploy the Worker, rather than uploading the static assets alone.

## Verify

```sh
mise run ci
mise run security
mise run app:runtime
# With the durable dev server running, and agent-browser installed:
BASE_URL=http://127.0.0.1:8787 QA_OUT=docs/qa-worker mise run app:browser
BASE_URL=http://127.0.0.1:8787 QA_OUT=docs/qa-motion-local mise run app:motion
# When changing music, effects, or audio lifecycle:
BASE_URL=http://127.0.0.1:8787 QA_OUT=docs/qa-audio-local node tests/browser-audio.mjs
```

CI checks the template infrastructure, JavaScript syntax, game rules, HTTP
privacy, concurrent actions, persistence failure handling and asset build.
The runtime test completes a match through abrupt workerd process restarts,
then restores a running countdown and observes its alarm over SSE without
polling, using actual local SQLite storage. The browser test uses two independent
agent-browser sessions to play a complete five-question batch and compare exact final scores,
plus refresh, keyboard, mobile reflow and read-only display checks.
The motion suite retains classic-room compatibility checks for timed multiplayer, expiry privacy, countdown reloads,
animation interruption, reduced motion and narrow layouts.

See [QA evidence](docs/QA.md) for tested environments and remaining limits.
Physical phone installation, smart-TV compatibility and human playtesting
remain separate checks. The manifest and service worker cache only the app
shell; multiplayer requires a network connection.

## Deploy

```sh
mise run app:build
wrangler deploy --dry-run
# After durable runtime and independent-browser gameplay have passed:
mise run deploy
```

The deployment serves the shell and API from one HTTPS origin. `wrangler.jsonc`
defines the SQLite Durable Object migration, rate limits and asset routing.
The account must have Worker/Durable Object permissions. No paid plan needs to
be enabled for a small playtest; existing account pricing and limits still apply.
SSE keeps an active room awake, so close game tabs when finished. Reconnects
always receive a fresh authoritative snapshot.

The project follows [project-template](https://github.com/spencer-life/project-template)
and its adapted [Git workflow](docs/git-workflow.md). Use [the issue workflow](docs/issues.md)
for current work; completed release history is in the handoff and QA. The
[guidance adaptation](docs/project-adaptation.md) records the reviewed upstream
revision and scope. UI work follows the [design router](docs/design.md), preserving
the established direction; future substantial UI work can use editable Figma.

Useful context: [handoff](CODEX-HANDOFF.md), [design direction](DESIGN.md),
[build plan](BUILD-PLAN.md), and [product brief](PRODUCT.md).
