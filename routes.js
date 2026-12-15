// Piecewise straight runs with quadratic corners; distances are in metres.
const mod = (a, b) => ((a % b) + b) % b;
export function assignRoute(actor, index) {
  const pedestrian = actor.type === "walk",
    animal = actor.type === "cow";
  let width = 1 + (index % 3),
    height = 1 + (Math.floor(index / 3) % 3);
  const col = (index * 17 + Math.floor(index / 2)) % (5 - width);
  const row = (index * 11 + Math.floor(index / 4) + 1) % (5 - height);
  const reverse = index % 2 !== 0;
  const margin = (pedestrian ? 6.56 : animal ? 4 : 2.65) * (reverse ? -1 : 1);
  let left = -84 + 42 * col - margin,
    right = left + 42 * width + 2 * margin;
  let top = -84 + 42 * row - margin,
    bottom = top + 42 * height + 2 * margin;
  const corners = [
    [left, top],
    [right, top],
    [right, bottom],
    [left, bottom],
  ];
  if (reverse) corners.reverse();
  let points = [];
  const radius = pedestrian ? 0.84 : animal ? 2 : 4.5;
  for (let i = 0; i < 4; i++) {
    let [x, z] = corners[i],
      prev = corners[(i + 3) % 4],
      next = corners[(i + 1) % 4];
    for (let j = 0; j <= 7; j++) {
      const u = j / 7;
      const toward = (v, a, b) =>
        v +
        radius * (Math.sign(a - v) * (1 - u) ** 2 + Math.sign(b - v) * u * u);
      points.push([toward(x, prev[0], next[0]), toward(z, prev[1], next[1])]);
    }
  }
  const segments = [];
  let end = 0;
  for (let i = 0; i < points.length; i++) {
    const [x, z] = points[i],
      [xx, zz] = points[(i + 1) % points.length];
    const dx = xx - x,
      dz = zz - z,
      length = Math.hypot(dx, dz);
    const steps = Math.max(1, Math.round(length / 42));
    for (let j = 0; j < steps; j++) {
      let dwell = 0;
      if (length > 12) {
        if (actor.g.kind === "bus") dwell = 3;
        else if (pedestrian) dwell = (i + index) % 3 === 0 ? 5 : 0;
        else if (animal) dwell = 7;
        else dwell = (index + i) % 4 === 0 ? 1.6 : 0;
      }
      const run = length / steps / actor.v;
      segments.push({
        x: x + (j * dx) / steps,
        z: z + (j * dz) / steps,
        dx: dx / steps,
        dz: dz / steps,
        start: end,
        run,
        dwell,
      });
      end += run + dwell;
    }
  }
  actor.route = {
    segments,
    period: end,
    offset: mod(actor.phase * 7 + index * 11, end),
  };
  actor.delay = 0;
}
export function locate(actor, clock) {
  const { segments, period, offset } = actor.route;
  const phase = mod(clock + offset - actor.delay, period);
  const seg =
    segments.find((s) => s.start + s.run + s.dwell >= phase) || segments[0];
  const age = phase - seg.start;
  const idle = age > seg.run * 0.5 && age < seg.run * 0.5 + seg.dwell;
  const u = idle
    ? 0.5
    : (age - (age > seg.run * 0.5 ? seg.dwell : 0)) / seg.run;
  return {
    x: seg.x + seg.dx * u,
    z: seg.z + seg.dz * u,
    angle: Math.atan2(-seg.dx, -seg.dz),
    idle,
  };
}
