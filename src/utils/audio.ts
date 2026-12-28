import type { FigureType } from '../types/game';

type AudioContextConstructor = typeof AudioContext;

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;

  try {
    if (!audioCtx) {
      const win = window as Window & { webkitAudioContext?: AudioContextConstructor };
      const Ctor = window.AudioContext ?? win.webkitAudioContext;
      if (!Ctor) return null;
      audioCtx = new Ctor();
    }

    if (audioCtx.state === 'suspended') {
      void audioCtx.resume().catch(() => {});
    }

    return audioCtx;
  } catch {
    return null;
  }
}

interface ToneOptions {
  freq: number;
  endFreq?: number;
  startOffset: number;
  duration: number;
  type?: OscillatorType;
  volume?: number;
}

function playTone(ctx: AudioContext, options: ToneOptions): void {
  const {
    freq,
    endFreq,
    startOffset,
    duration,
    type = 'sine',
    volume = 0.16,
  } = options;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.02, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

function withAudio(enabled: boolean, fn: (ctx: AudioContext) => void): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;
  try {
    fn(ctx);
  } catch {
    // Gracefully ignore playback errors caused by browser policies.
  }
}

export function playCardFlip(enabled: boolean): void {
  withAudio(enabled, (ctx) => {
    playTone(ctx, { freq: 340, endFreq: 640, startOffset: 0, duration: 0.09, type: 'triangle', volume: 0.11 });
    playTone(ctx, { freq: 520, endFreq: 780, startOffset: 0.06, duration: 0.08, type: 'sine', volume: 0.08 });
  });
}

export function playEyesClosedChime(enabled: boolean): void {
  withAudio(enabled, (ctx) => {
    playTone(ctx, { freq: 659.25, startOffset: 0, duration: 0.32, type: 'sine', volume: 0.12 });
    playTone(ctx, { freq: 523.25, startOffset: 0.18, duration: 0.45, type: 'sine', volume: 0.11 });
  });
}

export function playSuccessFanfare(enabled: boolean): void {
  withAudio(enabled, (ctx) => {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      playTone(ctx, {
        freq,
        startOffset: idx * 0.09,
        duration: idx === notes.length - 1 ? 0.42 : 0.18,
        type: 'triangle',
        volume: 0.15,
      });
    });
  });
}

export function playGentleMiss(enabled: boolean): void {
  withAudio(enabled, (ctx) => {
    playTone(ctx, { freq: 329.63, endFreq: 310, startOffset: 0, duration: 0.22, type: 'sine', volume: 0.1 });
    playTone(ctx, { freq: 293.66, endFreq: 261.63, startOffset: 0.18, duration: 0.32, type: 'sine', volume: 0.09 });
  });
}

const HOP_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];

export function playElephantStep(enabled: boolean, stepIndex = 0): void {
  withAudio(enabled, (ctx) => {
    const idx =
      ((Math.trunc(stepIndex) % HOP_NOTES.length) + HOP_NOTES.length) % HOP_NOTES.length;
    const baseFreq = HOP_NOTES[idx];

    playTone(ctx, {
      freq: 185,
      endFreq: 95,
      startOffset: 0,
      duration: 0.1,
      type: 'sine',
      volume: 0.14,
    });
    playTone(ctx, {
      freq: baseFreq * 0.88,
      endFreq: baseFreq * 1.06,
      startOffset: 0.015,
      duration: 0.14,
      type: 'triangle',
      volume: 0.13,
    });
    playTone(ctx, {
      freq: baseFreq * 1.5,
      endFreq: baseFreq * 1.62,
      startOffset: 0.055,
      duration: 0.08,
      type: 'sine',
      volume: 0.05,
    });
  });
}

