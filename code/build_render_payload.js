const story = $('Parse Story1').first().json;
const s = $('Settings1').first().json;
const W = 58;

// 1. Captions from Claude (fallback: even split)
let captions = [];

try {
  let t = ($json.content || [])
    .filter(c => c.type === 'text')
    .map(c => c.text)
    .join('');

  t = t.replace(/```json/gi, '').replace(/```/g, '').trim();

  const o = JSON.parse(
    t.slice(t.indexOf('{'), t.lastIndexOf('}') + 1)
  );

  captions = (o.captions || [])
    .filter(c =>
      c.text &&
      Number.isFinite(Number(c.start)) &&
      Number(c.length) > 0
    )
    .map(c => ({
      text: String(c.text),
      start: Number(c.start),
      length: Number(c.length)
    }));

} catch (e) {
  captions = [];
}

// Fallback captions
if (!captions.length) {
  const words = story.narration.split(/\s+/).filter(Boolean);
  const chunk = 5;
  const per = W / Math.ceil(words.length / chunk);

  for (let i = 0; i * chunk < words.length; i++) {
    captions.push({
      text: words.slice(i * chunk, i * chunk + chunk).join(' '),
      start: +(i * per).toFixed(2),
      length: +per.toFixed(2)
    });
  }
}

captions = captions
  .filter(c => c.start < W)
  .map(c => ({
    ...c,
    length: Math.min(c.length, W - c.start)
  }));

// 2. Caption clips
const css =
  "p{font-family:'Montserrat ExtraBold',sans-serif;font-size:64px;color:#ffffff;text-align:center;text-shadow:0 0 10px #000,0 0 10px #000;line-height:1.2;margin:0;}";

const captionClips = captions.map(c => ({
  asset: {
    type: 'html',
    html: '<p>' + c.text.replace(/</g, '&lt;') + '</p>',
    css,
    width: 900,
    height: 400
  },
  start: c.start,
  length: c.length,
  position: 'center'
}));

// 3. Background video (optional)
const bgClips = s.background_video_url
  ? [{
      asset: {
        type: 'video',
        src: s.background_video_url,
        volume: 0
      },
      start: 0,
      length: W,
      fit: 'cover'
    }]
  : [];

// 4. Voice narration
const voiceClip = {
  asset: {
    type: 'text-to-speech',
    text: story.narration,
    voice: s.narrator_voice || 'Joanna'
  },
  start: 0,
  length: 'auto'
};

// 5. Build tracks
const tracks = [
  { clips: captionClips },
  { clips: bgClips },
  { clips: [voiceClip] }
];

// IMPORTANT: Remove all empty tracks
const validTracks = tracks.filter(
  track => Array.isArray(track.clips) && track.clips.length > 0
);

// 6. Final render payload
return [{
  json: {
    caption_count: captions.length,

    render_payload: {
      timeline: {
        background: '#0b0f1a',
        tracks: validTracks
      },

      output: {
        format: 'mp4',
        resolution: 'hd',
        aspectRatio: '9:16'
      }
    }
  }
}];
