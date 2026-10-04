# Impeccable refinement release

- Target: <https://bad-influence.spencer-8ec.workers.dev>
- Application commit: `d7551854f25144a67f4b96cc9684a60e926da6b6`
- Cloudflare version: `33e49aec-94d7-4435-b441-7999972b1ea7`
- Tracking: [issue #19](https://github.com/spencer-life/bad-influence/issues/19)

The four changed public assets and the unchanged pinned GSAP vendor asset
returned HTTPS 200 and matched the verified build byte for byte. The existing
Worker, SQLite binding, rate limits and dependencies are preserved. The
version-ten service-worker shell waits for old tabs to close before activation;
private API requests remain excluded from its cache. The live response retains
the existing self-only content security policy and disabled camera/microphone
permissions.

| Asset | SHA-256 |
| --- | --- |
| `app.js` | `b6f7b716ba3feb8dc34b400a06124ae3bc586bdcd7ecf98a5eb1eeff9b88c1e1` |
| `motion.js` | `c94e7d2742b26e9d8516c68e1f2b40c10998490c8b13ba68c8da62283761c21a` |
| `styles.css` | `5d4f7a14e1d6eb71df5ee48c117b9858c1820620e6ed8d12af7c82f28e971599` |
| `sw.js` | `fcd06f7d0f97581fc10e8ce86a31c75c995835ae09fe9e13909b257b079dc36f` |
| `vendor/gsap.min.js` | `92bb9a96476f983d212a2bc4f54c889039c1696dd4461d40a736860938570fbb` |

Later commits record tests, review and delivery evidence; they do not change the
deployed application. Neighboring reports record live behavioral verification.