export function playFigureBoop(enabled: boolean, figure: FigureType = 'elephant'): void {
  withAudio(enabled, (ctx) => {
    switch (figure) {
      case 'elephant': {
        // Cute gentle two-tone playful baby trumpet toot
        playTone(ctx, { freq: 392, endFreq: 523.25, startOffset: 0, duration: 0.1, type: 'triangle', volume: 0.12 });
        playTone(ctx, { freq: 523.25, endFreq: 698.46, startOffset: 0.1, duration: 0.16, type: 'sawtooth', volume: 0.05 });
        playTone(ctx, { freq: 523.25, endFreq: 698.46, startOffset: 0.1, duration: 0.16, type: 'triangle', volume: 0.09 });
        break;
      }
      case 'unicorn': {
        // Shimmering magical ascending sparkle arpeggio
        const sparkle = [659.25, 783.99, 1046.5, 1318.51];
        sparkle.forEach((freq, idx) => {
          playTone(ctx, {
            freq,
            startOffset: idx * 0.055,
            duration: idx === sparkle.length - 1 ? 0.24 : 0.13,
            type: 'sine',
            volume: 0.09,
          });
        });
        break;
      }
      case 'frog':
      case 'bunny': {
        // Bouncy cheerful spring boing
        const low = figure === 'frog' ? 220 : 320;
        const high = figure === 'frog' ? 540 : 720;
        playTone(ctx, { freq: low, endFreq: high, startOffset: 0, duration: 0.12, type: 'sine', volume: 0.14 });
        playTone(ctx, { freq: high, endFreq: high * 0.72, startOffset: 0.1, duration: 0.08, type: 'triangle', volume: 0.08 });
        playTone(ctx, { freq: high * 0.78, endFreq: high * 1.12, startOffset: 0.16, duration: 0.1, type: 'sine', volume: 0.07 });
        break;
      }
      case 'gingerbread-man':
      case 'gingerbread-woman': {
        // Sweet tiny chime/bell ding
        const root = figure === 'gingerbread-woman' ? 1174.66 : 987.77;
        playTone(ctx, { freq: root, startOffset: 0, duration: 0.28, type: 'sine', volume: 0.12 });
        playTone(ctx, { freq: root * 2, startOffset: 0, duration: 0.16, type: 'sine', volume: 0.05 });
        playTone(ctx, { freq: root * 1.25, startOffset: 0.07, duration: 0.22, type: 'triangle', volume: 0.06 });
        break;
      }
      case 'mother-gothel': {
        // Playful dramatic two-note descending-then-twinkle harp pluck
        playTone(ctx, { freq: 587.33, endFreq: 575, startOffset: 0, duration: 0.16, type: 'triangle', volume: 0.12 });
        playTone(ctx, { freq: 440, endFreq: 432, startOffset: 0.11, duration: 0.18, type: 'triangle', volume: 0.11 });
        playTone(ctx, { freq: 880, startOffset: 0.24, duration: 0.22, type: 'sine', volume: 0.08 });
        playTone(ctx, { freq: 1318.51, startOffset: 0.28, duration: 0.18, type: 'sine', volume: 0.04 });
        break;
      }
      case 'lion':
      case 'cat': {
        // Warm friendly playful pop/purr chirp
        const start = figure === 'lion' ? 240 : 480;
        const peak = figure === 'lion' ? 390 : 760;
        playTone(ctx, { freq: start, endFreq: peak, startOffset: 0, duration: 0.11, type: 'triangle', volume: 0.13 });
        playTone(ctx, { freq: start * 0.5, startOffset: 0.02, duration: 0.12, type: 'sine', volume: 0.08 });
        playTone(ctx, { freq: peak, endFreq: peak * 0.85, startOffset: 0.1, duration: 0.1, type: 'sine', volume: 0.08 });
        break;
      }
      case 'mickey':
      case 'minnie': {
        // Cheerful bouncy cartoon double-chirp whistle
        const base = figure === 'minnie' ? 1.12 : 1;
        playTone(ctx, { freq: 587.33 * base, endFreq: 987.77 * base, startOffset: 0, duration: 0.09, type: 'sine', volume: 0.11 });
        playTone(ctx, { freq: 783.99 * base, endFreq: 1318.51 * base, startOffset: 0.1, duration: 0.11, type: 'sine', volume: 0.11 });
        playTone(ctx, { freq: 1174.66 * base, endFreq: 1567.98 * base, startOffset: 0.11, duration: 0.08, type: 'triangle', volume: 0.05 });
        break;
      }
      case 'elsa': {
        // Crystalline shimmering high ice-bell arpeggio
        const iceNotes = [1046.5, 1318.51, 1567.98, 2093, 2637.02];
        iceNotes.forEach((freq, idx) => {
          playTone(ctx, {
            freq,
            startOffset: idx * 0.045,
            duration: idx === iceNotes.length - 1 ? 0.34 : 0.18,
            type: 'sine',
            volume: idx === iceNotes.length - 1 ? 0.07 : 0.085,
          });
        });
        playTone(ctx, { freq: 2093, startOffset: 0.09, duration: 0.24, type: 'triangle', volume: 0.035 });
        break;
      }
      case 'olaf': {
        // Playful bouncy wooden marimba giggle
        const giggle = [523.25, 659.25, 587.33, 783.99];
        giggle.forEach((freq, idx) => {
          playTone(ctx, {
            freq,
            endFreq: freq * 1.04,
            startOffset: idx * 0.065,
            duration: 0.09,
            type: 'triangle',
            volume: 0.11,
          });
          playTone(ctx, {
            freq: freq * 2,
            startOffset: idx * 0.065,
            duration: 0.04,
            type: 'sine',
            volume: 0.035,
          });
        });
        break;
      }
      case 'rapunzel':
      case 'arielle': {
        // Gentle magical harp upward glissando
        const harp =
          figure === 'arielle'
            ? [523.25, 659.25, 783.99, 987.77, 1318.51]
            : [587.33, 739.99, 880, 1174.66, 1479.98];
        harp.forEach((freq, idx) => {
          playTone(ctx, {
            freq,
            startOffset: idx * 0.042,
            duration: idx === harp.length - 1 ? 0.32 : 0.18,
            type: 'triangle',
            volume: 0.085,
          });
          playTone(ctx, {
            freq: freq * 2,
            startOffset: idx * 0.042,
            duration: 0.11,
            type: 'sine',
            volume: 0.03,
          });
        });
        break;
      }
      case 'simba': {
        // Cute warm playful cub chirp/mini-roar
        playTone(ctx, { freq: 293.66, endFreq: 440, startOffset: 0, duration: 0.1, type: 'triangle', volume: 0.12 });
        playTone(ctx, { freq: 220, endFreq: 329.63, startOffset: 0.02, duration: 0.11, type: 'sawtooth', volume: 0.04 });
        playTone(ctx, { freq: 440, endFreq: 349.23, startOffset: 0.09, duration: 0.12, type: 'triangle', volume: 0.1 });
        playTone(ctx, { freq: 196, endFreq: 164.81, startOffset: 0.11, duration: 0.11, type: 'sine', volume: 0.07 });
        break;
      }
      case 'stitch': {
        // Cheeky quick playful alien synth chirp-boop
        playTone(ctx, { freq: 420, endFreq: 1180, startOffset: 0, duration: 0.065, type: 'square', volume: 0.045 });
        playTone(ctx, { freq: 1120, endFreq: 680, startOffset: 0.07, duration: 0.06, type: 'triangle', volume: 0.11 });
        playTone(ctx, { freq: 620, endFreq: 1480, startOffset: 0.135, duration: 0.09, type: 'sawtooth', volume: 0.04 });
        playTone(ctx, { freq: 620, endFreq: 1480, startOffset: 0.135, duration: 0.09, type: 'sine', volume: 0.08 });
        break;
      }
      case 'bisasam': {
        // Warm leafy bubbly double chirp
        playTone(ctx, { freq: 330, endFreq: 523.25, startOffset: 0, duration: 0.095, type: 'sine', volume: 0.12 });
        playTone(ctx, { freq: 493.88, endFreq: 659.25, startOffset: 0.03, duration: 0.075, type: 'triangle', volume: 0.06 });
        playTone(ctx, { freq: 440, endFreq: 698.46, startOffset: 0.105, duration: 0.11, type: 'sine', volume: 0.12 });
        playTone(ctx, { freq: 659.25, endFreq: 880, startOffset: 0.135, duration: 0.08, type: 'triangle', volume: 0.05 });
        break;
      }
      case 'glumanda': {
        // Energetic bright rising fire-crackle pop
        playTone(ctx, { freq: 349.23, endFreq: 698.46, startOffset: 0, duration: 0.085, type: 'triangle', volume: 0.12 });
        playTone(ctx, { freq: 523.25, endFreq: 987.77, startOffset: 0.06, duration: 0.095, type: 'sawtooth', volume: 0.045 });
        playTone(ctx, { freq: 1174.66, endFreq: 1567.98, startOffset: 0.075, duration: 0.045, type: 'triangle', volume: 0.07 });
        playTone(ctx, { freq: 880, endFreq: 1318.51, startOffset: 0.13, duration: 0.1, type: 'sine', volume: 0.085 });
        break;
      }
      case 'schiggy': {
        // Playful splashy water-bubble bloop
        playTone(ctx, { freq: 293.66, endFreq: 587.33, startOffset: 0, duration: 0.08, type: 'sine', volume: 0.13 });
        playTone(ctx, { freq: 440, endFreq: 880, startOffset: 0.075, duration: 0.09, type: 'sine', volume: 0.12 });
        playTone(ctx, { freq: 659.25, endFreq: 1174.66, startOffset: 0.145, duration: 0.075, type: 'sine', volume: 0.09 });
        playTone(ctx, { freq: 1046.5, endFreq: 1396.91, startOffset: 0.16, duration: 0.06, type: 'triangle', volume: 0.04 });
        break;
      }
      case 'pikachu': {
        // Zappy cheerful electric two-tone chirp
        playTone(ctx, { freq: 783.99, endFreq: 1318.51, startOffset: 0, duration: 0.075, type: 'square', volume: 0.04 });
        playTone(ctx, { freq: 783.99, endFreq: 1318.51, startOffset: 0, duration: 0.075, type: 'triangle', volume: 0.1 });
        playTone(ctx, { freq: 1046.5, endFreq: 1760, startOffset: 0.09, duration: 0.11, type: 'sawtooth', volume: 0.04 });
        playTone(ctx, { freq: 1046.5, endFreq: 1760, startOffset: 0.09, duration: 0.11, type: 'sine', volume: 0.1 });
        break;
      }
      case 'evoli': {
        // Sweet bright playful fox trill
        const trill = [659.25, 783.99, 987.77, 1174.66, 1318.51];
        trill.forEach((freq, idx) => {
          playTone(ctx, {
            freq,
            endFreq: freq * 1.05,
            startOffset: idx * 0.042,
            duration: idx === trill.length - 1 ? 0.18 : 0.085,
            type: idx % 2 === 0 ? 'sine' : 'triangle',
            volume: idx === trill.length - 1 ? 0.1 : 0.085,
          });
        });
        break;
      }

      // Minecraft (5)
      case 'mc-steve':
      case 'mc-alex': {
        // 8-bit block-place pop + bright XP-orb ding
        const base = figure === 'mc-alex' ? 1.12 : 1;
        playTone(ctx, { freq: 260 * base, endFreq: 390 * base, startOffset: 0, duration: 0.06, type: 'square', volume: 0.05 });
        playTone(ctx, { freq: 880 * base, endFreq: 1318.51 * base, startOffset: 0.075, duration: 0.13, type: 'sine', volume: 0.1 });
        break;
      }
      case 'mc-creeper': {
        // Rising hiss followed by a playful soft pop
        playTone(ctx, { freq: 620, endFreq: 1480, startOffset: 0, duration: 0.14, type: 'sawtooth', volume: 0.035 });
        playTone(ctx, { freq: 180, endFreq: 65, startOffset: 0.15, duration: 0.14, type: 'triangle', volume: 0.16 });
        break;
      }
      case 'mc-enderman': {
        // Mysterious teleport warp sweep
        playTone(ctx, { freq: 220, endFreq: 880, startOffset: 0, duration: 0.12, type: 'sine', volume: 0.11 });
        playTone(ctx, { freq: 880, endFreq: 260, startOffset: 0.11, duration: 0.16, type: 'triangle', volume: 0.09 });
        break;
      }
      case 'mc-pig': {
        // Cute double piggy oink-oink
        playTone(ctx, { freq: 240, endFreq: 330, startOffset: 0, duration: 0.08, type: 'sawtooth', volume: 0.055 });
        playTone(ctx, { freq: 260, endFreq: 360, startOffset: 0.1, duration: 0.09, type: 'sawtooth', volume: 0.055 });
        break;
      }

      // Dinosaurier (5)
      case 'dino-trex':
      case 'dino-raptor': {
        // Friendly mighty dino roar
        const base = figure === 'dino-raptor' ? 1.35 : 1;
        playTone(ctx, { freq: 150 * base, endFreq: 240 * base, startOffset: 0, duration: 0.12, type: 'sawtooth', volume: 0.07 });
        playTone(ctx, { freq: 240 * base, endFreq: 115 * base, startOffset: 0.1, duration: 0.18, type: 'triangle', volume: 0.14 });
        break;
      }
      case 'dino-triceratops': {
        // Heavy stomp + horn blast
        playTone(ctx, { freq: 130, endFreq: 65, startOffset: 0, duration: 0.1, type: 'sine', volume: 0.18 });
        playTone(ctx, { freq: 220, endFreq: 293.66, startOffset: 0.09, duration: 0.16, type: 'sawtooth', volume: 0.06 });
        break;
      }
      case 'dino-brachio': {
        // Gentle long-neck low hum
        playTone(ctx, { freq: 146.83, endFreq: 196, startOffset: 0, duration: 0.18, type: 'triangle', volume: 0.14 });
        playTone(ctx, { freq: 196, endFreq: 164.81, startOffset: 0.16, duration: 0.16, type: 'sine', volume: 0.11 });
        break;
      }
      case 'dino-stego': {
        // Playful back-plate xylophone steps
        [392, 493.88, 587.33, 440].forEach((freq, idx) => {
          playTone(ctx, { freq, startOffset: idx * 0.055, duration: 0.09, type: 'triangle', volume: 0.1 });
        });
        break;
      }

      // KPop Dämonen Hunter (5)
      case 'kpop-rumi': {
        // Sparkling K-Pop chord + sword swish
        playTone(ctx, { freq: 523.25, startOffset: 0, duration: 0.16, type: 'triangle', volume: 0.09 });
        playTone(ctx, { freq: 659.25, startOffset: 0.04, duration: 0.16, type: 'triangle', volume: 0.09 });
        playTone(ctx, { freq: 987.77, endFreq: 1760, startOffset: 0.08, duration: 0.14, type: 'sine', volume: 0.09 });
        break;
      }
      case 'kpop-mira': {
        // Catchy K-Pop synth pop-pop
        playTone(ctx, { freq: 659.25, endFreq: 880, startOffset: 0, duration: 0.08, type: 'triangle', volume: 0.11 });
        playTone(ctx, { freq: 880, endFreq: 1318.51, startOffset: 0.09, duration: 0.11, type: 'sine', volume: 0.11 });
        break;
      }
      case 'kpop-zoey': {
        // Bright bubbly Maknae arpeggio
        [698.46, 880, 1046.5, 1396.91].forEach((freq, idx) => {
          playTone(ctx, { freq, startOffset: idx * 0.045, duration: 0.1, type: 'sine', volume: 0.095 });
        });
        break;
      }
      case 'kpop-jinu': {
        // Smooth idol synth slide
        playTone(ctx, { freq: 329.63, endFreq: 493.88, startOffset: 0, duration: 0.11, type: 'triangle', volume: 0.11 });
        playTone(ctx, { freq: 493.88, endFreq: 659.25, startOffset: 0.1, duration: 0.13, type: 'sine', volume: 0.1 });
        break;
      }
      case 'kpop-derpy': {
        // Playful blue tiger purr-chirp + bell
        playTone(ctx, { freq: 340, endFreq: 520, startOffset: 0, duration: 0.1, type: 'triangle', volume: 0.11 });
        playTone(ctx, { freq: 1174.66, startOffset: 0.09, duration: 0.18, type: 'sine', volume: 0.08 });
        break;
      }

      // Hot Wheels Rennflitzer & Motorräder (5)
      case 'racer-flame':
      case 'racer-shark': {
        // Fast race car vroom-vroom!
        const pitch = figure === 'racer-shark' ? 1.15 : 1;
        playTone(ctx, { freq: 140 * pitch, endFreq: 360 * pitch, startOffset: 0, duration: 0.13, type: 'sawtooth', volume: 0.065 });
        playTone(ctx, { freq: 220 * pitch, endFreq: 480 * pitch, startOffset: 0.11, duration: 0.14, type: 'sawtooth', volume: 0.055 });
        break;
      }
      case 'racer-monster': {
        // Deep monster truck engine + cheerful horn
        playTone(ctx, { freq: 95, endFreq: 165, startOffset: 0, duration: 0.14, type: 'sawtooth', volume: 0.075 });
        playTone(ctx, { freq: 392, startOffset: 0.13, duration: 0.07, type: 'square', volume: 0.05 });
        playTone(ctx, { freq: 493.88, startOffset: 0.21, duration: 0.09, type: 'square', volume: 0.05 });
        break;
      }
      case 'moto-cross':
      case 'moto-neon': {
        // Sporty motorbike rev!
        const pitch = figure === 'moto-neon' ? 1.25 : 1;
        playTone(ctx, { freq: 180 * pitch, endFreq: 520 * pitch, startOffset: 0, duration: 0.15, type: 'sawtooth', volume: 0.06 });
        playTone(ctx, { freq: 520 * pitch, endFreq: 260 * pitch, startOffset: 0.14, duration: 0.12, type: 'triangle', volume: 0.09 });
        break;
      }

      // Karls Erdbeerhof & Karls Bande (6)
      case 'karls-karlchen': {
        // Warm cheerful bear hum + strawberry pop
        playTone(ctx, { freq: 220, endFreq: 329.63, startOffset: 0, duration: 0.12, type: 'triangle', volume: 0.13 });
        playTone(ctx, { freq: 523.25, endFreq: 659.25, startOffset: 0.11, duration: 0.1, type: 'sine', volume: 0.1 });
        break;
      }
      case 'karls-karla': {
        // Bright playful strawberry giggle
        [587.33, 783.99, 987.77].forEach((freq, idx) => {
          playTone(ctx, { freq, endFreq: freq * 1.08, startOffset: idx * 0.055, duration: 0.09, type: 'sine', volume: 0.1 });
        });
        break;
      }
      case 'karls-poggy': {
        // Silly frog professor ribbit-boing
        playTone(ctx, { freq: 210, endFreq: 540, startOffset: 0, duration: 0.09, type: 'triangle', volume: 0.13 });
        playTone(ctx, { freq: 260, endFreq: 680, startOffset: 0.11, duration: 0.11, type: 'triangle', volume: 0.12 });
        break;
      }
      case 'karls-hummi': {
        // Buzzing cheerful bumblebee hum
        playTone(ctx, { freq: 195, endFreq: 245, startOffset: 0, duration: 0.11, type: 'sawtooth', volume: 0.055 });
        playTone(ctx, { freq: 245, endFreq: 210, startOffset: 0.1, duration: 0.12, type: 'sawtooth', volume: 0.05 });
        break;
      }
      case 'karls-raupi': {
        // Cute caterpillar tip-toe crawl
        [440, 493.88, 523.25, 659.25].forEach((freq, idx) => {
          playTone(ctx, { freq, startOffset: idx * 0.045, duration: 0.065, type: 'sine', volume: 0.09 });
        });
        break;
      }
      case 'karls-knolli': {
        // Comical bouncy potato bloop-boing
        playTone(ctx, { freq: 185, endFreq: 370, startOffset: 0, duration: 0.12, type: 'sine', volume: 0.14 });
        playTone(ctx, { freq: 310, endFreq: 210, startOffset: 0.11, duration: 0.11, type: 'triangle', volume: 0.1 });
        break;
      }
      // Extra Disney & Princes (10)
      case 'flynn':
      case 'eric':
      case 'aladdin':
      case 'kristoff':
      case 'charming': {
        const base = figure === 'eric' ? 1.08 : figure === 'aladdin' ? 1.15 : figure === 'charming' ? 1.22 : 1;
        playTone(ctx, { freq: 392 * base, startOffset: 0, duration: 0.09, type: 'triangle', volume: 0.11 });
        playTone(ctx, { freq: 523.25 * base, startOffset: 0.08, duration: 0.14, type: 'triangle', volume: 0.12 });
        break;
      }
      case 'belle':
      case 'jasmin':
      case 'moana': {
        const notes = figure === 'belle' ? [587.33, 739.99, 880] : figure === 'jasmin' ? [523.25, 659.25, 987.77] : [493.88, 659.25, 783.99];
        notes.forEach((f, i) => playTone(ctx, { freq: f, startOffset: i * 0.05, duration: 0.14, type: 'sine', volume: 0.09 }));
        break;
      }
      case 'donald': {
        playTone(ctx, { freq: 440, endFreq: 580, startOffset: 0, duration: 0.07, type: 'sawtooth', volume: 0.06 });
        playTone(ctx, { freq: 460, endFreq: 620, startOffset: 0.08, duration: 0.08, type: 'sawtooth', volume: 0.06 });
        break;
      }
      case 'baymax': {
        playTone(ctx, { freq: 330, startOffset: 0, duration: 0.12, type: 'sine', volume: 0.12 });
        playTone(ctx, { freq: 440, startOffset: 0.12, duration: 0.16, type: 'sine', volume: 0.11 });
        break;
      }
    }
  });
}

