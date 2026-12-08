import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

export function renderTranscript(board, media) {
  const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const time = seconds => `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="description" content="Verbatim narration transcript of the approved FocusLoop native-screen walkthrough, using independent synthetic test captures.">
  <title>FocusLoop — walkthrough transcript</title>
  <link rel="stylesheet" href="../styles.css">
</head>
<body>
  <a class="skip-link" href="#main">Skip to transcript</a>
  <main id="main" class="wrap section">
    <a href="../index.html#walkthrough">← Return to the walkthrough</a>
    <p class="eyebrow">NATIVE SCREEN WALKTHROUGH · SYNTHETIC TEST CAPTURES</p>
    <h1>FocusLoop walkthrough transcript</h1>
    <p>Verbatim spoken narration from the approved 86.02-second video. Local synthetic speech; independent native test screenshots, not a continuous live interaction recording. The browser preview is a separate simulation. Native permissions, persistence, reminders, physical folding and TalkBack are not verified by it.</p>
    <p>Native reference ${escape(board.nativeVersion)} · ${escape(board.sourceCommit.slice(0, 7))}. Media assembly date ${escape(board.updated)}; this is historical media, not a new native verification run.</p>
    <nav aria-label="Transcript chapters"><ol>
${board.segments.map((s, i) => `      <li><a href="#${escape(s.id)}">${time(media.segments[i].start)} — ${escape(s.title.replaceAll('\n', ' '))}</a></li>`).join('\n')}
    </ol></nav>
${board.segments.map((s, i) => `    <section class="section" aria-labelledby="${escape(s.id)}"><h2 id="${escape(s.id)}">${time(media.segments[i].start)} — ${escape(s.title.replaceAll('\n', ' '))}</h2><p data-narration="${escape(s.id)}">${escape(s.narration)}</p></section>`).join('\n')}
    <p>Finishing a session is separate from reporting an outcome. No effectiveness or native release-readiness claim is made. Captures and narration are retained; no new device interaction or personal usage recording was performed.</p>
    <a href="walkthrough.vtt">English WebVTT captions</a>
  </main>
</body>
</html>
`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const board = JSON.parse(await readFile(new URL('../media/storyboard.json', import.meta.url), 'utf8'));
  const media = JSON.parse(await readFile(new URL('../media/build-info.json', import.meta.url), 'utf8'));
  await writeFile(new URL('../media/transcript.html', import.meta.url), renderTranscript(board, media));
  console.log('Wrote standalone transcript from authentic retained narration; no media regeneration.');
}
