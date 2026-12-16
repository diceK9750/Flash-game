"use strict";
Hop.UI = class {
  constructor(game, canvas) {
    this.game = game; this.canvas = canvas; this.ctx = canvas.getContext("2d");
    this.fields = Object.fromEntries(["state", "angle", "power", "distance", "height", "speed", "final", "hint", "up-status", "down-status", "contact-status"].map(id => [id, document.getElementById(id)]));
    this.overlay = document.getElementById("overlay");
    this.page = this.overlay.closest?.("main");
    this.lastState = null;
    this.notices = { special: null, message: null, charge: 1, guard: false };
    const motion = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    this.visual = { launchAt: -Infinity, contactAt: -Infinity, lastContact: null, oneShot: null, lastEffect: null, lastBounces: 0, lastSpecialSuccesses: 0, lastMerchantSuccesses: 0, flightVoicePlayed: false, stopAt: null, frozenAt: null, reducedMotion: motion?.matches || false };
    // Follow live OS changes; older Safari (< 14) only has the legacy addListener (2026-10-17 cycle 23).
    const follow = event => { this.visual.reducedMotion = event.matches; };
    if (motion?.addEventListener) motion.addEventListener("change", follow); else motion?.addListener?.(follow);
    // A standalone canvas (e.g. sprite previews) still uses the normal idle pose.
    this.visual.poster = !!this.page?.querySelector?.("#title-art");
    this.initBacking();
    // Reading the rules is a gesture that leaves the player on the title screen.
    document.querySelector?.("details.rules > summary")?.addEventListener?.("click", () => {
      if (this.game.state === Hop.STATES.READY) Hop.Audio?.unlock?.();
    });
  }
  // Display-only: the canvas backing store follows its CSS width x devicePixelRatio (clamped to
  // 1280..2560 wide, 16:9) so DPR2 screens are not upscaled from 1280x720. Game coordinates stay
  // 1280x720 through a base transform applied at the start of every draw; physics, hit boxes,
  // CSS layout and input (stage pointerdown, no coordinates) are unaffected.
  static backingSize(cssWidth, dpr) {
    const c = Hop.CONFIG, css = Number.isFinite(cssWidth) && cssWidth > 0 ? cssWidth : c.width;
    const ratio = Number.isFinite(dpr) && dpr > 0 ? dpr : 1;
    const width = Math.min(c.width * 2, Math.max(c.width, Math.round(css * ratio)));
    return { width, height: Math.round(width * c.height / c.width) };
  }
  resizeBacking() {
    const size = Hop.UI.backingSize(this.canvas.clientWidth, window.devicePixelRatio);
    const width = this.canvas.clientWidth;
    this.visual.compact = width > 0 && width <= 600;
    this.visual.roadScale = width > 0 ? (this.visual.compact ? 1.13 : 1.07) : 1;
    if (this.canvas.width !== size.width || this.canvas.height !== size.height) { this.canvas.width = size.width; this.canvas.height = size.height; }
    this.backing = size; this.backingDpr = window.devicePixelRatio;
    return size;
  }
  initBacking() {
    this.resizeBacking();
    const resize = () => this.resizeBacking();
    window.addEventListener?.("resize", resize);
    if (typeof ResizeObserver === "function") new ResizeObserver(resize).observe(this.canvas);
  }
  update() {
    const g = this.game, c = Hop.CONFIG, s = Hop.STATES;
    this.updateQuality();
    // Landing impact SE (cycle 15): once per display frame with new ground impacts, tier from the impact speed.
    const bn = g.body?.bounces || 0;
    if (g.state === s.FLYING && bn > (this.lastBounces ?? bn)) { const vy = g.lastImpactVy || 0, k = vy >= c.landImpactHard ? "LAND_HARD" : vy >= c.landImpactSoft ? "LAND_SOFT" : null; if (k) { try { Hop.Audio?.play?.(k); } catch { /* SE is optional. */ } } }
    this.lastBounces = g.state === s.FLYING ? bn : 0;
    // SPECIAL window open SE (2026-10-17 cycle 31, sound only): one bright "tap now!" call when a 1 s SPECIAL window
    // (normal or merchant) opens; window, conditions and rates unchanged. MISS stays silent.
    if (g.state === s.FLYING && g.special && g.special !== this.specialOpenSeen) {
      try { Hop.Audio?.play?.("SPECIAL_OPEN"); } catch { /* SE is optional. */ }
    }
    this.specialOpenSeen = g.special || null;
    // GUARD SPECIAL end cue (2026-10-17 cycle 29, display/sound only): when 聖護結界 runs out mid-flight, a soft
    // falling shimmer + one fading ring, so the player knows STOPPER can stop them again.
    const gActive = !!g.guardSpecial?.active;
    if (g.state === s.FLYING && this.visual.guardWasActive && !gActive) {
      this.visual.guardEndAt = g.displayTime || 0;
      try { Hop.Audio?.play?.("GUARD_END"); } catch { /* SE is optional. */ }
    }
    if (g.state !== s.FLYING) this.visual.guardEndAt = null;
    this.visual.guardWasActive = g.state === s.FLYING && gActive;
    // AERIAL ↓ READY cue (2026-10-17 cycle 27, display/sound only): once per recharge, at the moment a tap would
    // really dive (same conditions as the canvas HUD "AERIAL ↓ READY"); a run's initial full charge never cues.
    const v27 = this.visual;
    if (g.state !== s.FLYING) { v27.downCueArmed = false; v27.downCueAt = null; }
    else if (g.downCharge < 1) v27.downCueArmed = true;
    else if (v27.downCueArmed && Hop.UI.downReadyNow(g)) {
      v27.downCueArmed = false; v27.downCueAt = g.displayTime || 0;
      try { Hop.Audio?.play?.("DOWN_READY"); } catch { /* SE is optional. */ }
    }
    if (g.soundEvent) {
      const sound = g.soundEvent; Hop.Audio?.play(sound); g.soundEvent = null;
      if (sound === "SPECIAL_MERCHANT") {
        const type = g.specialCutin?.merchantType || g.merchant?.type || g.merchantStats.lastType;
        if (type && "ABCD".includes(type)) Hop.Voice?.play?.("special_merchant_" + type.toLowerCase(), g.debug, "MERCHANT_SUCCESS_" + type);
      } else if (sound.startsWith("SPECIAL_")) {
        const type = sound.slice("SPECIAL_".length).toLowerCase();
        Hop.Voice?.play?.("special_" + type, g.debug, sound);
      }
    }
    // Combo scenes: the game picks the short version from this preference when a scene starts; the scene SE
    // track starts with the scene and is stopped when it is skipped (or on RETRY).
    if (g.comboShort !== !!this.visual.reducedMotion) g.comboShort = !!this.visual.reducedMotion;
    // Unmuted mid-scene (cycle 30): the scene SE continues from where the scene is (mute had stopped the track).
    const unmuted = this.audioWasMuted && !Hop.Audio?.muted; this.audioWasMuted = !!Hop.Audio?.muted;
    // Scene SE track: combo (witch / fighter) or grand solo (cycle 34: GRAND_<type>, short = GRAND_SHORT; no voice).
    const sceneTrack = k => k.solo ? (k.short ? "GRAND_SHORT" : `GRAND_${k.type}`) : `COMBO_${k.type === "BOOST" ? "WITCH" : "FIGHTER"}${k.short ? "_SHORT" : ""}`;
    if (unmuted && g.combo && g.combo === this.comboSeen) this.comboResumePending = g.combo;
    if (this.comboResumePending && (Hop.Audio?.muted || g.combo !== this.comboResumePending || g.state !== s.FLYING)) this.comboResumePending = null;
    // unlock() resumes asynchronously after a muted hidden tab. Keep only this scene's request until ready;
    // use the current scene time, and never restart a preserved track on an ordinary visibility resume.
    if (this.comboResumePending && Hop.Audio?.context?.state === "running") {
      this.comboResumePending = null;
      try { Hop.Audio?.resumeCombo?.(sceneTrack(g.combo), g.combo.elapsed, g.combo.rate || 1); } catch { /* SE is optional. */ }
    }
    if (g.combo && g.combo !== this.comboSeen) {
      this.comboSeen = g.combo;
      Hop.Audio?.playCombo?.(sceneTrack(g.combo), g.combo.elapsed, g.combo.rate || 1);
      if (!Hop.Audio?.muted && Hop.Audio?.context?.state === "suspended") this.comboResumePending = g.combo;
      this.comboFinishVoicePlayed = !!g.combo.solo;
      const kind = g.combo.type === "BOOST" ? "witch" : "fighter";
      if (!g.combo.solo) {
      const id = g.combo.short ? `combo_${kind}_short` : `combo_${kind}_call`;
      const event = g.combo.short ? `COMBO_${kind.toUpperCase()}_REDUCED_MOTION` : `COMBO_${kind.toUpperCase()}_START`;
      Hop.Voice?.play?.(id, g.debug, event);
      }
    } else if (!g.combo && this.comboSeen) {
      if (this.comboSeen.skipped || g.state !== s.FLYING) {
        Hop.Audio?.stopCombo?.();
        try { Hop.Voice?.stop?.(); } catch { /* Optional voice interruption must not affect gameplay. */ }
      }
      this.comboSeen = null;
      this.comboFinishVoicePlayed = false;
    }
    if (g.combo && !g.combo.short && !g.combo.solo && !this.comboFinishVoicePlayed) {
      const witch = g.combo.type === "BOOST", threshold = witch ? c.comboWitchTimes.blast : c.comboFighterTimes.upper;
      if (g.combo.elapsed >= threshold) {
        this.comboFinishVoicePlayed = true;
        const kind = witch ? "WITCH" : "FIGHTER";
        Hop.Voice?.play?.(witch ? "combo_witch_blast" : "combo_fighter_upper", g.debug, `COMBO_${kind}_FINISH`);
      }
    }
    if (this.lastState === s.FLYING && g.state !== s.FLYING) {
      try {
        Hop.Voice?.stop?.();
        if (g.state === s.RESULT) Hop.Voice?.play?.("hero_stop", g.debug, "FLYING_TO_RESULT");
      } catch { /* Optional voice must never affect gameplay. */ }
    } else if (this.lastState === s.RESULT && g.state === s.AIM_ANGLE) {
      try { Hop.Voice?.stop?.(); } catch { /* RETRY cannot be blocked by audio. */ }
    }
    const justLaunched = g.state === s.FLYING && this.lastState === s.AIM_POWER;
    // Launch cut-in (display only): impact SE + hero_launch voice at the IMPACT beat (or on an earlier skip);
    // the flight visuals (launchAt clock, HIT one-shot, truck recoil) start when the cut-in ends.
    if (g.launchCutinReduced !== !!this.visual.reducedMotion) g.launchCutinReduced = !!this.visual.reducedMotion;
    if (justLaunched && g.launchCutin) this.launchCut = { ref: g.launchCutin, impactDone: false };
    let cutEnded = false;
    const lc = this.launchCut;
    if (lc) {
      const ended = g.launchCutin !== lc.ref;
      if (!lc.impactDone && (ended || lc.ref.elapsed >= (Hop.Graphics?.launchCutinTimes?.(lc.ref).impact ?? 0))) {
        lc.impactDone = true;
        try { Hop.Audio?.play?.(lc.ref.tier === "MAX" ? "LAUNCH_IMPACT_MAX" : "LAUNCH_IMPACT"); } catch { /* SE is optional. */ }
        try { Hop.Voice?.play?.("hero_launch", g.debug, "AIM_POWER_TO_FLYING"); } catch { /* Optional voice must never affect gameplay. */ }
      }
      if (ended) { this.launchCut = null; cutEnded = g.state === s.FLYING; }
    }
    const launched = (justLaunched && !g.launchCutin && !lc) || cutEnded;
    if (justLaunched && !g.launchCutin) {
      try { Hop.Voice?.play?.("hero_launch", g.debug, "AIM_POWER_TO_FLYING"); } catch { /* Optional voice must never affect gameplay. */ }
    }
    if (launched) this.visual.launchAt = g.phaseTime;
    if (g.state === s.READY || g.state === s.AIM_ANGLE) { this.visual.launchAt = -Infinity; this.launchCut = null; }
    // Display-only hero one-shots. A new AERIAL effect object or a new normal ground
    // bounce (body.bounces grew, still airborne, no new Type D "BOUND BOOST") starts the
    // sprite; Hop.Sprites.startOneShot applies the priority table (SPECIAL_REACTION is never cut
    // by HIT / AERIAL / GROUND_BOUNCE). Settling into rolling does not trigger.
    const v = this.visual, sp = Hop.Sprites;
    this.updateFx();
    // RESULT keeps the last FLIGHT_LOOP frame when no STOP_RESULT plays (frozenAt = RESULT entry).
    if (g.state === s.RESULT) { if (!Number.isFinite(v.frozenAt)) v.frozenAt = g.phaseTime; }
    else v.frozenAt = null;
    if (g.state !== s.FLYING) { v.oneShot = null; v.reactionAfterCombo = false; v.flightVoicePlayed = false; v.lastEffect = g.effect; v.lastBounces = g.body.bounces; v.lastSpecialSuccesses = g.specialSuccesses; v.lastMerchantSuccesses = g.merchantStats.successes; }
    else {
      const fresh = g.effect !== v.lastEffect ? g.effect : null;
      const bounced = g.body.bounces > v.lastBounces;
      const specialOk = g.specialSuccesses > v.lastSpecialSuccesses || g.merchantStats.successes > v.lastMerchantSuccesses;
      v.lastEffect = g.effect; v.lastBounces = g.body.bounces; v.lastSpecialSuccesses = g.specialSuccesses; v.lastMerchantSuccesses = g.merchantStats.successes;
      // Without a loaded GROUND_BOUNCE asset a bounce changes nothing (an AERIAL keeps playing);
      // restart interval / tiny-hop gating lives in Hop.Sprites.groundBounceAllowed.
      // Truck impact at launch: HIT one-shot (only with a loaded asset; otherwise unchanged).
      if (launched && sp?.heroHit?.ready) sp.startOneShot(v, "HIT", g.phaseTime);
      if (bounced && fresh?.label !== "BOUND BOOST" && !g.body.grounded && sp?.groundBounceAllowed?.(v, g.phaseTime, g.body.vy)) sp.startOneShot(v, "GROUND_BOUNCE", g.phaseTime);
      const aerial = /^AERIAL (UP|DOWN)$/.exec(fresh?.label || "");
      // AERIAL DOWN dive SE (2026-10-17 cycle 17, sound only): a falling whoosh once per new dive.
      if (aerial?.[1] === "DOWN") { try { Hop.Audio?.play?.("AERIAL_DIVE"); } catch { /* SE is optional. */ } }
      // AERIAL UP rise SE (2026-10-17 cycle 18, sound only): a rising chirp once per new AERIAL UP.
      if (aerial?.[1] === "UP") { try { Hop.Audio?.play?.("AERIAL_RISE"); } catch { /* SE is optional. */ } }
      if (aerial && sp?.startOneShot) sp.startOneShot(v, "AERIAL_" + aerial[1], g.phaseTime);
      if (aerial && !v.flightVoicePlayed) {
        v.flightVoicePlayed = true;
        try { Hop.Voice?.play?.("hero_flight", g.debug, "AERIAL_SUCCESS_FIRST_PER_RUN"); } catch { /* Voice cannot affect AERIAL or flight. */ }
      }
      // SPECIAL success (specialSuccesses grew via resolveSpecial(true), or a MERCHANT SPECIAL
      // success; MISS does not). Display-only.
      // A combo scene shows the hero being hit (HIT pose) first; the reaction then plays with the launch.
      if (specialOk && g.combo) v.reactionAfterCombo = true;
      else if ((specialOk || v.reactionAfterCombo) && !g.combo) {
        v.reactionAfterCombo = false;
        if (sp?.heroSpecialReaction?.ready) sp.startOneShot(v, "SPECIAL_REACTION", g.phaseTime);
      }
    }
    // STOP_RESULT clock: set on the first update after a full stop on the ground, cleared when
    // the hero moves again (Type B revive) or on RETRY (READY / AIM).
    if (Hop.Sprites?.stopResultEligible?.(g)) { if (!Number.isFinite(v.stopAt)) v.stopAt = g.phaseTime; }
    else v.stopAt = null;
    if (g.contact !== this.visual.lastContact) { this.visual.lastContact = g.contact; this.visual.contactAt = g.phaseTime; }
    try { Hop.Score?.update(g, v, this.debugMenuOpen); } catch { /* Optional audio never blocks the frame. */ }
    document.getElementById("best-summary").textContent = `BEST ${g.best.distance.toFixed(1)} m`;
    document.getElementById("aim-display").hidden = ![s.AIM_ANGLE, s.AIM_POWER].includes(g.state);
    document.getElementById("aim-title").textContent = g.state === s.AIM_ANGLE ? `角度 ${g.angle.toFixed(1)}°` : `パワー ${Math.round(g.power * 100)}%`;
    document.getElementById("aim-fill").style.width = `${g.state === s.AIM_ANGLE ? (g.angle - c.angleMin) / (c.angleMax - c.angleMin) * 100 : g.power * 100}%`;
    // JUST! window marker (same gauge scale as aim-fill); in-just = the tap now would be JUST (truthful: Game.isJust rules).
    const zone = Hop.UI.justZone(g), justEl = document.getElementById("aim-just");
    if (justEl) {
      justEl.hidden = !zone;
      // A band touching the gauge end is anchored right, so its CSS min-width grows inward (never past the track).
      if (zone) { const end = zone.left + zone.width >= 100 - 1e-9; justEl.style.left = end ? "auto" : `${zone.left}%`; justEl.style.right = end ? "0" : "auto"; justEl.style.width = `${zone.width}%`; }
      document.getElementById("aim-display").classList?.toggle?.("in-just", !!zone && zone.inside);
    }
    const set = (id, value) => { if (this.fields[id].textContent !== value) this.fields[id].textContent = value; };
    set("state", g.state); set("angle", `${g.angle.toFixed(1)}°`);
    set("power", `${Math.round(g.power * 100)}%`);
    set("distance", `${(g.body.x / c.pixelsPerMeter).toFixed(1)} m`);
    // Cycle 78 (display only): while FLYING show live altitude / speed (labels switch too); peaks stay for RESULT / idle.
    const flyingReadout = g.state === s.FLYING;
    const heightM = (flyingReadout ? g.body.y : g.maxHeight) / c.pixelsPerMeter;
    const speedM = (flyingReadout ? Math.hypot(g.body.vx, g.body.vy) : g.maxSpeed) / c.pixelsPerMeter;
    set("height", `${heightM.toFixed(1)} m`);
    set("speed", `${speedM.toFixed(1)} m/s`);
    const heightLabel = document.getElementById("height-label");
    const speedLabel = document.getElementById("speed-label");
    if (heightLabel) heightLabel.textContent = flyingReadout ? "HEIGHT / 現在高度" : "PEAK / 最高高度";
    if (speedLabel) speedLabel.textContent = flyingReadout ? "SPEED / 現在速度" : "PEAK / 最高速度";
    set("final", g.finalDistance === null ? "—" : `${g.finalDistance.toFixed(1)} m`);
    const airborne = g.airborne();
    const floating = g.merchant?.type === "C";
    const armed = [g.guardSpecial.active ? `GUARD SPECIAL ${g.guardSpecial.remaining.toFixed(1)}s` : ""].filter(Boolean);
    document.getElementById("special-state").textContent = armed.join(" · ");
    document.getElementById("special-state").hidden = !armed.length;
    document.getElementById("guard-status").textContent = `GUARD × ${g.normalGuard}`;
    // DEBUG badge names the active kind (「DEBUG: 爆裂斜光」; type / ?debug= live in the menu detail); the DEBUG button mirrors the menu state.
    const debugStatus = document.getElementById("debug-status");
    debugStatus.hidden = !g.debug;
    const debugText = g.debug ? "DEBUG: " + Hop.Game.debugKindLabel(g.activeDebugKind()).title : "DEBUG";
    if (debugStatus.textContent !== debugText) debugStatus.textContent = debugText;
    document.getElementById("debug-toggle").setAttribute("aria-expanded", String(!!this.debugMenuOpen));
    document.getElementById("history").textContent = `CONTACT / ${g.history.slice(-8).map(entry => `${Hop.CAST[entry.type]?.name || entry.type} (${entry.label}${entry.partner ? "＋" + (Hop.CAST[entry.partner]?.name || entry.partner) : ""})`).join(" → ") || "—"}`;
    // Display only: a SPECIAL SUCCESS panel (normal or merchant) waits while the cut-in covers the stage
    // (Graphics.specialCutinCovering: until its fade-out / the reducedMotion still ends), then stays for
    // specialMessageDuration of game time — the same length as before — even after game.specialMessage
    // expires. MISS / other messages are unchanged. The aria-live announcement is not delayed.
    if (g.specialMessage && g.specialMessage !== this.panelMessage) {
      this.panelMessage = g.specialMessage;
      // Cycle 74 (display only): merchant successes keep the MERCHANT title (parallel to MERCHANT SPECIAL!).
      const merchantOk = g.specialMessage.label === "SPECIAL SUCCESS" && (g.specialCutin || g.combo);
      const mt = merchantOk ? (g.specialCutin?.merchantType || Hop.UI.merchantTypeFromDetail(g.specialMessage.detail)) : null;
      this.successPanel = merchantOk
        ? { title: mt ? "MERCHANT SUCCESS!" : "SPECIAL SUCCESS!", detail: g.specialMessage.detail || "", waiting: true, remaining: c.specialMessageDuration, clock: g.phaseTime } : null;
    }
    const held = this.successPanel;
    if (held) {
      const dt = Math.max(0, g.phaseTime - held.clock); held.clock = g.phaseTime;
      // Also waits for a combo scene to finish (the panel follows the final blow).
      if (held.waiting) held.waiting = !!g.combo || !!Hop.Graphics?.specialCutinCovering?.(g.specialCutin, this.visual.reducedMotion);
      else held.remaining -= dt;
      if (g.special || g.state !== s.FLYING || held.remaining <= 0) this.successPanel = null;
    }
    const success = this.successPanel;
    const specialPanel = document.getElementById("special-panel");
    if (specialPanel.dataset) {
      const kind = g.special ? (g.special.merchantType ? "merchant" : g.special.type) :
        g.specialMessage?.label === "SPECIAL MISS" ? "miss" : "success";
      if (specialPanel.dataset.kind !== kind) specialPanel.dataset.kind = kind;
    }
    specialPanel.className = g.special ? "special-panel" : "special-panel resolved";
    specialPanel.hidden = !g.special && success ? success.waiting
      : (g.state !== s.FLYING && !(g.state === s.RESULT && g.specialMessage?.label === "SPECIAL MISS" && Date.now() < this.messageUntil)) || (!g.special && !g.specialMessage);
    document.getElementById("special-title").textContent = g.special ? (g.special.merchantType ? "MERCHANT SPECIAL!" : "SPECIAL!") : success ? success.title : Hop.UI.specialPanelTitle(g.specialMessage);
    document.getElementById("special-detail").textContent = g.special ? (g.special.merchantType ? `商人 Type ${g.special.merchantType} / ${c.merchantNames[g.special.merchantType]}` : `${Hop.CAST[g.special.type].name} / ${c.specials[g.special.type].name}`) + " · タップ / クリック" : success ? success.detail : Hop.UI.specialMessageDetail(g.specialMessage);
    document.getElementById("special-track").hidden = !g.special;
    document.getElementById("special-fill").style.width = `${g.special ? 100 * g.special.remaining / c.specialWindow : 0}%`;
    if (!this.rulesShown) {
      this.rulesShown = true;
      const sn = t => c.specials[t].name;
      document.getElementById("special-rules").textContent = `受付 ${c.specialWindow}秒。BOOST→BOUNCE隣接でBOOST SPECIAL（${sn("BOOST")}）、BOUNCE→BOOST隣接でBOUNCE SPECIAL（${sn("BOUNCE")}）。隣接は未使用キャラのx順。DASH後、BOOST・BOUNCE・STOPPERに触れず再DASHでDASH SPECIAL（${sn("DASH")}）。準備なしでも接触時に${Math.round(c.dashSpecialChance * 100)}%の抽選。BOOST・BOUNCE・DASH後、地面バウンド・GUARD接触なしでSTOPPER SPECIAL（${sn("STOPPER")}）。BRAKE（${sn("BRAKE")}）：AERIAL DOWN成功後、地面・他キャラ・UPなしで接触。ANGLE（${sn("ANGLE")}）：接触時${Math.round(c.angleSpecialChance * 100)}%抽選。GUARD（${sn("GUARD")}）：通常GUARDを持って再GUARD、または先の${c.sageForesightRange}px以内に未接触の僧侶か盗賊がいる場合（聖護結界中を除く）。ごくまれに謎の商人が現れる…？`;
    }
    const chargeText = g.downCharge >= 1 ? "READY" : `${Math.min(99, Math.floor(g.downCharge * 100 + 1e-9))}%`;
    document.getElementById("down-charge").value = g.downCharge;
    set("up-status", `AERIAL ↑ ×${g.upRemaining}`);
    set("down-status", floating ? "AERIAL / 浮遊中は使用不可" : g.special ? "DOWN / SPECIAL受付中" : g.state === s.RESULT ? "DOWN / 終了" : `AERIAL ↓ ${chargeText}`);
    set("contact-status", `CONTACT / ${g.contact ? Hop.CAST[g.contact.label.split(" ")[0]]?.name || g.contact.label : "—"}`);
    const contactTag = document.getElementById("contact-tag");
    contactTag.hidden = g.state !== s.FLYING || !g.contact || !!g.special || !!g.specialMessage || !!this.successPanel;
    const contactType = g.contact?.label.split(" ")[0];
    contactTag.textContent = g.contact ? `${Hop.CAST[contactType]?.name || contactType} · ${g.contact.label.includes("GUARD BLOCK") ? "結界でガード！" : Hop.CAST[contactType]?.effect || g.contact.label}` : "";
    contactTag.style.color = this.objectColor(g.contact?.label);
    const labels = { READY: "画面をタップ / クリック / Space", AIM_ANGLE: "タップで角度決定", AIM_POWER: "タップで発射", RESULT: "画面をタップ（Space）してRETRY" };
    const mode = g.aerialMode;
    const flightHint = g.combo ? "TAP → SKIP" : g.special ? "TAP → SPECIAL!" : floating ? "FLOAT / 浮遊中" : !airborne ? "AERIAL / 空中で使用可能" : mode === "DOWN" ? `AERIAL ↓ ${chargeText}` : `AERIAL ↑ ×${g.upRemaining}`;
    const fastHint = g.timeScale > 1.05 ? `スキップ ▶▶ ×${Math.round(g.timeScale)}${g.tapFinishesRun() ? " · タップで結果へ" : ""}` : null;
    set("hint", labels[g.state] || fastHint || flightHint);
    // Display only: let a playing STOP_RESULT show through, then fade the overlay in. Runs every
    // update (before the state-change early return). The overlay stays un-hidden with the same
    // content, aria and tap handling; only its opacity changes.
    const overlayAlpha = g.tempoEnabled ? Hop.UI.tempoOverlayAlpha(this.visual, g.phaseTime, g.state)
      : Hop.Sprites?.resultOverlayAlpha ? Hop.Sprites.resultOverlayAlpha(this.visual, g.phaseTime, g.state) : 1;
    const opacity = overlayAlpha >= 1 ? "" : String(Math.round(overlayAlpha * 1000) / 1000);
    if (this.overlay.style.opacity !== opacity) this.overlay.style.opacity = opacity;
    // RESULT entrance (smooth display only): the distance counts up with an ease-out once the overlay shows.
    if (Hop.Graphics?.smooth && g.state === s.RESULT && g.state === this.lastState && Number.isFinite(g.finalDistance)) {
      if (this.countFrom === null && overlayAlpha > 0) this.countFrom = g.phaseTime;
      const u = this.visual.reducedMotion || this.countFrom === null ? 1 : Math.min(1, (g.phaseTime - this.countFrom) / (g.tempoEnabled ? c.resultCountTime : 0.8));
      const text = `${(g.finalDistance * (u >= 1 ? 1 : Hop.Smooth.easeOutCubic(u))).toFixed(1)} m`, el = document.getElementById("result-distance");
      if (this.countFrom !== null && el.textContent !== text) el.textContent = text;
    }
    // Rank stamp (tempo mode): revealed with its SE once the RESULT overlay is fully in.
    const rankEl = document.getElementById("result-rank");
    if (rankEl && g.state === s.RESULT && g.state === this.lastState && this.rankPending && overlayAlpha >= 1) {
      this.rankPending = false; rankEl.hidden = false;
      const nextEl = document.getElementById("overlay-next"); if (nextEl) nextEl.hidden = !nextEl.innerHTML; // shown with the stamp
      try { Hop.Audio?.play?.(Hop.Game.rankStampSe(rankEl.textContent)); } catch { /* SE is optional. */ }
    }
    if (g.state === this.lastState) return;
    // Final slide stop SE: once, when a run that slid to a halt turns into RESULT (僧侶 stops have their own SE).
    if (g.state === s.RESULT && this.lastState === s.FLYING && g.endCause?.kind === "slide") { try { Hop.Audio?.play?.("SLIDE_STOP"); } catch { /* SE is optional. */ } }
    this.countFrom = null;
    if (rankEl) {
      const rank = g.state === s.RESULT && g.tempoEnabled ? Hop.Game.rank(g.finalDistance) : null;
      rankEl.hidden = true; this.rankPending = !!rank;
      rankEl.textContent = rank || ""; if (rankEl.dataset) rankEl.dataset.rank = rank || "";
      rankEl.className = rank ? "rank-stamp rank-" + rank.toLowerCase() + " rank-len" + rank.length : "rank-stamp"; // len2/3: smaller glyphs fit the circle
    }
    this.overlay.classList?.toggle?.("new-record", g.state === s.RESULT && !g.debugUsed && g.newRecords.length > 0);
    // Cycle 74 (display only): light merchant-met flourish after meeting the merchant this run (DEBUG excluded).
    const metMerchantNow = g.state === s.RESULT && !g.debugUsed && (g.merchantStats.attempts > 0 || g.merchantStats.successes > 0);
    this.overlay.classList?.toggle?.("merchant-met", metMerchantNow);
    this.lastState = g.state;
    if (this.visual.poster) this.page.dataset.phase = g.state;
    const extra = document.getElementById("result-extra"), headline = document.getElementById("result-headline");
    if (extra && headline) {
      headline.textContent = g.state === s.RESULT ? Hop.UI.resultHeadline(g) : "";
      extra.hidden = !headline.textContent;
      const quote = document.getElementById("result-quote");
      if (quote) {
        const line = extra.hidden ? "" : Hop.UI.heroQuote(g);
        if (quote.textContent !== line) quote.textContent = line;
      }
    }
    document.getElementById("result-highlights").textContent = g.state === s.RESULT ? "今回のハイライト：" + Hop.UI.highlights(g).join(" · ") : "";
    const helpedEl = document.getElementById("result-helped");
    const endEl = document.getElementById("result-end");
    if (endEl) endEl.textContent = g.state === s.RESULT ? Hop.UI.endCauseText(g) : "";
    if (helpedEl) helpedEl.textContent = g.state === s.RESULT ? "効いたもの：" + (Hop.UI.helped(g).join(" · ") || "なし（通常接触のみ）") : "";
    this.overlay.hidden = g.state !== s.READY && g.state !== s.RESULT;
    document.getElementById("flight-tag").hidden = g.state !== s.FLYING;
    const label = document.getElementById("overlay-label");
    label.hidden = g.state !== s.RESULT;
    if (!label.hidden) label.textContent = "FINAL DISTANCE / 最終飛距離";
    document.getElementById("overlay-title").textContent = g.state === s.RESULT ? `${g.finalDistance.toFixed(1)} m` : "異世界Truck Crash!!";
    const detail = document.getElementById("overlay-detail");
    let detailText = "";
    if (g.state === s.READY) detailText = "タップで角度、パワーの順に決めて発射。\n上昇中はタップで急降下、下降中は上昇。\nSPECIAL! が出たらタップで成功。";
    if (g.state === s.RESULT) detailText = `${g.body.bounces} 回の地面接触 · 角度 ${g.angle.toFixed(1)}° · パワー ${Math.round(g.power * 100)}%`;
    if (detail.textContent !== detailText) detail.textContent = detailText;
    // RESULT near-miss line: same table as the stamp (UI.nextRank). Tempo mode reveals it together with the stamp.
    const nextEl = document.getElementById("overlay-next");
    if (nextEl) {
      const nr = g.state === s.RESULT && Number.isFinite(g.finalDistance) ? Hop.UI.nextRank(g.finalDistance) : null;
      nextEl.innerHTML = Hop.UI.nearMissHtml(nr);
      nextEl.hidden = !nr || (g.tempoEnabled && this.rankPending);
    }
    document.getElementById("overlay-prompt").textContent = g.state === s.RESULT ? "もう一度 遊ぶ  /  RETRY" : "タップでスタート";
    document.getElementById("result-stats").hidden = g.state !== s.RESULT;
    // Portrait-phone one-line mirror of the result panel (cycle 48; shown by CSS only there): RESULT only, emptied otherwise.
    const summaryEl = document.getElementById("result-summary");
    if (summaryEl) { summaryEl.hidden = g.state !== s.RESULT; if (g.state !== s.RESULT) summaryEl.textContent = ""; }
    if (g.state === s.RESULT) {
      // Cycle 72: NEW RECORD type labels (飛距離 / 高さ / 速度); flourish for any record key.
      const recordText = Hop.UI.recordStatusText(g);
      // Cycle 77 (display only): weight NEW RECORD above FLIGHT RECORD / DEBUG in the panel.
      const recEl = document.getElementById("record-status");
      recEl.textContent = recordText;
      // Exclusive hierarchy class (works in the test harness DOM that has no classList).
      recEl.className = g.debugUsed ? "is-debug-record" : g.newRecords.length ? "is-new-record" : "is-flight-record";
      // Cycle 74: portrait summary appends merchant Type·name when met (display only; short-screen wrap).
      const metMerchant = g.debugUsed || g.merchantStats.attempts > 0 || g.merchantStats.successes > 0;
      const merchantBit = metMerchant && g.merchantStats.lastType ? ` · 🎒${Hop.UI.merchantTypeLabel(g.merchantStats.lastType)}` : "";
      if (summaryEl) summaryEl.textContent = `${recordText} · DISTANCE 今回 ${g.finalDistance.toFixed(1)} m / BEST ${g.best.distance.toFixed(1)} m${merchantBit}`;
      document.getElementById("result-distance").textContent = Hop.Graphics?.smooth && !this.visual.reducedMotion ? "0.0 m" : `${g.finalDistance.toFixed(1)} m`; // smooth: counted up in update()
      document.getElementById("result-best").textContent = `${g.best.distance.toFixed(1)} m`;
      document.getElementById("result-height").textContent = `${(g.maxHeight / c.pixelsPerMeter).toFixed(1)} m`;
      document.getElementById("result-speed").textContent = `${(g.maxSpeed / c.pixelsPerMeter).toFixed(1)} m/s`;
      document.getElementById("contact-totals").textContent = `接触総数 ${g.history.length} / SPECIAL発生 ${g.specialCount} / 成功 ${g.specialSuccesses}`;
      // Hidden character: merchant totals only after meeting the merchant this run, or in DEBUG plays.
      // metMerchant already computed above for the portrait summary.
      document.getElementById("merchant-totals").hidden = !metMerchant;
      document.getElementById("merchant-totals").textContent = !metMerchant ? "" : Hop.UI.merchantTotalsText(g);
      const joined = {}; for (const e of g.history) if (e.partner) joined[e.partner] = (joined[e.partner] || 0) + 1;
      document.getElementById("type-counts").textContent = Object.entries(g.counts).map(([type, count]) => `${Hop.CAST[type].name} ${type} ${count}${joined[type] ? `（＋合体参加 ${joined[type]}）` : ""}`).join(" · ");
      document.getElementById("best-comparison").textContent = Hop.UI.bestComparisonText(g);
      document.getElementById("storage-status").textContent = g.debugUsed ? "このDEBUGプレイは自己ベストを更新・保存していません。" : g.storageAvailable ? "自己ベストはこのブラウザに保存されます。" : "保存領域を使用できません。自己ベストは今回の起動中のみ保持します。";
    }
  }
  // Tempo RESULT overlay: transparent for resultOverlayLead s of the victory pose, then fades in (resultOverlayFade).
  // No victory pose (mid-air stop / asset missing) or reduced motion: shown at once.
  static tempoOverlayAlpha(visual, phaseTime, state) {
    const c = Hop.CONFIG, at = visual?.stopAt;
    if (state !== Hop.STATES.RESULT || visual?.reducedMotion || !Hop.Sprites?.heroStopResult?.ready || !Number.isFinite(at)) return 1;
    const t = phaseTime - at - c.resultOverlayLead;
    return t < 0 ? 0 : c.resultOverlayFade > 0 ? Math.min(1, t / c.resultOverlayFade) : 1;
  }
  // Feedback events from the game (CHAIN / MILESTONE / NEW_RECORD / IMPACT): SE + display pops in visual.fx
  // (aged on the real-time clock, so fast-forward does not rush them). Reset on RETRY.
  updateFx() {
    const g = this.game, v = this.visual, now = g.realTime || 0;
    if (g.state !== Hop.STATES.FLYING) { if (g.state !== Hop.STATES.RESULT) { v.fx = []; v.kick = null; v.mileSeAt = null; } v.justGlowAt = null; g.fxEvents.length = 0; return; }
    v.fx = (v.fx || []).filter(f => now - f.at < 1.6);
    const held = [];
    for (const e of g.fxEvents.splice(0)) {
      // JUST!: SE at the launch tap; the pop waits behind the launch cut-in (which shows its own JUST!).
      if (e.kind === "JUST" && !e.sePlayed) { e.sePlayed = true; try { Hop.Audio?.play?.("JUST"); } catch { /* SE is optional. */ } }
      if (e.kind === "JUST") { if (g.launchCutin) { held.push(e); continue; } v.fx.push({ ...e, at: now }); v.justGlowAt = now; continue; }
      if (e.kind === "IMPACT") { v.kick = { at: now, k: e.k }; continue; }
      if (e.kind === "CHAIN") { v.fx = v.fx.filter(f => f.kind !== "CHAIN"); }
      // Fast Type C ride (cycle 32): a newer milestone pop replaces the older one of the same kind instead of stacking,
      // and small-milestone SEs are at least 0.25 s apart (normal flight never passes 100 m that fast).
      const mile = e.kind === "MILESTONE" || e.kind === "MILESTONE_BIG";
      if (mile) v.fx = v.fx.filter(f => f.kind !== e.kind);
      v.fx.push({ ...e, at: now });
      if (e.kind === "MILESTONE" && now - (v.mileSeAt ?? -1) < 0.25) continue;
      if (mile) v.mileSeAt = now;
      try {
        if (e.kind === "CHAIN") Hop.Audio?.play?.("CHAIN", { pitch: Hop.Audio.chainPitch(e.n) });
        else Hop.Audio?.play?.(e.kind);
      } catch { /* SE is optional. */ }
    }
    g.fxEvents.push(...held);
  }
  static zone(g) {
    const c = Hop.CONFIG;
    if (g.state !== Hop.STATES.FLYING || !(g.normalGuard || g.guardSpecial.active) || g.special) return null;
    const distance = g.body.x / c.pixelsPerMeter;
    // DEBUG merchant kinds treat their prepared character as the boundary (game.applyDebugSetup).
    const marked = g.debug && g.objects.find(o => o.debugBoundary && !o.used && o.x >= g.body.x);
    const boundary = marked ? marked.x / c.pixelsPerMeter : Math.max(c.boundaryMeters, Math.ceil(distance / c.boundaryMeters) * c.boundaryMeters);
    const remaining = boundary - distance;
    return remaining >= 0 && remaining <= c.merchantZoneMeters ? { boundary, remaining } : null;
  }
  // JUST! zone on the aim gauge in % of the track (angle: angleMin..angleMax; power: 0..100 like aim-fill), or null.
  // inside: the current angle (AIM_ANGLE) / power (AIM_POWER) is within that part of the JUST window.
  static justZone(g) {
    const c = Hop.CONFIG, s = Hop.STATES;
    if (c.justLaunchEnabled !== true || (g.state !== s.AIM_ANGLE && g.state !== s.AIM_POWER)) return null;
    if (g.state === s.AIM_ANGLE) {
      const lo = c.justAngleCenter - c.justAngleHalfWidth, hi = c.justAngleCenter + c.justAngleHalfWidth, span = c.angleMax - c.angleMin;
      return { left: (lo - c.angleMin) / span * 100, width: (hi - lo) / span * 100, inside: Math.abs(g.angle - c.justAngleCenter) <= c.justAngleHalfWidth };
    }
    return { left: c.justPowerMin * 100, width: (c.powerMax - c.justPowerMin) * 100, inside: g.power >= c.justPowerMin };
  }
  // HUD target names (2026-10-16 cycle 03): on-screen READY characters by name; an armed 戦士 / 僧侶 / 盗賊 with no
  // READY copy on screen is shown as "次の〇〇→" (the next one ahead fires while the arming lasts), so the HUD never
  // reads as if an off-screen character were the one in view. Same conditions as before (truthful).
  // Rank goal for a distance (m): current rank (Game.rank), the next higher rank and whole metres left (ceil), or
  // next null at the top rank. Same table as the RESULT stamp (config.rankThresholds).
  static nextRank(meters) {
    const d = Number.isFinite(meters) ? Math.max(0, meters) : 0, table = Hop.CONFIG.rankThresholds, rank = Hop.Game.rank(d);
    const i = table.findIndex(([r]) => r === rank), up = i > 0 ? table[i - 1] : null;
    return { rank, next: up ? up[0] : null, remaining: up ? Math.max(1, Math.ceil(up[1] - d)) : 0 };
  }
  // RESULT near-miss text for a UI.nextRank result ("" for none).
  // A tap right now would AERIAL ↓ dive (mirrors Game.aerial + the canvas HUD READY text).
  static downReadyNow(g) {
    return g.state === Hop.STATES.FLYING && !g.launchCutin && !g.combo && !g.special && g.merchant?.type !== "C" &&
      g.airborne() && g.aerialMode === "DOWN" && g.downCharge >= 1;
  }
  // Cycle 78/79 (display only): aria-live / panel outcome matches MERCHANT vs SPECIAL for SUCCESS and MISS.
  static specialOutcomeLabel(m) {
    if (!m) return "";
    const merchant = Hop.UI.merchantTypeFromDetail(m.detail);
    if (m.label === "SPECIAL SUCCESS" && merchant) return "MERCHANT SUCCESS";
    if (m.label === "SPECIAL MISS" && merchant) return "MERCHANT MISS";
    return m.label;
  }
  // Panel title: SUCCESS keeps the trailing !; MISS does not (same as pre-c79 SPECIAL MISS).
  static specialPanelTitle(m) {
    if (!m) return "";
    const base = Hop.UI.specialOutcomeLabel(m);
    return base === "SPECIAL SUCCESS" || base === "MERCHANT SUCCESS" ? base + "!" : base;
  }
  // SPECIAL panel detail after resolve. MISS adds why (no tap within the window) and what happened instead.
  static specialMessageDetail(m) {
    if (!m) return "";
    if (m.label !== "SPECIAL MISS" || !m.missOutcome) return m.detail || "";
    const why = `タップが間に合わず（受付 ${Hop.CONFIG.specialWindow}秒）`;
    const then = m.missOutcome === "stop" ? "僧侶の効果で停止" : m.missOutcome === "guard" ? (m.missType === "STOPPER" ? "GUARDで停止を防いだ" : "GUARDで打ち消し（効果なし）") : "通常の効果のみ";
    return `${m.detail} · ${why} → ${then}`;
  }
  // RESULT end-cause line from Game.endCause (set where the run actually stops).
  static endCauseText(g) {
    const e = g.endCause, stopper = Hop.CAST?.STOPPER?.name || "STOPPER";
    if (!e) return "";
    if (e.kind === "stopper") return `終了理由：${stopper}にぶつかって停止` + (e.miss ? "（SPECIAL MISS：タップが間に合わず）" : "");
    return "終了理由：地面を滑って停止（勢いが尽きた）";
  }
  // Pick one story from the completed run. Round both scores as on the result board before comparing them.
  // Keep the newspaper factual. The punch line is the hero's comment,
  // selected from this flight, with no RNG or additional save state.
  static heroQuote(g) {
    const say = line => "勇者「" + line + "」";
    if (g.merchantStats.revives > 0) return say("生き返ったら、また空だった。");
    if (g.endCause?.kind === "stopper") return say("お祈りの効き目、強すぎません？");
    if (g.history.some(h => h.partner && h.label === h.type + " SPECIAL")) return say("二人の息はぴったり。僕だけ息切れ。");
    if (g.body.bounces >= 4) return say("地面とはもう顔なじみです。");
    if (g.finalDistance >= 1000) return say("帰りの切符、あります？");
    if (!g.history.length) return say("誰か受け止めてくれてもよくない？");
    if (g.endCause?.kind === "slide") return say("ブレーキはズボンに任せました。");
    return say("次こそ着地も決めます。たぶん。");
  }
  static resultHeadline(g) {
    if (!Number.isFinite(g.finalDistance)) return "";
    const meters = Number(g.finalDistance.toFixed(1));
    const stoppedByCleric = g.endCause?.kind === "stopper";
    if (stoppedByCleric && !g.debugUsed && g.best.distance > g.finalDistance) {
      const gap = Number((Number(g.best.distance.toFixed(1)) - meters).toFixed(1));
      if (gap > 0 && gap <= 10) return `僧侶、自己ベストまであと${gap}mの勇者を制止`;
    }
    if (g.merchantStats.revives > 0) return `勇者、街道で復活　旅は${meters}m地点まで`;
    if (meters > 0 && g.body.bounces === 0 && !g.body.grounded && g.body.y > 0) return `勇者、地面に一度も触れず${meters}m`;
    for (let i = g.history.length - 1; i >= 0; i--) {
      const { type, label, partner } = g.history[i];
      if (label !== `${type} SPECIAL`) continue;
      const cast = Hop.CAST[type].name, move = Hop.CONFIG.specials[type].name;
      return partner ? `${cast}と${Hop.CAST[partner].name}、街道で「${move}」を披露` : `${cast}の「${move}」が決まる`;
    }
    if (stoppedByCleric) return `僧侶、${meters}m地点で勇者に待った`;
    if (!g.history.length) return `勇者、仲間に触れずひとりで${meters}m`;
    if (g.endCause?.kind === "slide") return `勇者、街道を滑って${meters}m地点でひと休み`;
    return `勇者の旅、${meters}m地点で幕`;
  }
  static nearMissHtml(nr) {
    return !nr ? "" : nr.next ? `ランク ${nr.rank} · あと <b>${nr.remaining}m</b> で ${nr.next}` : `最高ランク <b>${nr.rank}</b> 到達！`;
  }
  static readyHudTargets(g, ready = Hop.UI.readyTargets(g)) {
    const shown = ready.filter(t => t.label === "SPECIAL"), onScreen = new Set(shown.map(t => t.object.type));
    const names = [...new Set(shown.map(t => Hop.CAST[t.object.type].name))];
    if (g.state === Hop.STATES.FLYING && !g.special && !g.specialMessage && g.merchant?.type !== "C") {
      for (const [key, type] of [["dash", "DASH"], ["stopper", "STOPPER"], ["brake", "BRAKE"]]) {
        if (g.specialArmed[key] && !onScreen.has(type)) names.push("次の" + Hop.CAST[type].name + "→");
      }
    }
    return names;
  }
  static readyTargets(g) {
    if (g.state !== Hop.STATES.FLYING || g.special || g.specialMessage || g.merchant?.type === "C") return [];
    const c = Hop.CONFIG, zone = Hop.UI.zone(g);
    const future = g.objects.filter(o => !o.used).sort((a, b) => a.x - b.x);
    return future.flatMap(object => {
      const x = c.launchX + object.x - g.cameraX;
      if (x < 0 || x > c.width || object.x < g.body.x - c.objectWidth / 2 - c.playerRadius) return [];
      const rule = c.specials[object.type];
      const partner = future.find(o => o.x > object.x);
      const eligible = rule && (rule.trigger === "adjacent" ? partner?.type === rule.partner :
        rule.trigger === "guard" ? g.normalGuard && !g.guardSpecial.active :
        rule.trigger === "chance" ? false : g.specialArmed[rule.trigger]);
      // The merchant is a hidden character (rare draw): normal play never previews it. Only DEBUG plays (which
      // skip the draw, so the merchant is certain there) mark the boundary target as "MERCHANT".
      const merchant = g.debug && zone && Math.abs(object.x / c.pixelsPerMeter - zone.boundary) < 1e-7 && c.merchantTypes[object.type];
      return merchant || eligible ? [{ object, label: merchant ? "MERCHANT" : "SPECIAL" }] : [];
    });
  }
  // RESULT "what helped": every success of this run with counts, from the run's own records (the same labels
  // resolveSpecial / normalContact write): JUST launch, SPECIAL per character, merchant types, GUARD blocks.
  static helped(g) {
    const sp = {}, merchant = [], out = [], partners = {};
    const withPartner = t => partners[t] ? "（＋" + Object.keys(partners[t]).map(p => Hop.CAST?.[p]?.name || p).join("・") + "）" : "";
    let blocks = 0;
    for (const e of g.history || []) {
      const m = e.label.match(/MERCHANT TYPE ([A-D])/);
      if (m) merchant.push(m[1]);
      else if (e.label === e.type + " SPECIAL") { sp[e.type] = (sp[e.type] || 0) + 1; if (e.partner) (partners[e.type] ||= {})[e.partner] = 1; }
      else if (e.label.includes("GUARDED")) blocks++;
    }
    if (g.justLaunch) out.push("JUST発射");
    for (const t of Object.keys(Hop.CAST || {})) if (sp[t]) out.push(`${Hop.CAST[t].name} SPECIAL×${sp[t]}${withPartner(t)}`);
    for (const t of Object.keys(sp)) if (!Hop.CAST?.[t]) out.push(`${t} SPECIAL×${sp[t]}`);
    if (merchant.length) out.push(Hop.UI.merchantHelpedText(merchant));
    if (blocks) out.push(`GUARD BLOCK×${blocks}`);
    return out;
  }
  // Cycle 74 (display only): merchant Type · item-name labels (same · separator as NEW RECORD).
  static merchantTypeLabel(type) {
    const name = Hop.CONFIG?.merchantNames?.[type];
    return name ? `Type ${type} · ${name}` : type ? `Type ${type}` : "";
  }
  static merchantTypeFromDetail(detail) {
    const m = String(detail || "").match(/^商人 Type ([A-D])/);
    return m ? m[1] : null;
  }
  static merchantHelpedText(types) {
    const names = (types || []).map(t => Hop.CONFIG?.merchantNames?.[t]).filter(Boolean);
    // Keep "商人 Type X→Y" prefix so older includes()-style checks still match.
    return "商人 Type " + types.join("→") + (names.length ? " · " + names.join("→") : "");
  }
  static merchantTotalsText(g) {
    const last = g.merchantStats?.lastType;
    const lastLabel = last ? Hop.UI.merchantTypeLabel(last) : "—";
    return `商人SPECIAL発生 ${g.merchantStats.attempts} / 成功 ${g.merchantStats.successes} / 最終 ${lastLabel} / 復活 ${g.merchantStats.revives}`;
  }
  // Cycle 72 (display only): which BEST keys this RESULT updated. Order matches Game.finish() score keys.
  static RECORD_KEYS = ["distance", "height", "speed"];
  static RECORD_LABELS = { distance: "飛距離", height: "高さ", speed: "速度" };
  static recordTypeLabels(keys) {
    const set = new Set(keys || []);
    return Hop.UI.RECORD_KEYS.filter(k => set.has(k)).map(k => Hop.UI.RECORD_LABELS[k]);
  }
  static recordStatusText(g) {
    if (g.debugUsed) return "DEBUG PLAY / 記録対象外";
    const labels = Hop.UI.recordTypeLabels(g.newRecords);
    return labels.length ? "NEW RECORD! · " + labels.join(" · ") : "FLIGHT RECORD";
  }
  // BEST comparison grid; ★更新 marks the lines that set a new record this run.
  static bestComparisonText(g) {
    const c = Hop.CONFIG, mark = key => g.newRecords.includes(key) ? " ★更新" : "";
    return [
      `DISTANCE 今回 ${g.finalDistance.toFixed(1)} m / BEST ${g.best.distance.toFixed(1)} m` + mark("distance"),
      `HEIGHT 今回 ${(g.maxHeight / c.pixelsPerMeter).toFixed(1)} m / BEST ${g.best.height.toFixed(1)} m` + mark("height"),
      `SPEED 今回 ${(g.maxSpeed / c.pixelsPerMeter).toFixed(1)} m/s / BEST ${g.best.speed.toFixed(1)} m/s` + mark("speed")
    ].join("\n");
  }
  static highlights(g) {
    const ranked = g.history.map(entry => {
      const merchant = entry.label.match(/MERCHANT TYPE ([A-D])/);
      if (merchant) return { rank: 0, text: "🎒 商人 " + Hop.UI.merchantTypeLabel(merchant[1]) };
      if (entry.label === entry.type + " SPECIAL") return { rank: entry.type === "STOPPER" ? 1 : 2, text: entry.type === "STOPPER" ? "⚡ 僧侶「" + Hop.CONFIG.specials[entry.type].name + "」" : "✨ " + Hop.CAST[entry.type].name + " SPECIAL" };
      if (entry.label.includes("GUARDED")) return { rank: 3, text: "🛡 " + Hop.CAST[entry.type].name + "をGUARD BLOCK" };
      return null;
    }).filter(Boolean).sort((a, b) => a.rank - b.rank);
    return ranked.length ? [...new Set(ranked.map(item => item.text))].slice(0, 3) : [g.history.length + "回の接触・" + g.body.bounces + "回バウンド"];
  }
  updateQuality() {
    const g = this.game, c = Hop.CONFIG, flying = g.state === Hop.STATES.FLYING;
    const el = id => document.getElementById(id);
    el("stage").className = flying ? "stage flying" : "stage";
    el("se-toggle").textContent = Hop.Audio?.muted ? "音声・SE OFF" : "音声・SE ON";
    el("se-toggle").setAttribute("aria-pressed", String(!!Hop.Audio?.muted));
    el("flight-hud").hidden = !flying;
    // During a scene this existing, screen-sized HUD carries the skip instruction.
    el("aerial-hud").className = g.special && !g.combo ? "subdued" : "";
    const charge = g.downCharge >= 1 ? "READY" : Math.min(99, Math.floor(g.downCharge * 100 + 1e-9)) + "%";
    el("aerial-hud-text").textContent = g.combo ? "タップでスキップ ▶▶" : g.special ? "SPECIAL優先" : g.merchant?.type === "C" ? "AERIAL 使用不可" : !g.airborne() ? "AERIAL / 空中のみ" : g.aerialMode === "UP" ? "AERIAL ↑ ×" + g.upRemaining : "AERIAL ↓ " + charge;
    el("aerial-hud-charge").value = g.downCharge;
    el("aerial-hud-charge").hidden = !!g.special || !!g.combo || g.merchant?.type === "C" || g.aerialMode === "UP";
    const m = g.merchant;
    el("merchant-hud").hidden = !m;
    el("merchant-hud-text").textContent = !m ? "" : m.type === "A" ? "🧪 TYPE A ×" + m.remaining : m.type === "B" ? "⚡ CHARGE " + m.charge + "/" + c.typeBMaxCharge + (m.revives > 1 ? " ×" + m.revives : "") : m.type === "C" ? "FLOAT " + m.remaining + "/" + c.typeCCount : "BOUND ×" + m.remaining;
    el("merchant-hud-charge").hidden = m?.type !== "B";
    el("merchant-hud-charge").value = m?.type === "B" ? m.charge / c.typeBMaxCharge : 0;
    this.visual.readyTargets = Hop.UI.readyTargets(g);
    // Next rank goal (flight only): written only when the text changes (whole metres).
    const nr = flying ? Hop.UI.nextRank(g.body.x / c.pixelsPerMeter) : null, nrEl = el("next-rank");
    if (nrEl) {
      nrEl.hidden = !nr;
      const html = !nr ? "" : nr.next ? `次のランク <b>${nr.next}</b> まで あと ${nr.remaining}m` : `最高ランク <b>${nr.rank}</b> 到達！`;
      if (nrEl.innerHTML !== html) nrEl.innerHTML = html;
    }
    const targets = Hop.UI.readyHudTargets(g, this.visual.readyTargets);
    el("ready-targets").hidden = !targets.length;
    el("ready-targets").textContent = targets.length ? "SPECIAL READY · 対象：" + targets.join(" / ") : "";
    // MERCHANT ZONE hint: DEBUG plays only (the merchant is hidden in normal play).
    const zone = g.debug ? Hop.UI.zone(g) : null;
    el("merchant-zone").hidden = !zone || !!g.specialMessage;
    el("merchant-zone").textContent = zone ? "MERCHANT ZONE · あと " + zone.remaining.toFixed(1) + "m" : "";
    // Announce edges only: never percent, seconds or a repeated frame.
    const events = [];
    if (g.specialMessage && g.specialMessage !== this.notices.message) this.messageUntil = Date.now() + g.specialMessage.remaining * 1000;
    if (g.special && g.special !== this.notices.special) events.push((g.special.merchantType ? "商人 " + Hop.UI.merchantTypeLabel(g.special.merchantType) : Hop.CAST[g.special.type].name) + " SPECIAL受付開始");
    else if (g.specialMessage && g.specialMessage !== this.notices.message && (g.specialMessage.label !== this.notices.message?.label || g.specialMessage.detail !== this.notices.message?.detail)) { const detail = Hop.UI.specialMessageDetail(g.specialMessage); events.push(Hop.UI.specialOutcomeLabel(g.specialMessage) + (detail ? " · " + detail : "")); } // SUCCESS/MISS: same wording as the panel (cycle 26 / 78 merchant)
    if (flying && g.guardSpecial.active !== this.notices.guard) events.push(g.guardSpecial.active ? "GUARD SPECIAL開始" : "GUARD SPECIAL終了");
    if (flying && g.downCharge >= 1 && this.notices.charge < 1) events.push("AERIAL DOWN READY");
    // RESULT edge (2026-10-17 cycle 25): screen readers hear the outcome once (text only; same values as on screen).
    const result = g.state === Hop.STATES.RESULT;
    if (result && !this.notices.result && Number.isFinite(g.finalDistance)) {
      const rank = g.tempoEnabled ? Hop.Game.rank(g.finalDistance) : null;
      const rec = Hop.UI.recordStatusText(g);
      events.push(["RESULT " + g.finalDistance.toFixed(1) + " m", rank && "ランク " + rank,
        g.debugUsed || g.newRecords.length ? rec : null].filter(Boolean).join(" · "));
    }
    const notice = events.join(" · "), live = el("announcements");
    if (notice && live.textContent !== notice) live.textContent = notice;
    else if (!notice && ((this.notices.charge >= 1 && g.downCharge < 1) || (!flying && g.state !== Hop.STATES.RESULT)) && live.textContent) live.textContent = "";
    this.notices = { special: g.special, message: g.specialMessage, charge: g.downCharge, guard: g.guardSpecial.active, result };
  }
  // DEBUG menu (development only). Opened by the D key or the DEBUG button; items are rendered only when it
  // opens (so the hidden merchant never sits in the page in normal play). While open, game time is paused (main.js).
  static debugMenuHtml(active) {
    const esc = text => String(text).replace(/[&<>"']/g, ch => "&#" + ch.charCodeAt(0) + ";");
    const item = (id, key) => {
      const label = Hop.Game.debugKindLabel(id), on = (active || "off") === id;
      // Active kind: .active + aria-pressed + aria-current +「選択中」so the current check is obvious on short screens.
      return `<button type="button" class="debug-item${on ? " active" : ""}" data-debug-kind="${id}" aria-pressed="${on}"${on ? ' aria-current="true"' : ""}><kbd>${key}</kbd><b>${esc(label.title)}${on ? '<span class="debug-current"> 選択中</span>' : ""}</b><small>${esc(label.detail)}</small></button>`;
    };
    const group = (title, name, extra = "") => `<section class="debug-group"><h3>${title}</h3><div class="debug-items">${extra}${Hop.DEBUG_KINDS.filter(k => k.group === name).map(k => item(k.id, k.key)).join("")}</div></section>`;
    return `<div class="debug-menu-panel"><div class="debug-menu-head"><strong id="debug-menu-title">DEBUGメニュー</strong><button type="button" class="debug-close" data-debug-close aria-label="DEBUGメニューを閉じる">閉じる（Esc / D）</button></div>` +
      `<p class="debug-menu-note">Dキー / DEBUGボタンで開く。番号キー（商人は Q W E R）かクリックで選択。Esc・もう一度D・背景で閉じる（開いている間は時間が止まる）。URLの <code>?debug=種類</code> でも直接指定。選択中はハイライト。DEBUGを使ったプレイは記録対象外（OFFにしてRETRYで復帰）。</p>` +
      group("基本（0 / 1 / 9）", "basic", item("off", "0")) + group("SPECIAL（2〜8・最初の接触）", "special") + group("謎の商人（Q W E R・すぐ出会う）", "merchant") + `</div>`;
  }
  static debugKeyKind(code) {
    const key = /^(?:Digit|Numpad)([0-9])$/.exec(code || "")?.[1] || /^Key([QWER])$/.exec(code || "")?.[1];
    if (!key) return null;
    return key === "0" ? "off" : Hop.DEBUG_KINDS.find(kind => kind.key === key)?.id || null;
  }
  openDebugMenu() {
    const menu = document.getElementById("debug-menu");
    menu.innerHTML = Hop.UI.debugMenuHtml(this.game.activeDebugKind());
    menu.hidden = false; this.debugMenuOpen = true;
    const current = menu.querySelector?.(`[data-debug-kind="${this.game.activeDebugKind() || "off"}"]`);
    current?.focus?.({ preventScroll: true });
    this.update();
  }
  closeDebugMenu() {
    const menu = document.getElementById("debug-menu");
    const wasOpen = !!this.debugMenuOpen;
    menu.hidden = true; this.debugMenuOpen = false;
    if (wasOpen) document.getElementById("debug-toggle").focus?.({ preventScroll: true });
    this.update();
  }
  toggleDebugMenu() { if (this.debugMenuOpen) this.closeDebugMenu(); else this.openDebugMenu(); }
  selectDebugKind(id) {
    this.game.setDebugKind(id === "off" ? null : id);
    this.closeDebugMenu();
  }
  objectColor(type) { return Hop.Graphics.objectColor(type); }
  draw() {
    // devicePixelRatio can change (zoom, another monitor) without a CSS size change.
    if (window.devicePixelRatio !== this.backingDpr) this.resizeBacking();
    const c = Hop.CONFIG, b = this.backing;
    this.ctx.setTransform(b.width / c.width, 0, 0, b.height / c.height, 0, 0);
    Hop.Graphics.draw(this.ctx, this.game, this.visual);
  }
};