export function playVictoryFanfare(enabled: boolean): void {
  withAudio(enabled, (ctx) => {
    const melody: Array<{ freq: number; offset: number; duration: number }> = [
      { freq: 523.25, offset: 0, duration: 0.16 },
      { freq: 659.25, offset: 0.13, duration: 0.16 },
      { freq: 783.99, offset: 0.26, duration: 0.18 },
      { freq: 1046.5, offset: 0.42, duration: 0.34 },
      { freq: 783.99, offset: 0.68, duration: 0.16 },
      { freq: 1046.5, offset: 0.84, duration: 0.65 },
    ];
    for (const note of melody) {
      playTone(ctx, {
        freq: note.freq,
        startOffset: note.offset,
        duration: note.duration,
        type: 'triangle',
        volume: 0.16,
      });
      playTone(ctx, {
        freq: note.freq * 0.5,
        startOffset: note.offset,
        duration: note.duration,
        type: 'sine',
        volume: 0.08,
      });
    }
  });
}

export function playTimerEnd(enabled: boolean): void {
  withAudio(enabled, (ctx) => {
    for (let i = 0; i < 3; i++) {
      playTone(ctx, {
        freq: 880,
        startOffset: i * 0.24,
        duration: 0.18,
        type: 'sine',
        volume: 0.15,
      });
    }
  });
}

