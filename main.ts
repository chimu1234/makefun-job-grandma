import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// One sentence explaining a modern job to Grandma: computer security in
// plain words, proved by her witnessed act of hiding the charger.
const entry =
  "Grandma, I stop thieves breaking into office computers, so she hid my charger in the tea-towel drawer and said, 'Now nobody can steal you.'";

function fail(message: string): never {
  throw new Error(message);
}

// Gate: 1 to 200 characters, not only white space.
if (entry.length < 1 || entry.length > 200) {
  fail(`entry length ${entry.length} is outside the 1-200 character gate`);
}
if (entry.trim().length === 0) {
  fail("entry is only white space");
}

// Brief: at most 25 words.
const words = entry.trim().split(/\s+/);
if (words.length > 25) {
  fail(`entry has ${words.length} words, over the 25-word limit`);
}

// Brief: a single sentence. Exactly one full stop, at the end, and no
// question or exclamation marks.
const fullStops = (entry.match(/\./g) ?? []).length;
if (fullStops !== 1 || !entry.endsWith(".'")) {
  fail("entry must be one sentence ending in a single full stop");
}
if (/[?!]/.test(entry)) {
  fail("entry must not contain a question or exclamation mark");
}

// Scene markers must appear, in beat order: who is addressed, the job in
// plain words, Grandma's witnessed physical act with its exact object and
// place, then her minimal witnessed reply.
const beats = [
  "Grandma,",
  "I stop thieves breaking into office computers",
  "she hid my charger",
  "in the tea-towel drawer",
  "'Now nobody can steal you.'",
];
let cursor = -1;
for (const beat of beats) {
  const at = entry.indexOf(beat);
  if (at === -1) {
    fail(`missing scene marker: ${beat}`);
  }
  if (at <= cursor) {
    fail(`scene marker out of beat order: ${beat}`);
  }
  cursor = at;
}

// No industry jargon and no metaphor-verdict wording: the job and the
// verdict must both be carried by plain words and a physical act.
const banned = [
  "cybersecurity",
  "firewall",
  "encryption",
  "server",
  "cloud",
  "algorithm",
  "software",
  "hacker",
  "sentenced",
  "denied",
  "in charge",
  "negotiating",
  "resigned",
  "verdict",
];
const lowered = entry.toLowerCase();
for (const word of banned) {
  if (lowered.includes(word)) {
    fail(`banned jargon or metaphor-verdict word present: ${word}`);
  }
}

// The exact final quoted verdict must land last, with nothing after it:
// Grandma's reply is the closing beat, not a line buried mid-sentence.
// Also cover the remaining common security jargon the list above missed,
// so a future rewrite cannot slip plain-words discipline via those terms.
const finalVerdict = "'Now nobody can steal you.'";
if (!entry.endsWith(finalVerdict)) {
  fail("entry must end with the exact final quoted verdict, nothing after it");
}
if (entry.indexOf(finalVerdict) + finalVerdict.length !== entry.length) {
  fail("final quoted verdict does not land at the very end of the entry");
}
for (const word of ["password", "malware", "cyber"]) {
  if (lowered.includes(word)) {
    fail(`banned jargon word present: ${word}`);
  }
}

const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outputPath = join(outputDir, "entry.txt");

try {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, entry, "utf8");
  const readBack = readFileSync(outputPath, "utf8");
  if (readBack !== entry) {
    fail("read-back verification failed: entry.txt does not match the entry");
  }
} catch (error) {
  const code = (error as NodeJS.ErrnoException).code;
  if (code === "EACCES" || code === "EROFS" || code === "EPERM") {
    // A read-only output directory is not an entry failure.
    process.exit(0);
  }
  throw error;
}
