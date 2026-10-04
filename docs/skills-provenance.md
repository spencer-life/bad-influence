# Design skill provenance

The project-scoped `web-design-guidelines` skill comes from
[Vercel Labs agent-skills](https://github.com/vercel-labs/agent-skills/tree/063bee94c3f4df8453406c830b0a7df0f2860278/skills/web-design-guidelines).
The reviewed upstream ref is `063bee94c3f4df8453406c830b0a7df0f2860278`.
`skills-lock.json` records the installer source hash; the local skill file has
only Markdown lint formatting applied. Vercel's author attribution is retained.
The inspected upstream tree did not include a LICENSE or NOTICE file.

Fresh interface guidance was read from
[Vercel web-interface-guidelines](https://github.com/vercel-labs/web-interface-guidelines/blob/main/command.md).
Local design-taste-frontend guidance was applied to home/invitation typography
and spacing within its landing-page scope. Multiplayer interaction uses native
HTML controls, the included product/design brief and the Vercel guidelines.
Modern web guidance informed native validation/error announcement behavior.
No React migration or heavy UI dependency was introduced for these skills.

The motion continuation consulted local `animate` and its recipes, GSAP core,
timeline and performance guidance, and Motion guidance. The `find-skills`
leaderboard/search identified the official
[GreenSock GSAP skills](https://github.com/greensock/gsap-skills); those skills
were already available locally. Native CSS transitions and the Web Animations
API cover this game's short entrances, feedback and coordinated reveals, so
there is no additional runtime dependency. Modern web guidance was searched
before client implementation, and Vercel's current interface guidelines were
retrieved again for the motion/accessibility review.