export function playTimerTick(enabled: boolean): void {
  withAudio(enabled, (ctx) => {
    // Crisp, soft wooden tick/tock cue for the final countdown seconds
    playTone(ctx, {
      freq: 860,
      endFreq: 480,
      startOffset: 0,
      duration: 0.048,
      type: 'triangle',
      volume: 0.095,
    });
    playTone(ctx, {
      freq: 1420,
      endFreq: 920,
      startOffset: 0,
      duration: 0.022,
      type: 'sine',
      volume: 0.04,
    });
  });
}

function getGermanVoice(synth: SpeechSynthesis): SpeechSynthesisVoice | null {
  try {
    const voices = synth.getVoices();
    const exactMatch = voices.find((v) => v.lang.toLowerCase() === 'de-de');
    if (exactMatch) return exactMatch;
    return voices.find((v) => v.lang.toLowerCase().startsWith('de')) ?? null;
  } catch {
    return null;
  }
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore errors when speech synthesis cannot be cancelled.
  }
}

export function speakGerman(text: string, enabled: boolean): void {
  if (!enabled || !text.trim()) return;
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

  try {
    const synth = window.speechSynthesis;
    synth.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'de-DE';
    utterance.rate = 0.94;
    utterance.pitch = 1.05;

    const germanVoice = getGermanVoice(synth);
    if (germanVoice) {
      utterance.voice = germanVoice;
    }

    synth.speak(utterance);
  } catch {
    // Gracefully ignore speech synthesis errors in unsupported environments.
  }
}
