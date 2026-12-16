const input = $input.first().json;
let raw = input.content ?? input.message?.content ?? input.message?.text ?? input.text ?? input.response ?? input.output;
if (!raw) throw new Error('No story content received from Ollama.');

let story;
if (typeof raw === 'object') {
  story = raw;
} else {
  raw = String(raw).trim().replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/i, '');
  const start = raw.indexOf('{');
  if (start === -1) throw new Error('No JSON object found in Ollama response.');
  const text = raw.slice(start);
  let depth = 0, inStr = false, esc = false, end = -1;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (esc) { esc = false; continue; }
    if (c === '\\' && inStr) { esc = true; continue; }
    if (c === '"') { inStr = !inStr; continue; }
    if (!inStr) {
      if (c === '{') depth++;
      if (c === '}') { depth--; if (depth === 0) { end = i; break; } }
    }
  }
  if (end === -1) throw new Error('Ollama returned incomplete JSON. Run again.');
  try { story = JSON.parse(text.slice(0, end + 1)); }
  catch (e) { throw new Error('JSON parsing failed: ' + e.message); }
}

const clean = s => String(s || '').replace(/\s+/g, ' ').trim();
let title = clean(story.title);
const description = clean(story.description);
const narration = clean(story.narration || story.story);
const hook = clean(story.hook) || narration.split(/(?<=[.!?])\s/)[0] || '';

let hashtags = (Array.isArray(story.hashtags) ? story.hashtags : [])
  .map(h => clean(h).replace(/\s+/g, '')).filter(Boolean)
  .map(h => h.startsWith('#') ? h : '#' + h);
for (const must of ['#roblox', '#shorts']) {
  if (!hashtags.map(h => h.toLowerCase()).includes(must)) hashtags.push(must);
}
hashtags = [...new Set(hashtags)].slice(0, 10);

const tags = (Array.isArray(story.tags) ? story.tags : [])
  .map(t => clean(t).replace(/^#/, '')).filter(Boolean).slice(0, 15);

const wordCount = narration ? narration.split(' ').length : 0;
const errors = [];
if (!title) errors.push('title');
if (!description) errors.push('description');
if (wordCount < 90 || wordCount > 150) errors.push('narration length ' + wordCount + ' words (need 90-150)');

// Final upload package (title / description / hashtags / tags)
if (title.length > 90) title = title.slice(0, 87).trim() + '...';
const uploadTitle = (title + ' #shorts').length <= 100 ? title + ' #shorts' : title;
const uploadDescription = description + '\n\n' + hashtags.join(' ');

const ok = errors.length === 0;
return [{ json: {
  is_valid: ok,
  validation_error: ok ? '' : 'Story invalid: ' + errors.join(', '),
  title, description, hook, narration, word_count: wordCount,
  hashtags, tags,
  upload_title: uploadTitle,
  upload_description: uploadDescription,
  upload_tags: tags.join(',')
}}];
