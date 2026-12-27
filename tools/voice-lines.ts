/** Lists the fixed lines recorded for the branch, with the voice that says it. Used by tools/voices.py.
 *
 * Batch 1 (by how often each voice is heard): Eva the guide (most), the
 * loudspeaker announcer, Raj (the first-floor class narrator), Meera
 * (reception and three desks) and the desk teller's panel lines. English
 * first; the class keeps all three languages. Everything else — other
 * characters for now, and anything dynamic — uses the device voice. */
import { readFileSync } from "fs";
import { STAFF, type Job } from "../src/bank/staff";
import { REPLY } from "../src/sbi/greetings";
import { ARRIVED, VOICE_OF, clipKey, type Voice } from "../src/sbi/voices";

const out = new Map<string, { key: string; voice: Voice; lang: string; text: string }>();
const add = (voice: Voice, lang: string, text: string): void => {
  const key = clipKey(voice, lang, text);
  if (text.trim()) out.set(key, { key, voice, lang, text });
};
const line = (voice: Voice, l: readonly string[]): void =>
  (["en", "hi", "mr"] as const).forEach((lang, i) => add(voice, lang, l[i] ?? ""));

for (const [job, o] of Object.entries(STAFF)) {
  const v = VOICE_OF[job as Job];
  if (v !== "raj" && v !== "meera") continue; // batch 1 staff voices
  add(v, "en", o.hello[0]);
  for (const a of o.answers) add(v, "en", a.say[0]);
}
for (const r of Object.values(REPLY)) add("eva", "en", r[0]);

// Texts that live inside the code of the world, the guide and the desks
const src = (f: string) => readFileSync(`src/${f}`, "utf8");
const strings = (s: string) => [...s.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => JSON.parse(`"${m[1]}"`) as string);
const world = src("sbi/world.ts");
for (const m of world.matchAll(/^ {2}ts\("[^\n]*/gm)) {
  const parts = strings(m[0]);
  const text = parts[2] ?? "";
  add("eva", "en", text);
  // The headset arrival line: title, then the first sentence of the description.
  add("eva", "en", `${parts[1] ?? ""}. ${text.split(". ")[0]}.`);
}
add("eva", "en", ARRIVED);
add("eva", "en", "Let us start. Walk with me, we will see both floors.");
const guide = src("sbi/guide.ts");
for (const m of guide.matchAll(/\btext = (?:contextLead \+ )?("(?:[^"\\]|\\.)*")/g)) add("eva", "en", JSON.parse(m[1]));
for (const m of guide.matchAll(/this\.say\(\s*("(?:[^"\\]|\\.)*")/g)) add("eva", "en", JSON.parse(m[1]));
for (const f of ["bank/desks.tsx", "bank/missions.tsx"])
  for (const m of src(f).matchAll(/speak\((?:out \? )?t\((.*?)\)(?: : t\((.*?)\))?\)/g))
    for (const part of [m[1], m[2]]) if (part && !part.includes("`")) add("teller", "en", strings(part)[0] ?? "");
const app = src("App.tsx");
for (const l of strings(app.match(/const announcements = \[([\s\S]*?)\n {6}\];/)![1])) add("speaker", "en", l);
for (let n = 1; n <= 99; n++) add("speaker", "en", `Token number ${n}, please proceed to the counter.`);
const lectureStrings = strings(app.match(/const LECTURE[^=]*= \[([\s\S]*?)\n\];/)![1]);
for (let i = 0; i + 2 < lectureStrings.length; i += 3) line("raj", lectureStrings.slice(i, i + 3));
process.stdout.write(JSON.stringify([...out.values()], null, 1));
