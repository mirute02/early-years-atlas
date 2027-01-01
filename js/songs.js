/* Early Years Atlas — melody lines and a tiny Web Audio player.
 * Only tunes whose notes are well established are listed here; every song in
 * the collection also links out to a recording search.
 * Note format: "<pitch><octave>/<beats>", "r/<beats>" is a rest. */
(function (global) {
  'use strict';

  const twinkleA = 'C4/1 C4/1 G4/1 G4/1 A4/1 A4/1 G4/2 F4/1 F4/1 E4/1 E4/1 D4/1 D4/1 C4/2';
  const twinkleB = 'G4/1 G4/1 F4/1 F4/1 E4/1 E4/1 D4/2';
  const chochoA = 'G4/1 E4/1 E4/2 F4/1 D4/1 D4/2 C4/1 D4/1 E4/1 F4/1 G4/1 G4/1 G4/2';
  const chochoB = 'G4/1 E4/1 E4/1 E4/1 F4/1 D4/1 D4/1 D4/1 C4/1 E4/1 G4/1 G4/1 E4/1 E4/1 E4/2';

  const MELODIES = {
    chocho: { tempo: 138, notes: `${chochoA} ${chochoB} D4/1 D4/1 D4/1 D4/1 D4/1 E4/1 F4/2 E4/1 E4/1 E4/1 E4/1 E4/1 F4/1 G4/2 ${chochoB}` },
    twinkle: { tempo: 104, notes: `${twinkleA} ${twinkleB} ${twinkleB} ${twinkleA}` },
    brahms: { tempo: 80, notes: 'E4/0.5 E4/0.5 G4/1.5 E4/0.5 E4/1 G4/2 E4/0.5 G4/0.5 C5/1 B4/1.5 A4/0.5 A4/1 G4/1 D4/0.5 E4/0.5 F4/1 D4/1 D4/0.5 E4/0.5 F4/2 D4/0.5 F4/0.5 B4/0.5 A4/0.5 G4/1 B4/1 C5/2' },
    jacques: { tempo: 112, notes: 'C4/1 D4/1 E4/1 C4/1 C4/1 D4/1 E4/1 C4/1 E4/1 F4/1 G4/2 E4/1 F4/1 G4/2 G4/0.5 A4/0.5 G4/0.5 F4/0.5 E4/1 C4/1 G4/0.5 A4/0.5 G4/0.5 F4/0.5 E4/1 C4/1 C4/1 G3/1 C4/2 C4/1 G3/1 C4/2' },
    kaeru: { tempo: 112, notes: 'C4/1 D4/1 E4/1 F4/1 E4/1 D4/1 C4/2 E4/1 F4/1 G4/1 A4/1 G4/1 F4/1 E4/2 C4/1 r/1 C4/1 r/1 C4/1 r/1 C4/1 r/1 C4/0.5 C4/0.5 D4/0.5 D4/0.5 E4/0.5 E4/0.5 F4/0.5 F4/0.5 E4/1 D4/1 C4/2' }
  };

  const SEMITONE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function frequency(name) {
    const m = /^([A-G])(#?)(\d)$/.exec(name);
    if (!m) return 0;
    const midi = 12 * (Number(m[3]) + 1) + SEMITONE[m[1]] + (m[2] ? 1 : 0);
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  let ctx = null;
  let active = null; // { id, nodes, timer, onEnd }

  function stop() {
    if (!active) return;
    const done = active;
    active = null;
    clearTimeout(done.timer);
    done.nodes.forEach((n) => { try { n.stop(); } catch (e) { /* already stopped */ } });
    if (done.onEnd) done.onEnd();
  }

  // Plays a melody once. Returns false when audio is unavailable.
  function play(id, onEnd) {
    stop();
    const melody = MELODIES[id];
    const Ctor = global.AudioContext || global.webkitAudioContext;
    if (!melody || !Ctor) return false;
    if (!ctx) ctx = new Ctor();
    if (ctx.state === 'suspended') ctx.resume();
    const beat = 60 / melody.tempo;
    let at = ctx.currentTime + 0.08;
    const nodes = [];
    melody.notes.split(/\s+/).forEach((token) => {
      const [pitch, beats] = token.split('/');
      const length = Number(beats) * beat;
      const freq = frequency(pitch);
      if (freq) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0, at);
        gain.gain.linearRampToValueAtTime(0.22, at + 0.02);
        gain.gain.setValueAtTime(0.22, at + Math.max(0.03, length * 0.7));
        gain.gain.linearRampToValueAtTime(0, at + length * 0.96);
        osc.connect(gain).connect(ctx.destination);
        osc.start(at);
        osc.stop(at + length);
        nodes.push(osc);
      }
      at += length;
    });
    const entry = { id, nodes, onEnd };
    entry.timer = setTimeout(() => { if (active === entry) stop(); }, (at - ctx.currentTime) * 1000 + 120);
    active = entry;
    return true;
  }

  global.EarlyYearsSongs = {
    has: (id) => Object.prototype.hasOwnProperty.call(MELODIES, id),
    play,
    stop,
    playingId: () => (active ? active.id : null)
  };
})(window);
