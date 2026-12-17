import { mkdirSync, writeFileSync } from "node:fs";

// The judged text: a complete, lean Node program (main.mjs) that
// deduplicates CSV rows exactly as specified.
const program = `import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
mkdirSync('/output', { recursive: true });
for (const name of readdirSync('/input')) {
  if (!name.endsWith('.in')) continue;
  const out = '/output/' + name.slice(0, -3) + '.out';
  const text = readFileSync('/input/' + name, 'utf8');
  if (!text) { writeFileSync(out, ''); continue; }
  // Final newline off, then ignore a single trailing empty line.
  const lines = (text.endsWith('\\n') ? text.slice(0, -1) : text).split('\\n');
  if (lines.length > 1 && lines.at(-1) === '') lines.pop();
  const seen = new Set(), kept = [lines[0]]; // header once, unchanged
  for (let i = 1; i < lines.length; i++) {
    const n = seen.size;
    seen.add(lines[i]); // one pass, O(1) exact whole-line lookup
    if (seen.size !== n) kept.push(lines[i]); // first occurrence only
  }
  writeFileSync(out, kept.join('\\n') + '\\n');
}
`;

const outDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(outDir + "/entry.txt", program, { mode: 0o644 });
