import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import { runInNewContext } from 'node:vm';

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
const redirects = JSON.parse(read('src/data/redirects.json'));
const tools = JSON.parse(read('src/data/tools.json'));
for (const slug of ['rive', 'jitter', 'lottiefiles', 'gsap', 'spline', 'blender']) {
  assert(!tools.some(t => t.slug === slug), `${slug} must remain unknown`);
  for (const prefix of ['tools', 'alternatives']) {
    assert(!redirects.some(r => r.source === `/${prefix}/${slug}`));
  }
}
assert.match(read('next.config.ts'), /import redirectList from "\.\/src\/data\/redirects\.json"/);
assert.match(read('next.config.ts'), /return \(redirectList[\s\S]*\.map\(/);
assert(redirects.some(r => r.source === '/tools/blender-mcp' && r.destination === '/category/agent-skills'));
assert.match(read('src/data/hubs.ts'), /slug: "agent-skills"/);
for (const route of ['src/app/(en)/tools/[slug]/page.tsx', 'src/app/(en)/alternatives/[tool]/page.tsx']) {
  assert.match(read(route), /if \(!tool\) notFound\(\)/);
}
console.log('PASS 1: all 12 redirect sources removed; config and unknown-tool 404 handling preserved.');

// Execute the production cleaner without loading the app or installing dependencies.
const source = read('src/lib/catalog.ts').split('export function cleanEvidenceSnippet')[1].split('\nexport function hasEvidence')[0];
const clean = runInNewContext(stripTypeScriptTypes(`function cleanEvidenceSnippet${source}\ncleanEvidenceSnippet;`));
const oldEddie = [
  'Codex, Cursor & API Every edit is a tool your agent can call. New iMessage Text Eddie a clip.',
  "Codex OpenAI's coding agent: app, CLI and IDE Cursor The AI code editor GitHub Copilot's.",
  'Dubbing Transcription in 97 languages Work anywhere Web app Mac and Windows Claude & ChatGPT Codex, Cursor, Devin and.',
  'DaVinci Resolve, Final Cut Pro and Avid. dji_glacier_ridge.mp4 glacier_hike_gopro.mp4 talent_interview.mxf New project.',
  'Video Editing Motion Graphics Audio Tools Product Library.',
  'Claude ChatGPT Codex Cursor all your favorite editing products.',
  'This evidence starts like a sentence but ends with an unfinished',
];
for (const snippet of oldEddie) assert.equal(clean(snippet), undefined, snippet);
const eddie = tools.find(t => t.slug === 'eddie');
for (const [key, snippet] of Object.entries(eddie.evidence)) {
  assert.match(snippet, /^[A-Z].*[.!?]$/);
  assert.equal(clean(snippet), snippet, key);
}
const good = 'Works with Claude, ChatGPT and Codex to edit your video projects.';
assert.equal(clean(good), good);
const long = 'This is a complete introduction to the video editing workflow. ' + 'The remaining sentence '.repeat(15) + 'ends here.';
assert.equal(clean(long), 'This is a complete introduction to the video editing workflow.');
assert.equal(clean('An extremely long sentence ' + 'with more words '.repeat(20) + 'ends here.'), undefined);
console.log('PASS 2: all 11 Eddie quotes survive; nav fragments, filenames and incomplete text are dropped.');
assert.match(read('src/components/views/home-view.tsx'), /src=\{zh \? "\/how-to-zh.webp" : "\/how-to.webp"\}/);
console.log('PASS 3: Chinese image is locale-specific; English keeps its original asset.');
