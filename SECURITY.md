# Security

This private playtest supports the current default-branch release. Report
concerns directly to the repository owner through an existing private channel.
Contributors with repository access may open a private repository issue when it
contains no secrets. Do not publish credentials or sensitive exploit details.

Room codes locate a game; high-entropy session tokens authorize player actions.
The browser keeps its session in local storage. Invite links contain only the
room code, and the server projects each player's state separately. Displays
receive public state and cannot submit answers. Avoid sharing codes beyond
your intended group, and clear browser storage on shared computers.

Room state expires after two hours of inactivity or twelve hours total.
Only current-match state is retained; there is no analytics or answer archive.
API responses are uncached. Accepted commands are persisted before success.

Gitleaks scans Git history; actionlint and zizmor audit workflows. Automated
privacy, authorization, payload, concurrency and persistence checks protect
the primary game boundaries. They do not replace an adversarial load audit.
