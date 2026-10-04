# Compact reveal release

Target: <https://bad-influence.spencer-8ec.workers.dev>  
Application commit: `60140c1951341cb9d97337bc2d0fe52b7eb5cec1`  
Cloudflare version: `3aa4c64b-9363-49ca-8417-45c6a6931728`  
Delivery tracking: [issue #17](https://github.com/spencer-life/bad-influence/issues/17)

The four changed public assets returned HTTPS 200 and matched the verified build
byte for byte. Worker rules, SQLite storage, rate limits and dependencies are
unchanged. The version-nine cache includes the new reaction module and still
waits for old tabs to close before activation.

| Asset | SHA-256 |
| --- | --- |
| `app.js` | `68c0fb2823c346228ae0593c87323337221d8d51d862041b2d84f4a8cdec547e` |
| `styles.css` | `455c16660489fc23b5e830fed60ff1ec557cba902059a57b7e8159853156a301` |
| `sw.js` | `6f423769910d097769bdc68499ec30fb2d2f58bd33f07d90c62895b364921f2a` |
| `verdicts.js` | `c2ce7d240c437d352091506ced76415979acc22f646aa25b3445a675ec47e407` |

The application commit was preserved from the side conversation. Later delivery
commits record verification and tracking only. See the complete browser-game
report in this folder for live behavioral evidence.
