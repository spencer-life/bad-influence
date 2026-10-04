# Product brief

## User decisions

The user chose **Bad Influence**, a game about predicting another person's questionable choices and putting game points behind that confidence. The primary use is the user and his girlfriend, each on their own computer. Neither should need a phone, a TV, a stream of the other player's screen or a dedicated non-playing host. Phone participation and party play should use the same game. An optional PWA and shared display are desired.

The tone can be adult, with swearing and innuendo, but not graphic or extreme. The interface must be lightweight and avoid generic AI-generated visual patterns. The user invited use of his GPT design Pages and Vercel design guidance. He is flexible about hosting and explicitly allowed Codex to complete work that cannot be finished here. Correct backend behavior comes before a rushed deployment.

## Implemented playtest rules — adjustable after playtesting

Everyone starts with 100 points. New games default to five questions, with ten or fifteen available in batches of five. The host chooses the maximum content tone; each player accepts it. Each question has four answer choices. Players privately answer their whole batch at their own pace, then predict an assigned person's five locked choices with confidence stakes of 10, 25 or 50 points. Correct predictions gain the stake; incorrect predictions lose it. Negative totals are allowed; nobody is eliminated or prevented from participating. These are game points, not money.

With two players, each predicts the other. With three to eight, an offset rotation assigns a different target over successive questions. Prediction opens only after every answer in the batch is sealed. Once all predictions are in, a dramatic exposure interlude leads into automatic reveals: one player's prediction every eight seconds, with named verdicts, actual choices and points. Anyone can pause or resume the reveal for the whole room. Published results remain available to review at the end. Highest final score wins; ties are allowed. Existing four/eight/twelve-round rooms keep their classic, manually acknowledged flow.

The server does not send other players' unrevealed answers or future scores to clients. A skipped prompt reveals no private answers and changes no points; it counts toward the game length. Only the skip event is announced, not the name of the person who skipped. There is no way to guarantee social anonymity when only two people are playing.

A disconnected player keeps their seat. Controls transfer if the host does not return within 25 seconds. The host can remove a disconnected player; a changed lineup voids unpublished outcomes while retaining already published scores/results. If fewer than two players remain, the room returns to its lobby. A rematch requires fresh tone acceptance.

## Content

The current deck has 90 prompts: 30 written for each tone, including the 60 original starter prompts and 30 reviewed additions. Mild draws from 30; After hours mixes two tones for 60; Couples mixes all three for 90, with the broader tone disclosed before consent. The labels are content permissions, not guarantees that every card is spicy. No prompt repeats within a match, but later matches can repeat prompts. Original IDs and content remain stable for persisted decks; see [the question review](docs/question-batch-review.md).

Examples include a mood-killer choice, a hypothetical wrong-chat message, quietly judging somebody's house, and predicting a partner's reaction to “Behave tonight.” No access to actual messages, photos or browsing history exists. No compulsory drinking, sexual dares, graphic sexual content, private-history disclosures or psychological diagnosis is part of the game.

## Delivered and remaining scope

The game uses Cloudflare Workers with SQLite-backed durable rooms and private player projections. Untimed answering is the default. Optional 30/60-second budgets per question are pooled into a shared 2:30/5:00 clock for each five-question answer/prediction phase. Expiry voids only incomplete cards, retaining fully sealed cards. Reveal timing, pause position and scores survive reloads. Local GSAP timelines coordinate phase and mascot motion, respecting reduced motion. Original Web Audio music and effects use independent per-computer controls, saved preferences and gesture unlock; audio is optional to gameplay. Current release identity and browser evidence are in [the handoff](CODEX-HANDOFF.md) and [QA](docs/QA.md).

QR join codes, custom prompts and additional minigames remain future scope. Accounts, public matchmaking, chat/video calling, monetization and live AI are not requirements. The app shell supports a PWA, but physical installation/update/resume and device playtesting remain unverified. QR joining is a desired convenience, not a requirement for two computers to play.

The user approved the devil concept and requested richer reds and lively transitions; preserve that direction. Human gameplay/tone and final visual taste review remain open, as does playtesting the exact stakes and pack mixing. The concept name was selected conversationally, not cleared as a commercial brand.
