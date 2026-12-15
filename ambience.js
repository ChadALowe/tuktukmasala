// Short plucked strings, paired drums and an airy reed lead, synthesized locally.
export function soundtrack(ctx) {
  const mix = ctx.createGain();
  mix.gain.value = 0.55;
  mix.connect(ctx.destination);
  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  let values = noise.getChannelData(0);
  for (let i = 0; i < values.length; i++) values[i] = Math.random() * 2 - 1;
  function texture(hz, pan) {
    const source = ctx.createBufferSource(),
      filter = ctx.createBiquadFilter(),
      gain = ctx.createGain(),
      pos = ctx.createStereoPanner();
    filter.type = "bandpass";
    filter.frequency.value = hz;
    filter.Q.value = 0.75;
    gain.gain.value = 0;
    source.buffer = noise;
    source.loop = true;
    source.connect(filter).connect(gain).connect(pos).connect(mix);
    source.start();
    pos.pan.value = pan;
    return (volume) => gain.gain.setTargetAtTime(volume, ctx.currentTime, 0.13);
  }
  const rain = texture(4400, 0.13),
    tyres = texture(620, -0.23),
    sizzle = texture(7800, -0.75),
    crowd = texture(380, 0.4);
  function sound(time, hz, length, level, wave = "sine", end = hz) {
    const tone = ctx.createOscillator(),
      gain = ctx.createGain();
    tone.type = wave;
    tone.frequency.setValueAtTime(hz, time);
    tone.frequency.exponentialRampToValueAtTime(end, time + length * 0.55);
    gain.gain.setValueAtTime(0.00001, time);
    gain.gain.linearRampToValueAtTime(level, time + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.00001, time + length);
    tone.connect(gain).connect(mix);
    tone.start(time);
    tone.stop(time + length + 0.01);
  }
  const riffs = [
    [0, 2, 3, 7, 10, 7, 5, 2, 0, 3, 5, 7, 12, 10, 7, 3],
    [0, 4, 7, 12, 7, 4, 9, 4, 7, 9, 12, 16, 14, 12, 9, 7],
    [0, 1, 5, 7, 8, 7, 5, 1, 12, 8, 7, 5, 7, 5, 1, 0],
  ];
  let next = 0,
    step = 0;
  return ({ silent, wet, velocity, kitchen, people, station }) => {
    let now = ctx.currentTime;
    mix.gain.setTargetAtTime(silent ? 0 : 0.55, now, 0.035);
    if (silent) return;
    rain(wet ? 0.129 : 0);
    tyres(Math.min(0.104, velocity * 0.005));
    sizzle(kitchen * 0.079);
    crowd(people * 0.013);
    if (!station) return;
    next = Math.max(next, now);
    while (next < now + 0.12) {
      const index = step++ % 16,
        bpm = [0, 113, 139, 89][station],
        beat = 15 / bpm;
      const root = [0, 220, 196, 246.94][station],
        f = root * 2 ** (riffs[station - 1][index] / 12);
      if (index % 4 === 0) {
        sound(next, 183, 0.24, 0.145, "sine", 61);
        sound(next, root * 0.5, beat * 4, 0.046, "triangle");
      }
      if (index % 4 === 2) sound(next, 328, 0.12, 0.11, "triangle", 166);
      if (index % 2 || station === 2)
        sound(next, 1630, 0.045, 0.024, "square", 920);
      if (index !== 7 && index !== 13) {
        sound(
          next,
          f * 0.983,
          beat * 3,
          0.097,
          station === 2 ? "triangle" : "sine",
          f,
        );
        sound(next, f * 2.02, beat * 1.25, 0.044, "sine", f * 2);
        if (station === 3) sound(next, f * 3.01, beat * 4, 0.029);
      }
      next += beat;
    }
  };
}
