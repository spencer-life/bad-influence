# Bad Influence credentials

Keep secrets, real secret references, room tokens and private answers out of
commits, issues, logs, screenshots and chat. Ordinary tests and CI do not need
production credentials. Local room state and generated browser artifacts remain
ignored. [SECURITY.md](../SECURITY.md) owns vulnerability reporting.

Reuse the environment's existing approved GitHub and Cloudflare authentication.
Credentials establish access, not permission to deploy or change account policy.
Do not replace working credential helpers or copy tokens between sessions.

When Proton Pass is the configured credential source, use its available skill
and `pass-cli run` with default masking to inject secrets only into the consuming
command. Preserve the protected session/profile. Use a protected ignored file
of references only if needed; never write resolved plaintext secrets. The
repository does not depend on a personal skill path or vault item. Keep remote
agent-reason metadata concise when the configured access flow requires it.

If access is missing, complete independent work and escalate the concrete
credential-dependent blocker through approved mechanisms. Never request a token
in chat. Cloud environment settings are separate from setup exports; verify the
consumer can actually access its credentials.

Add CI secrets or a trusted credential-dependent job only for an authorized real
consumer. Keep tokens scoped, expiring and separate from personal sessions;
exclude untrusted PR code. Do not use `pull_request_target`, broad exports,
masked-output bypasses or cached sessions as shortcuts. Inspect state before
retrying an external mutation; authentication is not evidence it failed safely.
