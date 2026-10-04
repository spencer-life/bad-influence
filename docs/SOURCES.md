# Sources and provenance

## User context

The selected game concept, desktop-first requirement, phone/party/PWA interests, restrained adult tone, lightweight design preference and flexible hosting came from this conversation. The detailed current implementation is assistant-created starter work and has not been playtested or visually approved by the user.

Relevant saved Library references were consulted: `07-DESIGN-QUALITY-GUARDRAILS.md` (product-specific composition, hierarchy before decoration, subtraction), `08-TYPOGRAPHY-GUIDE.md` (deliberate obtainable fonts, constrained font count, loading cost), and `01-handoff-to-codex.md` (transfer intent and decisions while leaving live implementation inspection to Codex). Native GPT design Pages were not available. Saved copies are not asserted to be the latest canonical Pages.

## Primary external references

- Vercel Web Design Guidelines skill: <https://github.com/vercel-labs/agent-skills/blob/main/skills/web-design-guidelines/SKILL.md>
- Vercel Web Interface Guidelines: <https://github.com/vercel-labs/web-interface-guidelines/blob/main/command.md>
- Vercel WebSockets: <https://vercel.com/docs/functions/websockets>
- Cloudflare Durable Objects overview: <https://developers.cloudflare.com/durable-objects/>
- Cloudflare in-memory state: <https://developers.cloudflare.com/durable-objects/reference/in-memory-state/>
- MDN Server-sent events: <https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events>
- MDN installable PWAs: <https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable>

Vercel's documentation describes WebSocket support in beta and the need for external coordination/state across function instances. No claim that Vercel lacks all WebSocket support is intended. The current starter uses HTTP actions plus server-sent events, not a Vercel production adapter.

## Repository baseline and tooling boundary

User-designated baseline: <https://github.com/spencer-life/project-template> and `docs/git-workflow.md`. Repository reads returned 404 here, so its contents were not read or reproduced. No Git initialization, repository creation or push was performed.

The Vercel connector successfully returned the user's workspace context. The actions exposed to this chat were read/inspection actions; no deployment was performed. This is a tooling limit in this session, not a statement that the Vercel product or all versions of its plugin cannot deploy.

No external fonts, private assets, licensed game questions, live personal data, actual browser histories, private messages or analytics are included in the deliverable. App icons are simple locally generated artwork; screenshots show a simulated player and game. Auth tokens arise at runtime and are not bundled.
