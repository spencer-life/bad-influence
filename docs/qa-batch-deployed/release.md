# Batch release identity

Target: <https://bad-influence.spencer-8ec.workers.dev>  
Application commit: `9fd5c846a48365cf9a4ad6289b99807076979a94`  
Cloudflare version: `967c407f-baac-42d7-ab91-7acf59e2a5b0`

## Public asset verification

Every file below returned HTTPS 200 and matched the built candidate byte for byte.
The application retains its self-only content-security policy. No new provider,
dependency, remote font, audio asset, rate-limit configuration or database binding
was introduced.

| File | SHA-256 |
| --- | --- |
| `app.js` | `7aa05e99da742b05695d1ba5a4f780a02980f021d876d73515f1e22851b1afc7` |
| `audio.js` | `65692b7a3dba24b06ab3b310db52d1250feaa899a7d1f71709d9691af569b3fd` |
| `motion.js` | `8d30e51881bb7f032fba96a556cec36fd9495a68ff6df2ddd7ab13abc19b02eb` |
| `styles.css` | `8c294dc913effa91a9a8b97fc1a514c11529f325d66222167008479c4df9ecbd` |
| `sw.js` | `575b3d0c616b5221f8dac393a94a4aabb5d7d1c2a9ea4a2fa8f9c22adbe46f15` |
| `shared/engine.mjs` | `f5a2b4a722259f940979f9c44db9a2d7177f2c2834b68657404c548f5905efb5` |
| `vendor/gsap.min.js` | `92bb9a96476f983d212a2bc4f54c889039c1696dd4461d40a736860938570fbb` |

Full game and focused nickname browser results are recorded separately in this
folder. Classic compatibility evidence is in
[the live motion report](../qa-batch-classic-deployed/browser-motion.md).
