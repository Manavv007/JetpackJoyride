// Procedural layers keep the first job independent of network audio.
export function washAudio() {
  const ctx = new AudioContext();
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() - 0.5;
  function layer(kind: BiquadFilterType) {
    const src = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      level = ctx.createGain();
    src.buffer = noise;
    src.loop = true;
    filter.type = kind;
    level.gain.value = 0;
    src.connect(filter).connect(level).connect(ctx.destination);
    src.start(0, Math.random());
    return (v: number, hz: number, tail = 0.09) => {
      const t = ctx.currentTime;
      filter.frequency.setTargetAtTime(hz, t, 0.04);
      level.gain.cancelScheduledValues(t);
      level.gain.setTargetAtTime(v, t, 0.012);
      if (v) level.gain.setTargetAtTime(0, t + 0.055, tail);
    };
  }
  const grit = layer("bandpass"),
    wash = layer("lowpass"),
    drain = layer("bandpass");
  return {
    resume: () => void ctx.resume(),
    stop() {
      grit(0, 500);
      wash(0, 400);
      drain(0, 600);
    },
    tool(stage: number) {
      const pitch = [3100, 1600, 195, 0, 2700, 370, 850, 2150, 3100][stage];
      grit(0.28, pitch, stage === 7 ? 0.55 : 0.13);
      if (stage === 7) drain(0.29, 950, 0.65);
      wash(0.32, stage === 2 ? 260 : 660, 0.11);
    },
    play(speed: number, load: number, out: boolean) {
      grit(0.1 + 0.16 * speed, 580 + 1700 * speed);
      wash(0.25 + 0.44 * load, 210 + load * 520);
      if (out) drain(0.41, 410, 0.38);
    },
  };
}
