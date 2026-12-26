/* TIDE WELL • continuous crossing of a moving, one-way deck. Screen y is down. */
(function (api) {
  if (typeof module === 'object') module.exports = api;
  else globalThis.WellLift = api;
})((() => {
  const hz = 120, dt = 1 / hz;
  const deck = (k, {base=360, amplitude=48, cycles=480, phase=0} = {}) =>
    base - amplitude * Math.sin(2 * Math.PI * (k+phase) / cycles);
  // Interpolate relative height only between consecutive fixed steps.
  function crossing(f0, f1, d0, d1) {
    const r0 = f0 - d0, r1 = f1 - d1;
    if (r0 > 1e-8 || r1 < -1e-8 || r1 - r0 <= 1e-8) return null;
    return Math.min(1, Math.max(0, -r0 / (r1 - r0)));
  }
  function carry(state, k, jump = false, cfg = {}) {
    const top0 = deck(k,cfg), top1 = deck(k+1,cfg);
    if (state.on && !jump) return {y:top1, v:0, on:true};
    let v = (state.on && jump ? -485 : state.v) + 1000 * dt;
    const next = state.y + v * dt;
    const t = crossing(state.y, next, top0, top1);
    return t === null ? {y:next, v, on:false} : {y:top1, v:0, on:true, t};
  }
  return {hz,dt,deck,crossing,carry};
})());
