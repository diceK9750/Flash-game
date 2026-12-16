"use strict";
// Optional synthesis only: no assets and no audio work before a gesture. Each SPECIAL has its own SE.
Hop.Audio = {
  context: null,
  muted: false,
  active: new Set(),
  storageKey: "truck-crash-se-muted-v1",
  loadMute() {
    try { this.muted = window.localStorage.getItem(this.storageKey) === "true"; }
    catch { /* Keep the session preference if storage is unavailable. */ }
  },
  setMuted(muted) {
    this.muted = !!muted;
    if (this.muted) Hop.Score.silence();
    try { window.localStorage.setItem(this.storageKey, String(this.muted)); } catch {}
  },
  unlock() {
    if (this.muted) return;
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      this.context ||= new Context();
      Hop.Score.open(this.context);
      if (this.context.state === "suspended") this.context.resume()?.catch(() => {});
    } catch { this.context = null; }
  },
  // Per-SPECIAL synthesized SE (no files). Voices: [kind, start s, duration s, peak, ...params].
  //   ["tone", t, dur, peak, wave, f0, f1, attack]           oscillator, exponential pitch glide f0 -> f1
  //   ["noise", t, dur, peak, filter, f0, f1, Q]              seeded noise through a swept biquad
  // The summed voice peaks are scaled down to specialPeakCap so stacked voices never clip.
  specialPeakCap: 0.16,
  specialRecipes: {
    // 爆裂斜光 (魔法使い): comic paper/wood burst + unchanged rising sweep + sparkle
    SPECIAL_BOOST: [["noise", 0, 0.45, 0.09, "bandpass", 3200, 1100, 1.1], ["tone", 0, 0.16, 0.06, "triangle", 1100, 550, 0.0025],
      ["tone", 0.06, 0.55, 0.045, "sawtooth", 180, 1500, 0.03], ["tone", 0.46, 0.3, 0.03, "sine", 1760, 2350, 0.01]],
    // 巨神昇天拳 (武闘家): three identical comic paper/wood strikes; original two rising hops retained
    SPECIAL_BOUNCE: [0, 0.09, 0.18].flatMap(t => [["noise", t, 0.06, 0.07, "bandpass", 2600, 1200, 1.1], ["tone", t, 0.09, 0.06, "triangle", 980, 490, 0.0015]])
      .concat([["tone", 0.3, 0.26, 0.035, "square", 300, 900, 0.01], ["tone", 0.46, 0.3, 0.035, "square", 450, 1350, 0.01]]),
    // 戦陣突破 (戦士): original metallic clang + comic midrange impact + original wind rush
    SPECIAL_DASH: [["tone", 0, 0.55, 0.03, "triangle", 220, 214, 0.002], ["tone", 0, 0.5, 0.025, "square", 331, 322, 0.002],
      ["tone", 0, 0.42, 0.02, "triangle", 587, 575, 0.002], ["tone", 0, 0.26, 0.08, "triangle", 1250, 620, 0.0015],
      ["noise", 0.08, 0.62, 0.06, "bandpass", 380, 3200, 0.8]],
    // 聖光反転 (僧侶): bright major chord with a low pad + twinkling sparkles (grander than the old STOPPER)
    SPECIAL_STOPPER: [["tone", 0, 0.95, 0.035, "triangle", 130.81, 130.81, 0.008]]
      .concat([523.25, 659.25, 783.99, 1046.5].map((f, i) => ["tone", i * 0.05, 0.9 - i * 0.05, 0.028, "triangle", f, f, 0.04]))
      .concat([2093, 2637, 3136, 2349, 3520, 4186].map((f, i) => ["tone", 0.18 + i * 0.1, 0.16, 0.018, "sine", f, f * 1.01, 0.005]))
      .concat([["noise", 0.15, 0.7, 0.012, "highpass", 6000, 9000, 0.7]]),
    // 影すり抜け (盗賊): low "hyun" whoosh sliding down + a soft tick as the shadow passes
    SPECIAL_BRAKE: [["noise", 0, 0.5, 0.07, "bandpass", 2600, 240, 2.2], ["tone", 0, 0.46, 0.05, "triangle", 720, 105, 0.004],
      ["tone", 0.5, 0.06, 0.03, "square", 150, 120, 0.002]],
    // 水平曲芸 (遊び人): snare-ish drum roll, two comic "pyon" boings, a light cymbal tap
    SPECIAL_ANGLE: Array.from({ length: 8 }, (_, i) => ["noise", i * 0.04, 0.035, 0.03 + i * 0.004, "highpass", 1500, 1500, 0.7])
      .concat([["tone", 0.36, 0.14, 0.055, "triangle", 400, 1200, 0.002], ["tone", 0.52, 0.16, 0.055, "triangle", 600, 1800, 0.002],
        ["noise", 0.7, 0.25, 0.03, "highpass", 5000, 7000, 0.7]]),
    // 聖護結界 (賢者): humming barrier "buun" (beating low drone rising) + two bell strikes with inharmonic partials
    SPECIAL_GUARD: [["tone", 0, 0.75, 0.055, "triangle", 110, 220, 0.008], ["tone", 0, 0.75, 0.025, "triangle", 223, 446, 0.05],
      ["tone", 0.15, 0.6, 0.03, "sine", 1318.5, 1318.5, 0.003], ["tone", 0.15, 0.45, 0.012, "sine", 3639, 3639, 0.003],
      ["tone", 0.3, 0.6, 0.03, "sine", 1975.5, 1975.5, 0.003], ["tone", 0.3, 0.45, 0.012, "sine", 5452, 5452, 0.003]],
    // 商人: "chirin" coin — two bright strikes with metallic partials, a smaller second coin, a tiny click
    SPECIAL_MERCHANT: [["noise", 0, 0.03, 0.03, "highpass", 6000, 6000, 0.7], ["tone", 0, 0.12, 0.045, "square", 1975.5, 1975.5, 0.002],
      ["tone", 0.08, 0.5, 0.05, "sine", 2637, 2637, 0.002], ["tone", 0.08, 0.35, 0.015, "sine", 6330, 6330, 0.002],
      ["tone", 0.26, 0.4, 0.03, "sine", 3136, 3136, 0.002], ["tone", 0.26, 0.25, 0.01, "sine", 7526, 7526, 0.002],
      // 2026-10-16 grander merchant: low fanfare swell + coin cascade + long shimmer (scaled to specialPeakCap)
      ["tone", 0.02, 0.9, 0.035, "triangle", 523.25, 523.25, 0.02], ["tone", 0.02, 0.9, 0.025, "triangle", 783.99, 783.99, 0.02],
      ...[2349.3, 2793.8, 3520, 2637, 3951, 3136, 4186].map((f, i) => ["tone", 0.4 + i * 0.07, 0.16, 0.02, "square", f, f, 0.002]),
      ["noise", 0.4, 0.9, 0.012, "highpass", 7000, 11000, 0.7], ["tone", 0.9, 0.7, 0.025, "triangle", 3136, 3200, 0.002]]
  },
  // Combo SPECIAL scene tracks (display-synced, times from the success; the scene starts at S = 0.77 s, when the
  // cut-in begins its fade). Same voice format and peak cap. Skip stops the whole track (stopCombo).
  comboRecipes: (() => {
    const S = 0.77, hit = t => [["noise", t, 0.05, 0.06, "bandpass", 1500, 800, 1.4], ["tone", t, 0.07, 0.05, "sine", 190, 70, 0.002]];
    const witch = [["noise", S, 0.3, 0.05, "bandpass", 700, 2600, 1.1]]                                    // dash whoosh
      .concat([["tone", S + 0.15, 1.45, 0.03, "triangle", 220, 330, 0.25], ["tone", S + 0.15, 1.45, 0.018, "triangle", 331, 497, 0.25], // chant drone
        ["noise", S + 0.4, 1.2, 0.012, "highpass", 5000, 8000, 0.7]])                                     // gathering sparkle hiss
      .concat(Array.from({ length: 14 }, (_, i) => hit(S + 0.30 + i * 0.093)).flat())                       // rush x14
      .concat([["tone", S + 1.60, 0.28, 0.08, "triangle", 130, 40, 0.003], ["noise", S + 1.60, 0.3, 0.07, "lowpass", 2600, 300, 0.9], // finisher
        ["noise", S + 1.64, 0.3, 0.04, "bandpass", 500, 3000, 1.0],                                       // launch whoosh up
        ["tone", S + 1.90, 0.26, 0.04, "sawtooth", 200, 1100, 0.02],                                      // fireball charge
        ["noise", S + 2.15, 0.95, 0.11, "lowpass", 3200, 140, 0.8], ["tone", S + 2.15, 0.7, 0.08, "sine", 95, 28, 0.004], // big explosion
        ["noise", S + 2.15, 0.12, 0.05, "highpass", 3000, 3000, 0.7]]);
    // Fighter SPECIAL (2026-10-13 upper): buff -> crouch -> drop into the ground -> rumble -> whoosh up -> massive impact.
    const fighter = [["noise", S, 0.35, 0.04, "bandpass", 600, 2000, 1.0]]                                 // witch runs in
      .concat([["tone", S + 0.40, 0.45, 0.04, "triangle", 300, 1200, 0.03]]                                  // buff spell rising
        .concat([1568, 2093, 2637].map((f, i) => ["tone", S + 0.45 + i * 0.12, 0.2, 0.018, "sine", f, f * 1.02, 0.004])))
      .concat([["tone", S + 0.85, 0.22, 0.03, "triangle", 180, 360, 0.05],                                  // crouch (charge)
        ["noise", S + 1.05, 0.2, 0.05, "bandpass", 2600, 400, 1.0],                                         // whoosh down
        ["tone", S + 1.22, 0.18, 0.07, "triangle", 95, 38, 0.004], ["noise", S + 1.22, 0.2, 0.05, "lowpass", 900, 150, 0.8], // thud into the ground
        ["noise", S + 1.25, 0.5, 0.05, "lowpass", 120, 260, 0.9], ["tone", S + 1.25, 0.5, 0.045, "sine", 42, 58, 0.15], // rumble (ゴゴゴ…)
        ["noise", S + 1.70, 0.22, 0.06, "bandpass", 400, 3400, 1.1],                                        // whoosh up
        ["tone", S + 1.90, 0.85, 0.12, "triangle", 110, 26, 0.003], ["noise", S + 1.90, 0.9, 0.1, "lowpass", 3000, 100, 0.8], // massive impact
        ["noise", S + 1.90, 0.08, 0.06, "highpass", 2500, 2500, 0.7], ["tone", S + 1.90, 0.3, 0.04, "sawtooth", 70, 40, 0.003],
        ["noise", S + 2.02, 0.35, 0.045, "bandpass", 500, 3000, 1.0]]);                                     // hero launched up
    // Grand solo SPECIAL scenes (2026-10-17 cycle 34): times from the success, scene from S; climax = config grandClimax.
    const boom = (t, k = 1) => [["tone", t, 0.8 * k, 0.11, "sine", 105, 28, 0.003], ["noise", t, 0.85 * k, 0.1, "lowpass", 3000, 110, 0.8], ["noise", t, 0.09, 0.05, "highpass", 2600, 2600, 0.7]];
    const chime = (t, fs, gap = 0.08, g = 0.02) => fs.map((f, i) => ["tone", t + i * gap, 0.35, g, "sine", f, f, 0.004]);
    const grand = {
      // 戦士: rumbling charge -> dash whoosh -> shockwave impact -> debris rattle
      DASH: [["noise", S, 0.55, 0.04, "lowpass", 160, 420, 0.9], ["tone", S, 0.7, 0.04, "sawtooth", 60, 140, 0.2], ["tone", S + 0.1, 0.6, 0.02, "triangle", 180, 520, 0.2],
        ["noise", S + 0.72, 0.25, 0.07, "bandpass", 500, 4200, 1.2]].concat(boom(S + 0.95, 1.1),
        [["tone", S + 0.95, 0.35, 0.05, "sawtooth", 90, 45, 0.003]], [0, 1, 2, 3, 4].map(i => ["noise", S + 1.05 + i * 0.07, 0.06, 0.03, "bandpass", 1800 - i * 200, 900, 1.4])),
      // 僧侶: choir pad -> descending shimmer (pillar) -> reversal bell + upward whoosh
      STOPPER: [["tone", S, 1.2, 0.025, "triangle", 392, 392, 0.3], ["tone", S, 1.2, 0.02, "triangle", 493.9, 493.9, 0.3], ["tone", S, 1.2, 0.018, "triangle", 587.3, 587.3, 0.3],
        ["noise", S + 0.3, 0.75, 0.025, "highpass", 9000, 4000, 0.7]].concat(chime(S + 0.35, [3136, 2637, 2349, 1976, 1568], 0.12, 0.015), boom(S + 1.15, 0.9),
        [["noise", S + 1.15, 0.45, 0.06, "bandpass", 400, 5000, 1.0], ["tone", S + 1.15, 1.1, 0.04, "triangle", 1046.5, 1046.5, 0.005], ["tone", S + 1.15, 1.1, 0.025, "triangle", 1568, 1568, 0.005]],
        chime(S + 1.3, [1568, 2093, 2637, 3136], 0.07, 0.016)),
      // 盗賊: dark swell -> four shadow swishes -> final cross slash + vanish puff
      BRAKE: [["tone", S, 0.9, 0.03, "triangle", 70, 55, 0.2], ["noise", S, 0.4, 0.02, "lowpass", 300, 200, 0.9]]
        .concat([0, 1, 2, 3].map(i => ["noise", S + 0.2 + i * 0.2, 0.18, 0.05, "bandpass", 3000 - i * 300, 900, 1.3]),
          [["noise", S + 1.2, 0.08, 0.07, "highpass", 4000, 4000, 0.8], ["noise", S + 1.27, 0.08, 0.06, "highpass", 5000, 5000, 0.8], ["tone", S + 1.2, 0.4, 0.04, "sawtooth", 880, 220, 0.003]],
          boom(S + 1.2, 0.7), [["noise", S + 1.35, 0.5, 0.025, "lowpass", 1200, 300, 0.8]]),
      // 遊び人: comic pipe run while spinning -> pop + confetti crackle + whistle
      ANGLE: [0, 1, 2, 3, 4, 5, 6, 7].map(i => ["tone", S + 0.3 + i * 0.11, 0.1, 0.022, "square", [523.3, 659.3, 784, 1046.5, 784, 659.3, 784, 1046.5][i], [523.3, 659.3, 784, 1046.5, 784, 659.3, 784, 1046.5][i], 0.003])
        .concat([["tone", S + 0.3, 0.9, 0.02, "triangle", 300, 900, 0.05]], boom(S + 1.2, 0.6),
          [["tone", S + 1.2, 0.5, 0.03, "triangle", 1400, 2800, 0.01]], Array.from({ length: 10 }, (_, i) => ["noise", S + 1.25 + i * 0.05, 0.04, 0.02, "highpass", 6000 + i * 300, 6000, 0.7])),
      // 賢者: magic circle arpeggio -> barrier hum -> crystal impact
      GUARD: [["tone", S + 0.1, 1.0, 0.025, "triangle", 220, 220, 0.3], ["tone", S + 0.1, 1.0, 0.018, "triangle", 330, 330, 0.3]]
        .concat(chime(S + 0.15, [880, 1108.7, 1318.5, 1760, 2217.5, 2637], 0.13, 0.016), boom(S + 1.0, 0.8),
          [["tone", S + 1.0, 1.2, 0.035, "triangle", 440, 446, 0.02], ["tone", S + 1.0, 1.2, 0.025, "triangle", 1760, 1772, 0.01]], chime(S + 1.05, [3520, 2960, 4186], 0.06, 0.014))
    };
    // afterglow tail (rings out through the end of the scene, like the combo explosions)
    const tail = (t, f) => [["tone", t, 1.7, 0.016, "sine", f, f * 1.01, 0.08], ["noise", t, 1.2, 0.012, "lowpass", 1400, 200, 0.7]];
    grand.DASH.push(...tail(S + 1.45, 196)); grand.STOPPER.push(...tail(S + 1.65, 784)); grand.BRAKE.push(...tail(S + 1.7, 147));
    grand.ANGLE.push(...tail(S + 1.7, 523.3)); grand.GUARD.push(...tail(S + 1.5, 659.3));
    const R = 0.4; // reducedMotion short version: scene from the still cut-in end
    return {
      GRAND_DASH: grand.DASH, GRAND_STOPPER: grand.STOPPER, GRAND_BRAKE: grand.BRAKE, GRAND_ANGLE: grand.ANGLE, GRAND_GUARD: grand.GUARD,
      GRAND_SHORT: [["tone", R, 0.4, 0.03, "triangle", 330, 660, 0.03], ["noise", R + 0.05, 0.4, 0.05, "lowpass", 2400, 160, 0.8]],
      COMBO_WITCH: witch, COMBO_FIGHTER: fighter,
      COMBO_WITCH_SHORT: [["tone", R, 0.3, 0.025, "triangle", 220, 330, 0.08]].concat(hit(R + 0.05)).concat([["noise", R + 0.3, 0.45, 0.06, "lowpass", 2000, 160, 0.8]]),
      COMBO_FIGHTER_SHORT: [["tone", R, 0.25, 0.03, "triangle", 300, 900, 0.03], ["tone", R + 0.3, 0.4, 0.07, "triangle", 105, 34, 0.003], ["noise", R + 0.3, 0.4, 0.06, "lowpass", 2200, 120, 0.8]]
    };
  })(),
  // Launch cut-in impact (truck x hero): comic wooden whack + rubber recoil; MAX adds a second elastic bend.
  launchRecipes: (() => {
    // Cartoon whack + wooden clack + rubber recoil, rather than a realistic crash / sub-bass boom.
    const base = [["tone", 0, 0.11, 0.060, "triangle", 230, 90, 0.002],
      ["tone", 0, 0.055, 0.032, "triangle", 920, 610, 0.001], ["tone", 0, 0.04, 0.020, "square", 1430, 1100, 0.001],
      ["noise", 0, 0.065, 0.035, "bandpass", 2100, 900, 1.0],
      ["tone", 0.055, 0.075, 0.035, "sine", 170, 680, 0.003], ["tone", 0.13, 0.23, 0.035, "sine", 680, 145, 0.003],
      ["tone", 0.36, 0.33, 0.012, "triangle", 440, 180, 0.004]];
    return {
      LAUNCH_IMPACT: base,
      // MAX doubles down on the elastic overshoot, not volume or low-frequency weight.
      LAUNCH_IMPACT_MAX: base.concat([["tone", 0.04, 0.07, 0.018, "square", 1700, 1250, 0.001],
        ["tone", 0.12, 0.12, 0.035, "sine", 100, 480, 0.003], ["tone", 0.24, 0.36, 0.035, "sine", 480, 95, 0.004],
        ["tone", 0.60, 0.22, 0.010, "triangle", 370, 185, 0.003]])
    };
  })(),
  // Tempo feedback SE (same voice format; no files, no voices). CHAIN / MILESTONE are pitched per event (opts.pitch).
  fxRecipes: {
    // Comic "pok-pyong": a light wooden tick dips, then a round elastic reply springs upward.
    // Keep both beats / 0.21 s tail; opts.pitch still raises every tone and filter with the HIT chain.
    CHAIN: [["noise", 0, 0.05, 0.02, "bandpass", 1800, 900, 1.1], ["tone", 0, 0.14, 0.045, "triangle", 900, 450, 0.0015], ["tone", 0.05, 0.16, 0.035, "sine", 700, 1400, 0.003]],
    // every 100 m: a light two-note chime
    // Comic springy "pin-pon": a quick upward bend answers with a softer falling bubble, not a fanfare.
    // Keep both beats, the 0.25 s tail and the original 0.08 overlapping peak budget.
    MILESTONE: [["tone", 0, 0.12, 0.04, "triangle", 740, 1480, 0.003], ["tone", 0.07, 0.18, 0.04, "sine", 1220, 610, 0.003]],
    // Every 500 m: four springy cartoon steps, then an airy "pyop" instead of a held heroic fanfare.
    // Same six sources / beats / 0.68 s tail; richer than the small two-note MILESTONE, never louder by budget.
    MILESTONE_BIG: [560, 760, 1030, 1390].map((f, i) => ["tone", i * 0.07, 0.35 - i * 0.04, 0.038, i % 2 ? "sine" : "triangle", f, f * 1.8, 0.003])
      .concat([["noise", 0.2, 0.4, 0.012, "bandpass", 3000, 1300, 0.8], ["tone", 0.28, 0.4, 0.026, "sine", 2500, 1250, 0.006]]),
    // passing the best distance in flight
    // Comic "oh, a record!": four surprised chirps climb in register, each bending down, then a floating whistle.
    // Distinct from BIG's rising springs; preserve every beat and the full 0.90 s tail (not just the 0.57 s main notes).
    NEW_RECORD: [850, 1120, 1490, 1980].map((f, i) => ["tone", i * 0.09, 0.3, 0.038, i % 2 ? "triangle" : "sine", f * 1.6, f, 0.003])
      .concat([["noise", 0.3, 0.6, 0.012, "bandpass", 4200, 2000, 0.75], ["tone", 0.3, 0.6, 0.026, "sine", 3300, 1650, 0.006]]),
    // JUST! launch: a crisp two-note "ching" (bright square + sine octave) with a short sparkle
    JUST: [["tone", 0, 0.09, 0.05, "square", 1760, 1760, 0.002], ["tone", 0.05, 0.28, 0.05, "square", 2637, 2637, 0.002],
      ["tone", 0.05, 0.3, 0.03, "sine", 5274, 5274, 0.003], ["noise", 0.04, 0.18, 0.02, "highpass", 7000, 10000, 0.7]],
    // RESULT rank stamp: a thud + paper slap (S adds a ring)
    // Final slide stop (2026-10-16 cycle 14): soft low thud + short scrape, quieter than RANK_STAMP.
    // Comic landing: a hollow wooden knock over a small rubber up/down rebound (same impact tiers).
    LAND_SOFT: [["tone", 0, 0.045, 0.010, "triangle", 950, 730, 0.001],
      ["tone", 0, 0.025, 0.022, "sine", 180, 470, 0.002], ["tone", 0.025, 0.065, 0.020, "sine", 470, 210, 0.002]],
    LAND_HARD: [["tone", 0, 0.045, 0.028, "triangle", 780, 560, 0.001], ["tone", 0, 0.065, 0.016, "triangle", 1290, 1010, 0.001],
      ["tone", 0, 0.035, 0.040, "sine", 95, 390, 0.002], ["tone", 0.035, 0.165, 0.045, "sine", 390, 85, 0.003],
      ["noise", 0, 0.035, 0.012, "bandpass", 1800, 900, 1.0]],
    // Falling slide whistle: exaggerated pitch descent, with only a little air (no premature impact).
    AERIAL_DIVE: [["tone", 0, 0.22, 0.027, "sine", 1800, 420, 0.004],
      ["tone", 0, 0.20, 0.006, "triangle", 3300, 770, 0.004], ["noise", 0, 0.16, 0.012, "bandpass", 3000, 900, 1.1]],
    // Springy rising whistle overshoots, then bends back down; paired with the comic AERIAL UP pose.
    AERIAL_RISE: [["tone", 0, 0.12, 0.025, "sine", 320, 1800, 0.004],
      ["tone", 0.10, 0.08, 0.018, "triangle", 1800, 900, 0.003], ["noise", 0, 0.07, 0.009, "bandpass", 900, 3000, 1.2]],
    // A tiny double rubber squeak, separated by a gap: readiness, not a second dive / landing.
    DOWN_READY: [["tone", 0, 0.055, 0.018, "triangle", 900, 1500, 0.002],
      ["tone", 0.075, 0.095, 0.016, "triangle", 1550, 680, 0.002]],
    // GUARD end: a little air leak and a comic deflating whistle, not a solemn bell / success jingle.
    // Same opening beat and 0.34 s tail; both whistle legs keep falling as the shield shrivels away.
    GUARD_END: [["tone", 0, 0.21, 0.028, "sine", 1450, 300, 0.004], ["tone", 0.21, 0.13, 0.023, "sine", 300, 95, 0.003],
      ["tone", 0.04, 0.30, 0.010, "triangle", 720, 125, 0.003], ["noise", 0, 0.20, 0.012, "bandpass", 2100, 400, 1.1]],
    // SPECIAL window open: comic "kyu...pyoin!" — a short knock/squeak, a gap, then an elastic pitch overshoot.
    // Same 0.21 s tail and opening beat; no larger summed peak budget or extra success/impact cue.
    SPECIAL_OPEN: [["tone", 0, 0.045, 0.032, "square", 1450, 700, 0.002], ["tone", 0, 0.03, 0.013, "triangle", 2100, 1600, 0.001],
      ["tone", 0.085, 0.055, 0.047, "triangle", 650, 2500, 0.002], ["tone", 0.14, 0.07, 0.045, "triangle", 2500, 1100, 0.002]],
    // Comic "kyup": a nasal skid bends into a small deflating finish, with a light wooden tick / puff.
    // Same 0.16 s beat/tail; no real tire squeal, heavier bass, late low note or extra RESULT cue.
    SLIDE_STOP: [["tone", 0, 0.06, 0.032, "triangle", 820, 430, 0.002], ["tone", 0.06, 0.10, 0.035, "sine", 430, 140, 0.002],
      ["tone", 0, 0.035, 0.012, "triangle", 1350, 850, 0.001], ["noise", 0, 0.11, 0.011, "bandpass", 1600, 500, 0.8]],
    // Comic "pashi!": a crisp wooden stamp and a light paper snap, not a deeper victory thud.
    // Same simultaneous beat / 0.22 s tail; S and SS retain their separate celebration recipes.
    RANK_STAMP: [["tone", 0, 0.22, 0.075, "triangle", 1350, 650, 0.0015], ["noise", 0, 0.12, 0.045, "bandpass", 3400, 1200, 0.9]],
    // S keeps its two-note ring / shimmer exactly; only the opening becomes a comic wood-and-paper "pashi".
    // Same amplitudes and 0.235 overlap budget preserve the shared-master gain of that S signature.
    RANK_STAMP_S: [["tone", 0, 0.3, 0.1, "triangle", 1450, 680, 0.0015], ["noise", 0, 0.14, 0.07, "bandpass", 3600, 1250, 0.9],
      ["tone", 0.06, 0.7, 0.03, "triangle", 1318.5, 1318.5, 0.004], ["tone", 0.06, 0.7, 0.02, "triangle", 1975.5, 1975.5, 0.004], ["noise", 0.08, 0.5, 0.015, "highpass", 6000, 9000, 0.7]],
    // SS / SSS: comic wood-and-paper opening; the four-note arpeggio and long shimmer stay exact.
    // Same seven amplitudes / beats and 0.235 budget keep their shared-master gain unchanged.
    RANK_STAMP_SS: [["tone", 0, 0.32, 0.1, "triangle", 1550, 720, 0.0015], ["noise", 0, 0.16, 0.07, "bandpass", 3800, 1300, 0.9],
      ...[1318.5, 1661.2, 1975.5, 2637].map((f, i) => ["tone", 0.06 + i * 0.07, 0.8 - i * 0.08, 0.025, "triangle", f, f, 0.004]),
      ["noise", 0.1, 0.8, 0.015, "highpass", 6000, 10000, 0.7]]
  },
  // Pitch for the n-th chain hit: +2 semitones per hit from 2HIT, capped at +16.
  chainPitch(n) { return 2 ** (Math.min(16, Math.max(0, (n - 2) * 2)) / 12); },
  // Worst-case summed peak: the largest total of voice peaks that are sounding at the same moment.
  peakSum(voices) {
    return Math.max(...voices.map(([, t]) => voices.reduce((sum, v) => sum + (v[1] <= t && t < v[1] + v[2] ? v[3] : 0), 0)));
  },
  noiseBuffer(ctx, seconds = 1) {
    seconds = Math.max(1, seconds);
    if (this.noise?.ctx === ctx && this.noise.seconds >= seconds) return this.noise.buffer;
    const length = Math.max(1, Math.ceil((ctx.sampleRate || 44100) * seconds));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate || 44100), data = buffer.getChannelData(0);
    let seed = 0x2f6b1d; // deterministic noise (same sound every time; offline renders match)
    for (let i = 0; i < length; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; data[i] = seed / 2147483648 - 1; }
    this.noise = { ctx, buffer, seconds };
    return buffer;
  },
  // Schedule a special recipe on ctx at time `at` (also used for offline WAV renders). Returns the master gain.
  // opts.pitch multiplies every frequency (tones and filters); opts.rate > 1 plays the timeline faster (repeat combos).
  render(ctx, kind, at = ctx.currentTime, opts = null) {
    const recipe = this.specialRecipes[kind] || this.comboRecipes[kind] || this.launchRecipes[kind] || this.fxRecipes[kind] || Hop.Score.cues[kind];
    const pitch = opts?.pitch > 0 ? opts.pitch : 1, rate = opts?.rate > 0 ? opts.rate : 1;
    const voices = recipe && (pitch === 1 && rate === 1 ? recipe : recipe.map(([type, t, dur, peak, a, b, c, d]) =>
      [type, t / rate, dur / rate, peak, a, b * pitch, c * pitch, type === "tone" ? d / rate : d]));
    // Only live playback shares the game's voice budget. Independent offline
    // renders must neither block a later track nor be stopped by the live mute.
    const active = ctx === this.context ? this.active : null;
    if (!voices || (active && active.size + voices.length > Hop.Score.limit)) return null;
    const detail = !!Hop.Score.cues[kind];
    const group = this.specialRecipes[kind] || this.comboRecipes[kind] ? "stunt" :
      kind === "MOTOR" ? "engine" : detail ? "detail" : "fx";
    const master = ctx.createGain(), sources = [];
    master.sources = sources;
    master.gain.setValueAtTime(Math.min(1, this.specialPeakCap / this.peakSum(voices)), at); // level from the whole recipe
    // opts.from (cycle 30): resume a track part-way: only voices that start at or after `from` s are scheduled.
    const from = opts?.from > 0 ? opts.from : 0;
    master.connect(Hop.Score.output(ctx, detail ? "detail" : "fx"));
    const done = (source, nodes) => () => {
      active?.delete(source);
      for (const node of nodes) { try { node.disconnect(); } catch {} }
      if (--open === 0) { try { master.disconnect(); } catch {} }
    };
    const play = from ? voices.filter(v => v[1] >= from - 1e-9) : voices;
    if (!play.length) { try { master.disconnect(); } catch {} return master; }
    let open = play.length;
    for (const [type, delay, duration, peak, a, b, c, d] of play) {
      const start = at + delay, end = start + duration, gain = ctx.createGain();
      gain.gain.setValueAtTime(0, at); // a GainNode defaults to 1: hold it at 0 so a sub-sample early start never clicks
      let source, nodes;
      if (type === "tone") {
        source = ctx.createOscillator(); source.type = a;
        source.frequency.setValueAtTime(b, start);
        // Spring back during the squash, then let the note fall away.
        // Keep the same oscillator, endpoints, envelope and event budget.
        if (a === "sine" && b > c && (kind === "LAND_SOFT" || kind === "LAND_HARD")) {
          const bend = kind === "LAND_HARD" ? 1.39 : 1.17;
          source.frequency.exponentialRampToValueAtTime(b * bend, start + duration * 0.19);
        }
        if (c !== b) source.frequency.exponentialRampToValueAtTime(c, end);
        gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(peak, start + d);
        nodes = [source, gain];
        source.connect(gain);
      } else {
        source = ctx.createBufferSource(); source.buffer = this.noiseBuffer(ctx, duration + 0.02);
        const filter = ctx.createBiquadFilter(); filter.type = a; filter.Q.setValueAtTime(d, start);
        filter.frequency.setValueAtTime(b, start);
        if (c !== b) filter.frequency.exponentialRampToValueAtTime(c, end);
        gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(peak, start + 0.004);
        nodes = [source, filter, gain];
        source.connect(filter); filter.connect(gain);
      }
      gain.gain.exponentialRampToValueAtTime(0.0005, end);
      gain.connect(master);
      source.scoreGroup = group;
      source.onended = done(source, nodes);
      active?.add(source); sources.push(source);
      source.start(start); source.stop(end + 0.02);
    }
    return master;
  },
  // Combo scene track: kind = COMBO_WITCH / COMBO_FIGHTER (+ _SHORT). offset = seconds already elapsed since the
  // success. Only one track at a time; stopCombo (skip / RETRY) stops every voice still pending or sounding.
  playCombo(kind, offset = 0, rate = 1) {
    this.stopCombo();
    if (this.muted) return null;
    try {
      const ctx = this.context;
      if (!ctx || ctx.state !== "running" || !this.comboRecipes[kind]) return null;
      this.comboTrack = this.render(ctx, kind, ctx.currentTime - Math.max(0, Math.min(0.5, (offset || 0) / (rate || 1))), rate !== 1 ? { rate } : null);
      return this.comboTrack;
    } catch { return null; }
  },
  // Unmute during a combo scene (cycle 30): continue the scene SE from `offset` (seconds since the success, scene
  // time) without replaying anything already past. Same track slot as playCombo, so skip / RETRY still stop it.
  resumeCombo(kind, offset = 0, rate = 1) {
    this.stopCombo();
    if (this.muted) return null;
    try {
      const ctx = this.context, r = rate > 0 ? rate : 1, from = Math.max(0, (offset || 0) / r);
      if (!ctx || ctx.state !== "running" || !this.comboRecipes[kind]) return null;
      this.comboTrack = this.render(ctx, kind, ctx.currentTime - from, r !== 1 ? { rate: r, from } : { from });
      return this.comboTrack;
    } catch { return null; }
  },
  stopCombo() {
    const track = this.comboTrack; this.comboTrack = null;
    if (!track?.sources) return;
    for (const source of track.sources) { try { source.stop(); } catch {} }
  },
  play(kind, opts = null) {
    if (this.muted) return;
    try {
      const ctx = this.context;
      if (!ctx || ctx.state !== "running") return;
      if (this.specialRecipes[kind] || this.launchRecipes[kind] || this.fxRecipes[kind]) {
        if (this.specialRecipes[kind]) Hop.Score.stop("detail");
        this.render(ctx, kind, ctx.currentTime, opts);
        if (ctx === Hop.Score.ctx) Hop.Score.accent(kind);
        return;
      }
      if (this.active.size + 3 > Hop.Score.limit) return;
      const notes = kind === "STOPPER" ? [[100, 0, 0.16], [520, 0.12, 0.16], [1100, 0.24, 0.28]] :
        kind === "GUARD" ? [[660, 0, 0.22], [990, 0.08, 0.25]] : [[520, 0, 0.10], [780, 0.08, 0.16]];
      for (const [frequency, delay, duration] of notes) {
        const oscillator = ctx.createOscillator(), gain = ctx.createGain(), start = ctx.currentTime + delay;
        oscillator.type = kind === "STOPPER" ? "triangle" : "sine";
        oscillator.frequency.setValueAtTime(frequency, start);
        gain.gain.setValueAtTime(0, start); gain.gain.linearRampToValueAtTime(0.055, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + duration);
        oscillator.connect(gain); gain.connect(Hop.Score.output(ctx, "fx"));
        oscillator.onended = () => { this.active.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
        this.active.add(oscillator);
        oscillator.start(start); oscillator.stop(start + duration);
      }
    } catch { /* Audio failure must never stop play. */ }
  }
};

