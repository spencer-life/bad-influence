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

60 original starter prompts: 20 Mild, 20 After hours, 20 Couples. Mild draws only from Mild; After hours mixes Mild and After hours; Couples mixes all three, with the broader tone disclosed before consent. The labels are content permissions, not guarantees that every card is spicy. No prompt repeats within a match, but later matches can repeat prompts.

Examples include a mood-killer choice, a hypothetical wrong-chat message, quietly judging somebody's house, and predicting a partner's reaction to “Behave tonight.” No access to actual messages, photos or browsing history exists. No compulsory drinking, sexual dares, graphic sexual content, private-history disclosures or psychological diagnosis is part of the game.

## Not in this release

Persistent production rooms, deployed hosting, QR join codes, final install/update instructions, sound design, public matchmaking, accounts, chat/video calling, monetization, live AI, custom prompts and additional minigames. QR joining is a desired convenience, not a requirement for two computers to play.

The name, palette, exact stakes, pack mixing, round count and copy have not received final user design/playtest approval. The concept name was selected conversationally, not cleared as a commercial brand.
