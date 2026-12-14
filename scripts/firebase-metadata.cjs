const fs = require("node:fs");
const { firebase, vercel } = require("../src/utils/hostingOrigins.json");

const path = "build/index.html";
const html = fs.readFileSync(path, "utf8");
if (!html.includes(vercel)) throw new Error("Expected Vercel URLs in the built metadata.");
fs.writeFileSync(path, html.replaceAll(vercel, firebase));
