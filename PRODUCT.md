# Product brief

## User decisions

The user chose **Bad Influence**, a game about predicting another person's questionable choices and putting game points behind that confidence. The primary use is the user and his girlfriend, each on their own computer. Neither should need a phone, a TV, a stream of the other player's screen or a dedicated non-playing host. Phone participation and party play should use the same game. An optional PWA and shared display are desired.

The tone can be adult, with swearing and innuendo, but not graphic or extreme. The interface must be lightweight and avoid generic AI-generated visual patterns. The user invited use of his GPT design Pages and Vercel design guidance. He is flexible about hosting and explicitly allowed Codex to complete work that cannot be finished here. Correct backend behavior comes before a rushed deployment.

## Implemented playtest rules — adjustable after playtesting

Everyone starts with 100 points. The host chooses 4, 8 or 12 rounds and a maximum content tone; each player accepts it. A round has four answer choices. All players first lock their honest choice, then predict an assigned person's locked choice and select a confidence stake: 10, 25 or 50 points. Correct predictions gain the stake; incorrect predictions lose it. Negative totals are allowed; nobody is eliminated or prevented from participating. These are game points, not money.

With two players, each predicts the other. With three to eight, an offset rotation assigns a different target over successive rounds. Everyone answers and predicts every round; no judging panel is necessary. Reveal waits for all predictions. Everyone acknowledges the reveal before the next round. Highest final score wins; ties are allowed.

The server does not send other players' unrevealed answers to clients. A skipped prompt reveals no answers and changes no points; it counts as a round in this starter. Only the skip event is announced, not the name of the person who skipped. There is no way to guarantee social anonymity when only two people are playing.

A disconnected player keeps their seat. Controls transfer if the host does not return within 25 seconds. The host can remove a disconnected player; a changed lineup voids an unfinished round. If fewer than two players remain, the room returns to its lobby. A rematch requires fresh tone acceptance.

## Content

The current deck has 90 prompts: 30 written for each tone, including the 60 original starter prompts and 30 reviewed additions. Mild draws from 30; After hours mixes two tones for 60; Couples mixes all three for 90, with the broader tone disclosed before consent. The labels are content permissions, not guarantees that every card is spicy. No prompt repeats within a match, but later matches can repeat prompts. Original IDs and content remain stable for persisted decks; see [the question review](docs/question-batch-review.md).

Examples include a mood-killer choice, a hypothetical wrong-chat message, quietly judging somebody's house, and predicting a partner's reaction to “Behave tonight.” No access to actual messages, photos or browsing history exists. No compulsory drinking, sexual dares, graphic sexual content, private-history disclosures or psychological diagnosis is part of the game.

## Delivered and remaining scope

The live game uses Cloudflare Workers with SQLite-backed durable rooms and private player projections. Untimed play is the default, with optional 30/60-second server-owned answer/prediction deadlines; timeout skips privately without changing points. Local GSAP timelines coordinate phase and mascot motion, respecting reduced motion. Current release identity and browser evidence are in [the handoff](CODEX-HANDOFF.md) and [QA](docs/QA.md).

QR join codes, sound with a mute control, custom prompts and additional minigames remain future scope. Accounts, public matchmaking, chat/video calling, monetization and live AI are not requirements. The app shell supports a PWA, but physical installation/update/resume and device playtesting remain unverified. QR joining is a desired convenience, not a requirement for two computers to play.

The user approved the devil concept and requested richer reds and lively transitions; preserve that direction. Human gameplay/tone and final visual taste review remain open, as does playtesting the exact stakes and pack mixing. The concept name was selected conversationally, not cleared as a commercial brand.
