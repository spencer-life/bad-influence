"""Bundle this dependency-free starter into a standalone, offline demo HTML file.
No production secrets, runtime installs, remote fonts, or external assets are embedded.
"""

import base64
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
parts = []
for path in [
    "shared/prompts.mjs",
    "shared/engine.mjs",
    "public/demo.js",
    "public/motion.js",
    "public/app.js",
]:
    text = (ROOT / path).read_text()
    text = re.sub(r"^import .*?;\n", "", text, flags=re.M)
    text = re.sub(r"^export ", "", text, flags=re.M)
    parts.append(text)
js = "\n\n".join(parts).replace("</script", "<\\/script")
# Keep the generated artwork local in the standalone demo as well.
for asset in (ROOT / "public/assets").glob("*.webp"):
    source = "/assets/" + asset.name
    encoded = "data:image/webp;base64," + base64.b64encode(asset.read_bytes()).decode()
    js = js.replace(source, encoded)
css = (ROOT / "public/styles.css").read_text()
html = (ROOT / "public/index.html").read_text()
html = re.sub(r"  <link .*?\n", "", html)
html = re.sub(r'  <script type="module".*?</script>\n', "", html)
html = html.replace("</head>", "<style>" + css + "</style>\n</head>")
html = html.replace(
    "</body>",
    '<script>globalThis.BAD_INFLUENCE_PREVIEW=true;</script>\n<script type="module">'
    + js
    + "</script>\n</body>",
)
output = ROOT.parent / "Bad-Influence-Preview.html"
output.write_text(html)
print(output)
