import washer from "./foley/washer";
import sprayer from "./foley/sprayer";
import rotary from "./foley/rotary";
import blade from "./foley/blade";
import extractor from "./foley/extractor";
import dryer from "./foley/dryer";
import fizz from "./foley/fizz";

// Original generated foley. Each mono MP3 has a 400 ms equal-power
// crossfade baked into its loop. Decode once, including for offline play.
export function washAudio() {
  const ctx = new AudioContext();
  const clips = [washer, sprayer, rotary, blade, extractor, dryer, fizz].map(
    (encoded) =>
      ctx
        .decodeAudioData(
          Uint8Array.from(atob(encoded), (c) => c.charCodeAt(0)).buffer,
        )
        .catch(() => null),
  );
  const index = [0, 1, 2, 3, 0, 4, 5, 6, 0];
  const levels = [0.24, 0.23, 0.24, 0.34, 0.2, 0.26, 0.27];
  const cutoff = [5100, 4800, 3200, 6100, 3150, 3900, 5800];
  let current = -1,
    generation = 0;
  let source: AudioBufferSourceNode | undefined;
  let level: GainNode | undefined;
  let timer: number | undefined;
  function stop() {
    window.clearTimeout(timer);
    generation++;
    current = -1;
    const t = ctx.currentTime;
    level?.gain.setTargetAtTime(0, t, 0.025);
    source?.stop(t + 0.16);
    source = undefined;
    level = undefined;
  }
  let volume = 0,
    rate = 1;
  function start(id: number, strength = 1, pitch = 1) {
    volume = levels[id] * strength;
    rate = pitch;
    if (id === current) {
      level?.gain.setTargetAtTime(volume, ctx.currentTime, 0.045);
      source?.playbackRate.setTargetAtTime(rate, ctx.currentTime, 0.075);
      return;
    }
    stop();
    current = id;
    const ticket = generation;
    void clips[id].then((buffer) => {
      if (ticket !== generation || !buffer) return;
      source = ctx.createBufferSource();
      level = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = cutoff[id];
      filter.Q.value = -3;
      source.buffer = buffer;
      source.loop = true;
      source.playbackRate.value = rate;
      level.gain.value = 0;
      level.gain.setTargetAtTime(volume, ctx.currentTime, 0.035);
      source.connect(filter).connect(level).connect(ctx.destination);
      source.start(0, id === 3 ? 0 : Math.random() * buffer.duration);
    });
  }
  return {
    resume: () => void ctx.resume(),
    stop,
    tool(stage: number, quiet = false) {
      start(index[stage], quiet && stage === 5 ? 0.38 : 1);
    },
    play(speed: number, load: number, out: boolean) {
      start(
        3,
        0.42 + 0.32 * speed + 0.26 * load + (out ? 0.13 : 0),
        0.9 + 0.19 * speed,
      );
      window.clearTimeout(timer);
      timer = window.setTimeout(stop, 155);
    },
  };
}
