# Bad Influence — continue the game

Build Bad Influence into a usable web party game. The user selected the concept: answer a cheeky four-choice question privately, predict someone else's choice, put game points behind that confidence, then reveal and score.

The primary use is the user and his girlfriend, each playing entirely on their own computer. Neither should need a phone, shared TV, screen share or non-playing host. Support phones and larger parties through the same responsive game; an optional shared display and PWA are also desired. Adult humor, swearing and innuendo are welcome, but not graphic or extreme. Keep it genuinely fun with only two players.

The user wants a lightweight interface without generic “AI” styling. Reference his current GPT design Pages when accessible and Vercel's design guidance. Native Pages were unavailable in this chat; saved Web Design Lab quality/typography references and Vercel's official Web Interface Guidelines were consulted instead. The current warm-paper/red design is an unapproved first proposal, not a locked direction.

A runnable starter, standalone simulated preview, build plan and test evidence are attached. Inspect the implementation and `README.md`, `PRODUCT.md`, `DESIGN.md`, `BUILD-PLAN.md` and `docs/QA.md` rather than rebuilding from this summary. The included server supports real independent sessions but stores rooms only in process memory. A public release needs durable room state and integrated device testing. The preview is not an online game.

29 Node checks and 10 standalone browser checks passed here. The real-browser/network suite remains unpassed because the managed browser blocked localhost navigation. Physical-device, deployed-room, persistence and PWA-installation behavior were not verified. No remote repository or public deployment was created.

The user explicitly allowed Vercel, Netlify or Cloudflare and then prioritized building correctly over forcing deployment here. Hosting and framework are not locked. The build plan recommends evaluating Cloudflare Durable Objects first; Vercel remains an option with appropriate shared state. Existing gameplay/scoring details are playtest choices, not requirements to preserve at the cost of a better game.

Continue practical implementation, preserving intent and useful tested work. Inspect the actual environment, current source, credentials and deployment capabilities yourself. For Git work, follow <https://github.com/spencer-life/project-template> and its docs/git-workflow.md, subject to the target repository's rules. This chat could not read that template; do not infer its current contents. Report genuine blockers and the remaining verification honestly rather than calling a static preview a finished multiplayer release.

Useful references: <https://vercel.com/docs/functions/websockets> ; <https://developers.cloudflare.com/durable-objects/> ; <https://github.com/vercel-labs/agent-skills/tree/main/skills/web-design-guidelines> .
