const narration = $input.first().json.narration;
const PACE = 2.3;
const PAUSE = 0.3;
const MAX = 58;

const chunks = [];
for (const sentence of narration.split(/(?<=[.!?]["'”’]?)\s+/)) {
  const words = sentence.split(' ').filter(Boolean);
  if (!words.length) continue;
  const size = Math.ceil(words.length / Math.ceil(words.length / 6));
  for (let i = 0; i < words.length; i += size) {
    const part = words.slice(i, i + size);
    chunks.push({
      text: part.join(' '),
      duration: part.length / PACE,
      pause: i + size >= words.length ? PAUSE : 0
    });
  }
}

const total = chunks.reduce((sum, c) => sum + c.duration + c.pause, 0);
const scale = Math.min(1, MAX / total);

let time = 0;
const captions = chunks.map(c => {
  const caption = {
    text: c.text,
    start: +time.toFixed(2),
    length: +(c.duration * scale).toFixed(2)
  };
  time += (c.duration + c.pause) * scale;
  return caption;
});

return [{ json: {
  content: [{ type: 'text', text: JSON.stringify({ captions, total_seconds: +time.toFixed(2) }) }]
}}];