# Bad Influence — build and release plan

> Historical build proposal imported before the durable deployment and GSAP release.
> Current status and remaining work are in the root BUILD-PLAN.md and docs/QA.md.

Current continuation: the durable Cloudflare game and 90-question deck are live.
Issue #11 upgrades motion to locally served GSAP 3.15.0 using the requested
GSAP, Motion, animate and Emil Kowalski guidance. The sections below preserve
the original planning context; current architecture and verification are in
`CODEX-HANDOFF.md`, `docs/motion-implementation.md` and `docs/QA.md`.

**Continuation status:** durable Cloudflare backend and optional phase timers implemented. The user approved a cartoon devil mascot and requested richer reds, fuller screens and sliding phase transitions. See `docs/QA.md` for current release evidence. The detailed sections below preserve the original proposal as starter context.
**Primary outcome:** two people each open the website on their own computer, join one room and play the complete game. Phones and an optional TV display use the same room system.
**Planning date:** October 3, 2026.

## 1. What the player does

Create a room, send an invite link, choose a tone, and play. Both players first lock their own answer to a four-choice question. Both then predict the other person's answer and choose how confident they are. The reveal shows the predictions, the true choices and the exact points gained or lost. At a party, prediction targets rotate so nobody sits out waiting for votes.

For example, “What would kill the mood fastest?” offers baby talk, calling themselves an alpha, saying “let’s circle back,” or a badly timed advert. You lock your own choice, then predict hers for 10, 25 or 50 points. Getting the prediction right earns that amount; being wrong loses it. This is a starting scoring system to playtest, not an assertion of perfect game balance.

A player needs only one device. A computer is both the screen and the controller. So is a phone. The host is also a player; the host's browser is not the authoritative game server. No screen share, TV or phone is required for the two-computer mode.

## 2. Current implementation

The starter separates three responsibilities:

```text
Your computer ──────┐
Her computer ───────┤  player actions        one authoritative room
Other phones ───────┼──────────────────────► server + game rules
                   │  individual snapshots            │
Each player ◄──────┘                                  │
Optional TV ◄───────────────────── public-only snapshot┘
```

The browser is plain JavaScript, HTML and CSS. The shared engine validates phase changes, target assignments, locks and scoring. The Node server owns real rooms, authenticates each session and distributes separate state views. There are no third-party runtime packages and no live AI dependency.

The transport is HTTP POST for actions plus a server-sent event stream for updates. This game is turn-based; it does not require an arcade-style networking engine or peer-to-peer media infrastructure. Server-sent events let a server push updates to a browser [1]. The transport can change for hosting without changing the rules or introducing a second app.

The solo demo exercises the same engine with a simulated opponent. It is useful for reviewing the experience but is not online multiplayer. The delivered HTML preview is explicitly labeled that way.

## 3. Production architecture recommendation

**Prefer one hosted application with durable room ownership and storage.** My first production candidate is Cloudflare Workers with one Durable Object per room, serving the front end from the same application. Durable Objects are intended for coordinated stateful applications, including multiplayer; their storage must actually be used—keeping a JavaScript object in memory is not persistence [2,3].

This is a recommendation, not a locked user choice. The user also explicitly permitted Vercel. Vercel currently supports WebSockets in beta, but reconnects and different players need not land on the same function instance. Vercel documents external state/coordination, such as Redis, for rooms and presence [4]. A Vercel deployment must not reuse the starter's process-local room map as its production source of truth.

Do not deploy the front end to one provider and add another backend solely because both plugins exist. Choose the simplest durable arrangement after checking the actual account access, runtime capabilities and cost controls. No paid resource or deployment was created here.

### Backend work before public release

Retain the tested game engine and its public/private snapshot boundary. Implement the selected host's persistent room adapter and serialize mutations per room. Saving an acknowledged action must be durable before clients are told it succeeded. Action IDs and round IDs must continue preventing replay and stale submissions after reconnects or restarts. Avoid lost updates when two players submit simultaneously.

Persist only the room information required to resume the current game. Set an expiry policy, clean up abandoned rooms and old sessions, and do not retain answer histories or put choices in logs by default. The current private-playtest server expires rooms after two hours without game changes or twelve hours from creation, whichever comes first; public retention behavior should be deliberate and visible.

Preserve authorization: join codes locate rooms; high-entropy per-player credentials authorize actions. A display must receive a public-only projection and must never submit as a player. Credentials must not appear in invite URLs, analytics, logs or cached snapshots. Sharing a room code currently lets someone join its lobby or view its display; this is a private party game, not confidential data storage.

