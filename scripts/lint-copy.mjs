import fs from "node:fs";
import path from "node:path";

const ROOTS = ["src", "client/src", "launch-pack"];
const issues = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(ts|tsx|md|html)$/.test(entry.name)) {
      const txt = fs.readFileSync(full, "utf8");
      const lines = txt.split(/\r?\n/);
      const isDeFiCopy = /guides-(de|fi)-\d|seo-text|langmenu|langs\.ts|i18n\.ts/.test(full.replace(/\\/g, "/"));
      lines.forEach((line, idx) => {
        if (line.includes("\u2014")) issues.push(`${full}:${idx + 1}: em-dash found`);
        // German and Finnish copy: no en-dash either (ranges are written with "bis" / "-")
        if (isDeFiCopy && line.includes("\u2013")) issues.push(`${full}:${idx + 1}: en-dash found in de/fi copy`);
        // No orange anywhere (hex family of oranges and the word)
        if (/#(f97316|ea580c|fb923c|f59e0b|d97706|fdba74|c2410c|ff8c00|ffa500|ff7f00|ed8936|dd6b20)\b/i.test(line) || /\borange\b|\bnaranja\b/i.test(line)) {
          if (!/lint-ignore-orange/.test(line)) issues.push(`${full}:${idx + 1}: orange colour found`);
        }
        // Check double hyphen outside CSS custom properties (--var), HTML/TS comments (<!-- / //), TS decrement, or CLI flags
        const stripped = line
          .replace(/--[a-zA-Z][a-zA-Z0-9-]*/g, "")
          .replace(/<!--|-->/g, "")
          .replace(/\/\/.*$/g, "");
        if (/(\s--\s|^--\s|\s--$)/.test(stripped)) issues.push(`${full}:${idx + 1}: double-hyphen prose found`);
      });
    }
  }
}

for (const r of ROOTS) walk(r);
console.log("LINT COPY ISSUES:", issues.length);
if (issues.length) {
  console.log(issues.join("\n"));
  process.exit(1);
}