Hop.Audio.loadMute();

// Hidden tab (2026-10-17 cycle 24): the game clock stops while hidden (rAF pauses, main.js skips the gap), so
// pause the SE clock too. Suspending keeps every scheduled voice (incl. a combo scene track) in step with the
// frozen scene; it resumes where it left off on return. If the browser refuses the resume, the next tap's
// unlock() resumes it. Foreground playback is unchanged.
Hop.Audio.onVisibility = function (hidden) {
  const ctx = this.context;
  if (!ctx) return;
  try {
    // Serialized: a quick hide/show must not let a pending suspend land after the resume.
    const queue = op => { this.visibilityOp = Promise.resolve(this.visibilityOp).then(op).catch(() => {}); };
    if (hidden) { if (ctx.state === "running" && !this.pausedByHide) { this.pausedByHide = true; queue(() => ctx.suspend()); } }
    else if (this.pausedByHide) { this.pausedByHide = false; if (!this.muted) queue(() => ctx.resume()); }
  } catch { /* Audio failure must never stop play. */ }
};
try {
  document?.addEventListener?.("visibilitychange", () => Hop.Audio.onVisibility(!!document.hidden));
} catch { /* Visibility handling is optional in constrained environments. */ }


// Original score "街道は六拍子" and stage foley. One transport, driven by UI frames.
// No changes to game time, animation selection, input handling or game RNG.
Hop.Score = {
  limit: 144,
  // Two dotted beats per bar, 12 sixteenth slots. Bass MIDI note, chord above
  // it, then a flute line (zero holds space). The second strain answers the first.
  bars: [
    [50,[66,69], [74,0,78,81,0,78, 76,0,74,69,0,0]],
    [47,[62,66], [71,0,74,78,0,0, 78,79,78,74,0,0]],
    [43,[59,62], [67,0,71,74,0,71, 76,0,79,78,0,76]],
    [45,[61,64], [73,0,0,69,0,0, 0,0,69,71,73,0]],
    [50,[66,69], [74,0,78,81,0,78, 83,0,81,78,0,0]],
    [42,[57,61], [76,0,73,69,0,0, 73,0,76,78,0,0]],
    [43,[59,62], [79,0,0,78,0,76, 74,0,71,76,0,74]],
    [45,[61,64], [73,0,76,81,0,0, 69,0,0,0,73,74]],
    [47,[62,66], [78,0,0,74,76,78, 83,0,0,81,0,78]],
    [42,[57,61], [81,0,0,78,0,73, 76,0,73,69,0,0]],
    [43,[59,62], [71,74,79,0,0,74, 71,74,79,0,0,81]],
    [50,[66,69], [78,0,0,74,0,0, 69,0,0,0,0,0]],
    [40,[55,59], [76,0,0,79,0,76, 83,0,81,79,0,76]],
    [45,[61,64], [73,0,76,81,0,83, 85,0,0,81,0,76]],
    [43,[59,62], [79,0,78,76,0,74, 71,0,0,76,0,73]],
    [50,[66,69], [74,0,0,0,0,0, 0,0,69,71,73,0]]
  ],
  // Layered contact signatures. Durations and levels are local to each gesture.
  cues: {
    MOTOR: [["noise",0,.52,.052,"lowpass",170,1100,.8],["tone",0,.46,.03,"triangle",63,184,.025],
      ["tone",.07,.16,.032,"triangle",349,392,.012],["tone",.105,.19,.024,"triangle",440,494,.012]],
    WHEEL: [["noise",0,.14,.029,"bandpass",740,2250,.9],["tone",.027,.11,.018,"sine",490,870,.009],
      ["noise",.26,.16,.024,"bandpass",2100,590,.9],["tone",.288,.14,.016,"sine",835,365,.008]],
    FEET: [["tone",0,.05,.022,"triangle",510,180,.002],["tone",.096,.049,.016,"triangle",700,250,.002]],
    AIR: [["noise",0,.39,.022,"bandpass",710,1250,.71]],
    SKID: [["noise",0,.31,.043,"bandpass",955,260,.8],["tone",.025,.12,.016,"triangle",260,144,.005]],
    PALM: [["noise",0,.11,.06,"lowpass",2200,460,.7],["tone",.008,.145,.048,"sine",172,54,.003]],
    SPRING: [["tone",0,.056,.021,"triangle",190,330,.002],["tone",.108,.16,.012,"sine",1400,700,.002]],
    PLUNGE: [["noise",.03,.24,.034,"bandpass",1440,170,.8],["tone",0,.2,.017,"triangle",440,100,.005]],
    CAST_BOOST: [["noise",0,.32,.079,"lowpass",2500,124,.7],["tone",0,.24,.066,"sine",180,49,.003],
      ["tone",.055,.21,.025,"triangle",370,1240,.012]],
    CAST_BOUNCE: [["tone",0,.09,.063,"triangle",190,66,.002],["noise",0,.045,.045,"highpass",840,1500,.8],
      ["tone",.045,.22,.043,"sine",252,1310,.005]],
    CAST_DASH: [["tone",0,.17,.03,"triangle",1010,960,.002],["tone",0,.105,.022,"sine",2100,2070,.002],
      ["noise",.023,.31,.063,"bandpass",3200,330,.85]],
    CAST_BRAKE: [["noise",0,.16,.047,"bandpass",3000,230,.95],["tone",.07,.15,.023,"triangle",610,100,.006]],
    CAST_ANGLE: [["tone",0,.1,.04,"sine",340,1160,.003],["tone",.117,.16,.032,"sine",910,210,.003]],
    CAST_GUARD: [["tone",0,.39,.026,"sine",988,988,.012],["tone",.05,.48,.022,"sine",1481,1481,.012],
      ["tone",.14,.26,.013,"triangle",1976,1980,.005]],
    CAST_STOPPER: [["tone",0,.39,.048,"triangle",392,388,.002],["tone",0,.42,.021,"sine",950,949,.002],
      ["tone",.061,.32,.023,"sine",196,130,.014]],
    BLOCK: [["tone",0,.18,.032,"sine",1661,1661,.002],["noise",.02,.16,.024,"highpass",2400,6100,.8]]
  },
  // Rising potion, banked charge, clockwork, bouncing spring.
  coins: { A:[74,78,81,86], B:[69,76,73,81], C:[83,71,83,71], D:[74,86,78,90] },
  open(ctx) {
    if (!ctx?.createWaveShaper || this.ctx === ctx) return;
    try {
      const gain = (out, level) => {
        const bus = ctx.createGain();
        bus.gain.value = level;
        bus.connect(out);
        return bus;
      };
      // Unity below the knee, then a continuous soft ceiling at +/-0.90.
      const ceiling = ctx.createWaveShaper();
      ceiling.curve = Float32Array.from({length:2049}, (_,i) => {
        const x = i/1024 - 1;
        return Math.abs(x) <= .65 ? x : Math.sign(x)*(.65+.25*Math.tanh((Math.abs(x)-.65)*4));
      });
      ceiling.connect(ctx.destination);
      const master = gain(ceiling, .91);
      const buses = { master, music:gain(master,.68), fx:gain(master,.94), detail:gain(master,.85), voice:gain(master,.86) };
      const wave = values => ctx.createPeriodicWave(new Float32Array(values.length), Float32Array.from(values));
      const reed = wave([0,1,.29,.13,.07,.027,.02]), pluck = wave([0,1,.48,.25,.16,.08,.035,.022]);
      this.ctx = ctx;
      this.buses = buses;
      this.reed = reed;
      this.pluck = pluck;
      this.notes = new Set();
      this.section = null;
      this.duck = null;
    } catch { /* Older engines keep their direct SE and voice paths. */ }
  },
  output(ctx, bus) {
    return this.ctx === ctx ? this.buses[bus] : ctx.destination;
  },
  // Cancel even scheduled (not yet playing) sources on explicit interrupts.
  stop(group) {
    for (const node of Hop.Audio.active) {
      if (group && node.scoreGroup !== group) continue;
      try { node.stop(); node.disconnect(); } catch {}
      Hop.Audio.active.delete(node);
    }
  },
  fadeNotes(now) {
    for (const source of this.notes || []) {
      if (source.fading) continue;
      source.fading = true;
      const env = source.envelope;
      if (env.cancelAndHoldAtTime) env.cancelAndHoldAtTime(now);
      else env.cancelScheduledValues(now);
      env.linearRampToValueAtTime(0,now+.032);
      source.stop(now+.034);
    }
  },
  silence() {
    this.stop();
    this.notes?.clear();
    this.section = null;
    this.duck = null;
  },
  // A short envelope per note. Frequencies and attacks differ by instrument.
  note(at, midi, duration, level, instrument = "reed") {
    const ctx = this.ctx, active = Hop.Audio.active;
    if (!midi || this.notes.size >= 24 || active.size >= this.limit-8) return;
    const source = ctx.createOscillator(), env = ctx.createGain();
    if (instrument === "pluck" || instrument === "reed") source.setPeriodicWave(this[instrument]);
    else source.type = instrument;
    const hz = 440 * 2 ** ((midi-69)/12);
    source.frequency.setValueAtTime(hz,at);
    if (instrument === "sine") source.frequency.exponentialRampToValueAtTime(hz*.45,at+.075);
    const attack = instrument === "reed" ? .017 : .004;
    env.gain.value = 0; // A cancelled future note must never fall back to unity.
    env.gain.setValueAtTime(0,at);
    env.gain.linearRampToValueAtTime(level,at+attack);
    if (instrument === "reed") env.gain.linearRampToValueAtTime(level*.65,at+duration*.58);
    env.gain.exponentialRampToValueAtTime(.00008,at+duration);
    env.gain.linearRampToValueAtTime(0,at+duration+.005);
    source.connect(env); env.connect(this.buses.music);
    source.scoreGroup = "music";
    source.envelope = env.gain;
    source.onended = () => {
      active.delete(source); this.notes.delete(source);
      source.disconnect(); env.disconnect();
    };
    source.start(at); source.stop(at+duration+.01);
    this.notes.add(source); active.add(source);
  },
  motif(now, keys, step, level=.037) {
    keys.forEach((key,i) => this.note(now+i*step,key,i === keys.length-1 ? .41 : step*1.86,level,"pluck"));
  },
  barStep(at, tick, section, drive) {
    const bar = Math.floor(tick/12), slot = tick%12;
    const [bass, chord, tune] = this.bars[bar];
    const flight = section === "flight";
    const pace = flight ? .093-.013*drive : section === "title" ? .118 : .101;
    const answer = bar >= 8;
    const key = tune[slot];
    if (key) {
      const space = tune[slot+1] ? 1 : tune[slot+2] ? 2 : 3;
      this.note(at,key,pace*(space+.45),flight ? .042 : .036,answer || slot%3 ? "pluck" : "reed");
    }
    if (slot%6 === 0) {
      this.note(at,bass+(slot ? 7 : 0),pace*4.5,.049,"triangle");
      if (flight) this.note(at,45,.148,.027+drive*.011,"sine");
    }
    if (slot === 3 || slot === 9) {
      for (const k of chord) this.note(at,k,pace*2.8,.018,"pluck");
    }
    if (flight && drive>.48 && slot%3 === 2) this.note(at,chord[slot%2]+12,pace*1.4,.012,"pluck");
    if (answer && slot === 6 && bar%2) this.note(at,chord[0]+12,pace*5,.019);
    return pace;
  },
  transport(section, now, speed, changed, g) {
    if (section !== this.section) {
      this.fadeNotes(now);
      this.section = section;
      this.next = now+.012;
      this.tick = 0;
      this.drive = 0;
      if (changed) {
        if (section === "aim") this.motif(this.next,[62,69,74],.058);
        if (section === "power") this.motif(this.next,[69,73,76,81],.067);
        if (section === "result") this.motif(now+.09,g.newRecords?.length ? [74,78,81,86,90,93] : [69,74,78,76,74],.119);
      }
      if (section === "aim" || section === "power") this.next += .32;
    }
    if (section === "result" || section === "stunt" || section === "truck" || section === "pause") return;
    // Schedule only a short horizon. Drop stale beats on a stall, never flood the queue.
    if (this.next<now) this.next = now+.006;
    while (this.next < now+.145) {
      this.drive += (Math.min(1,speed/2100)-this.drive)*.08;
      this.next += this.barStep(this.next,this.tick,section,this.drive);
      this.tick = (this.tick+1)%(this.bars.length*12);
    }
  },
  accent(kind) {
    if (kind === "AERIAL_RISE") this.foley("SPRING");
    if (kind === "AERIAL_DIVE") this.foley("PLUNGE");
    if (kind === "LAND_HARD") this.foley("PALM",1.2);
    if (kind.startsWith("LAUNCH_IMPACT")) {
      this.stop("engine");
      this.foley("PALM");
    }
    if (kind === "NEW_RECORD") this.motif(this.ctx.currentTime+.08,[71,74,78,81,86],.083,.023);
    if (kind === "RANK_STAMP_S" || kind === "RANK_STAMP_SS") {
      this.motif(this.ctx.currentTime+.17,kind === "RANK_STAMP_S" ? [74,81] : [74,81,86,90],.08,.027);
    }
  },
  foley(kind, pitch=1) {
    if (Hop.Audio.active.size >= this.limit-52) return;
    Hop.Audio.render(this.ctx,kind,this.ctx.currentTime,{pitch});
  },
  // Read only the event edges. Keep consuming them while muted, including expiry
  // of a SPECIAL window, so unmute never replays a contact or launch.
  update(g,v,paused) {
    const audio = Hop.Audio, ctx = audio.context;
    const state = g.state, changed = state !== this.state;
    const cut = g.specialCutin, special = cut && cut !== this.cut;
    const last = g.history?.[g.history.length-1];
    const touch = last && last !== this.last && !g.special;
    const skip = this.combo && this.combo !== g.combo && this.combo.skipped;
    const engine = g.launchCutin && g.launchCutin !== this.truck;
    const retry = this.state === "RESULT" && state === "AIM_ANGLE";
    this.state = state; this.combo = g.combo; this.cut = cut; this.truck = g.launchCutin;
    this.last = g.special ? null : last;
    if (!ctx || this.ctx !== ctx || audio.muted) return;
    if (retry) {
      this.silence();
      this.airAt = this.stepAt = 0;
      this.ground = false;
    }
    if (skip) { this.stop("stunt"); this.fadeNotes(ctx.currentTime); }
    if (ctx.state !== "running" || audio.pausedByHide) return;
    const now = ctx.currentTime, speaking = !!Hop.Voice?.active;
    const busy = !!(g.special || g.combo || cut || g.launchCutin);
    const duck = speaking ? 2 : busy ? 1 : 0;
    if (duck !== this.duck) {
      this.duck = duck;
      for (const [bus,value] of [["music",[.68,.44,.23][duck]],["detail",[.85,.43,.31][duck]],["fx",speaking ? .65 : .94]]) {
        this.buses[bus].gain.setTargetAtTime(value,now,duck ? .017 : .115);
      }
    }
    const speed = Math.hypot(g.body.vx,g.body.vy) || 0;
    const section = paused ? "pause" : state === "READY" ? "title" : state === "AIM_ANGLE" ? "aim" :
      state === "AIM_POWER" ? "power" : state === "RESULT" ? "result" :
      g.launchCutin ? "truck" : g.combo || cut ? "stunt" : "flight";
    this.transport(section,now,speed,changed,g);
    if (paused) return;
    if (engine && g.launchCutin.mode !== "reduced") this.foley("MOTOR");

    if (special) {
      this.motif(now+.048,this.coins[cut.merchantType] || [69,74,81,85,86],.077,.042);
    } else if (touch) {
      this.foley(last.label?.includes("GUARDED") ? "BLOCK" : "CAST_"+last.type);
    }
    if (section !== "flight" || busy) { this.pose = null; return; }
    const ground = g.body.grounded;
    if (ground && !this.ground) this.foley("SKID");
    this.ground = ground;
    if (ground) { this.pose = null; return; }
    if (speed>940 && now >= (this.airAt || 0)) {
      this.foley("AIR",Math.min(2.4,speed/1030));
      this.airAt = now+.64;
    }
    // Share the sprite's flight clock and pose selector. One shot per entry,
    // never per draw or per ghost, with the two strokes inside WHEEL itself.
    if (v.reducedMotion || !Hop.HeroAct || !Hop.Sprites?.heroLayers) return;
    const layer = v.oneShot ? Hop.Sprites.heroLayers(v,g.phaseTime,state)[0] : null;
    const time = Number.isFinite(v.launchAt) ? g.phaseTime-v.launchAt : g.phaseTime;
    const pose = (!layer || layer.name === "FLIGHT_LOOP") && (!g.contact || g.phaseTime-v.contactAt >= .39)
      ? Hop.HeroAct.choose("FLIGHT_LOOP",time,g,{},null,false) : null;
    if (pose !== this.pose && now >= (this.stepAt || 0)) {
      if (pose === "wind" || pose === "run") {
        this.foley(pose === "wind" ? "WHEEL" : "FEET");
        this.stepAt = now+.25;
      }
    }
    this.pose = pose;
  }
};
