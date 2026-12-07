// يولّد lib/fonts/ogData.ts (الخطوط base64) باش تتحمّل في الـWorker بلا fetch.
import fs from "fs";
const ar=fs.readFileSync("lib/fonts/cairo-ar-700.ttf").toString("base64");
const la=fs.readFileSync("node_modules/@fontsource/cairo/files/cairo-latin-700-normal.woff").toString("base64");
fs.writeFileSync("lib/fonts/ogData.ts",`// مولّد بـ scripts/og_fonts_b64.mjs — ما تعدّلوش باليد. Cairo (OFL-1.1).\nexport const AR="${ar}";\nexport const LA="${la}";\n`);