Finish production limits: room creation/join throttling, payload/connection limits, slow-client/backpressure behavior, room-code collision handling and clear expired-room errors. The starter has basic local limits, not a public abuse defense. Verify reconnect and host handover on the production transport. Add a schema/version strategy so a release does not corrupt an active match.

## 4. Frontend completion

Keep the current desktop-first, full-device play model. The player flow, stakes, reveal and final scores already exist. Retain semantic controls, keyboard access, reduced motion, wrapping and visibly locked choices. Review the initial light-paper/red direction with the user; it has not been approved.

The next functional convenience is a QR code containing the ordinary room invite URL. It must not contain player credentials. Room-code entry and copy-link joining remain available when scanning fails. No separate controller app is needed.

Polish the missing connection edges on a live backend: slow request, lost response after a successful action, mobile sleep/resume, someone disappearing mid-round, host recovery, expired room, and a reconnect after deployment. The user's motion continuation adds optional 30/60-second phase timers, while untimed play remains the default. Deadlines persist on the server; expiry skips privately without scoring. Do not rewrite into a heavier framework simply to match a template; introduce a framework or library only for a concrete maintainability or capability gain.

The 60-question deck is enough to prove the loop, not enough to declare long-term replayability solved. First playtest whether stakes create amusing risk and whether every option feels plausible. Then improve weak prompts and pack mixing before multiplying the content count. Keep adult humor opt-in, non-graphic and skippable. No psychological scoring, forced drinking or compelled intimate disclosures.

## 5. PWA and shared-screen release

A manifest, app icons and service worker are included. The worker caches only a versioned application shell, never room responses or credentials. A waiting update must not silently replace code in the middle of a game. The shell cache version must change with a release; test the old-client/new-server behavior.

Browser installability needs HTTPS or a supported localhost development origin [5]. The deployed app must be checked for actual installation, launch, update and resume on the intended devices. Having a manifest file is not proof that every installation path works. The solo demo may work offline; real multiplayer still needs a network connection and reachable room service.

The optional display must show the prompt, progress, public reveal and scores without ever receiving other players' secret answers. Use a normal browser or a computer connected to a TV first. Native smart-TV-browser compatibility is a separate device test, not a promise for every TV.

## 6. Verification and release sequence

1. **Durable backend:** prove independent sessions, concurrent submissions, privacy, reconnects and server restart/deploy recovery on the chosen host. Keep private API data out of every cache.
2. **Integrated game:** complete a real match on two computers, then mix a phone with a computer, then add a read-only display and a larger group. Test the entire flow, not just room creation.
3. **Finish and publish:** review the visual direction, run accessibility/device/PWA checks, improve the most obvious prompt/scoring problems, deploy a private playtest, and verify its actual URL. Expand features only after the first couple of real sessions.

Detailed evidence is in `docs/QA.md`. Here, 29 Node engine/API/cache-contract checks and 10 standalone browser checks passed. The localhost-connected browser suite was blocked by managed browser policy, so it remains unpassed. No physical-phone, PWA-installation, TV, restart-persistence or deployed-multiplayer test is being represented as complete.

## 7. Keep scope small

No accounts, public matchmaking, friends list, chat platform, AI host, generated questions during rounds, game currency, subscription system, huge UI kit or four-game collection for version one. The product is one polished social prediction game. A permanent database of people's answers is neither necessary nor desirable for that goal.

Before new Git work, inspect the user's live `spencer-life/project-template` and `docs/git-workflow.md`; the connector could not read that repository here. Follow actual repository rules rather than inventing a substitute. Use `CODEX-HANDOFF.md` for the user intent and unresolved decisions, not as a substitute for inspecting the implementation.

## Sources

[1] MDN, Server-sent events: <https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events>
[2] Cloudflare, Durable Objects overview: <https://developers.cloudflare.com/durable-objects/>
[3] Cloudflare, In-memory state: <https://developers.cloudflare.com/durable-objects/reference/in-memory-state/>
[4] Vercel, WebSockets / Manage persistent state: <https://vercel.com/docs/functions/websockets>
[5] MDN, Making PWAs installable: <https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable>

Platform documentation was consulted for this plan; Codex should recheck capabilities and pricing at deployment time. Product and design recommendations above are our proposed implementation choices, not externally verified claims of game quality.
