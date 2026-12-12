# Pixel Rhythms Jukebox · Golden Playthrough

**Sun Through Water** is a 93-second music video with five places to change its picture. The original plays from beginning to end on its own. Each column of glass pads holds a phrase and its variations.

## Play a first pass

1. Open `index.html` in a desktop browser. In a fresh clone, choose **Open local cuts** and select the three original MP4s together. Their names are `Sun-Through-Water-v03.mp4`, `Sun-Through-Water-v04.mp4` and `Sun-Through-Water-v05.mp4`. Use the complete 1:33 exports.
2. Press **Play with sound**. Follow the lights on the top row. During the first 45 seconds, tap **Aurora** or press **R**. The pad pulses while queued. At 0:45 the snow takes over. The figure at the pool returns at 0:53.33.
3. Try **Free play** and tap **Aurora** to jump straight to its loop. **More takes** reveals **Through Glass** in the same column. Switch back to **Playthrough** to carry on from the current position.

The private hosted edition comes with the media already prepared. The public branch contains code only. The local file picker keeps video on this device. Closing the tab ends the session and releases local file access. No SDK, account, API key or paid generation is needed.

## Play the score

| Original | Variation | More takes | Start |
| --- | --- | --- | --- |
| 1 · Petals | Q · Jellyfish | A · Halo | 0:00 |
| 2 · Shore | W · Sun Well | S · Reflections | 0:13.33 |
| 3 · Orchard | E · Lux Harp | D · Roots | 0:26.67 |
| 4 · Bell Vault | R · Aurora | F · Through Glass | 0:45 |
| 5 · Return | T · Spiral | G · Moon Tide | 1:00 |

In **Playthrough**, press a pad in a future column to queue a choice. The active column can switch pictures immediately. A choice in an earlier column is kept for replay. The top pad of each column restores that phrase. Reset restores every phrase without moving the clock. Space pauses or resumes playback. Shift + R restarts with your choices.

**Record** captures the picture canvas and the master audio on this device. Stop, then Save before closing the tab. Only the latest completed recording is held. Browser support determines the output format. A short desktop Chrome test produced a WebM with video and audible music.

## How the timing works

[The score](golden/score.js) uses source frames at 24 fps. The end of each range is exclusive. The pool from frame 1280 through 1439 and the coda from 2080 always use the original. Three pictures share v04's time and continuous soundtrack. The two alternate players stay muted. Halo screens v03 over v04. Other pads use prepared editorial passages.

[The player](golden/player.js) corrects alternate playback drift against v04. During a late seek it shows the original until the alternate is ready. Three concurrent decoders can be demanding, especially on mobile. Free play seeks to repeat the musical phrase and can have a small gap at the loop point. This experiment uses a fixed mix and authored cues.

## Prepare a local hosted copy

For repeat sessions with the original files, Python 3 and FFmpeg with libx264 can prepare smaller copies once. Run these commands from the repository root, replacing the path with your folder.

```powershell
python golden/prepare.py "D:\Path\To\Cuts"
python -m http.server 8000 --bind 127.0.0.1
```

Open [the local Jukebox](http://127.0.0.1:8000/). Stop the server with Ctrl+C. Prepared files live in the ignored `media/` directory. The conversion writes a poster, one audiovisual base and two silent video tracks. Only the prepared Site includes those assets.

Run `node golden/score.test.cjs` to check all 243 paths at every frame. The earlier [classic instrument](classic.html) and [Omni experiment](omni/README.md) remain available.

Visual music by KP · Pixel Rhythms · Krea, Daydream and Reactor H3.
