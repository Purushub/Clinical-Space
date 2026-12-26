import {
  PILLARS,
  SEVEN_DAY_ROADMAP,
  GALLERY_SHOTS,
  PATIENT_CASE,
  ETHICS_DILEMMAS,
  INTERNET_RESOURCES,
  QUIZ_QUESTIONS
} from "./data.js";

import {
  createHeroSpineScene,
  createAnatomyInspectorScene,
  createEndoscopeSurgeryScene,
  createRobotArmScene
} from "./scene3d.js";

const state = {
  stage: "stage-1",
  xp: 0,
  sound: true,
  voice: false,
  mentorMode: false,
  xray: false,
  aiEnabled: false,
  aiSamples: 150,
  nerveTouches: 0,
  tipIdx: 0,
  quizIdx: 0,
  quizScore: 0,
  quizAnswered: false,
  pitchSec: 180,
  pitchTimer: null
};

const DOCTOR_GUIDE = {
  "stage-1": {
    tag: "Day 1–7 Briefing",
    nextStage: "stage-2",
    nextLabel: "Start ER Case →",
    tips: [
      "Welcome to CCIS Clinical Space! Orbit the 3D spine rig on the right, or click Stage 2 to diagnose our ER patient.",
      "Explore the 3 pillars below — Real Medicine, AI & Robotics, and Mentor Pitch — plus our 7-day Moonshot roadmap.",
      "Tap any photo in the Simulation Lab Gallery to see how students built physical spine tumour rigs!"
    ]
  },
  "stage-2": {
    tag: "Explore • ER Case",
    nextStage: "stage-3",
    nextLabel: "Open Endoscope →",
    tips: [
      "Check Aarav's STAN ECG & run the Neuro and MRI tests, then peel back Skin, Ribs, and X-Ray layers on the 3D spine!",
      "Notice how the lobulated pink tumours press right against the yellow lumbar nerve roots inside the canal.",
      "Ready to remove them? Connect your diagnosis below and step into the Endoscope suite!"
    ]
  },
  "stage-3": {
    tag: "Build • Endoscope & AI",
    nextStage: "stage-4",
    nextLabel: "Operate Robot →",
    tips: [
      "You are the surgeon! Steer with WASD or the D-pad, click tumours to resect them, and never touch the yellow nerve!",
      "Toggle 'AI Vision: ON' to see real-time bounding boxes — then try Dim Light + low training frames to test AI failure modes!",
      "Once all 3 tumours are cleared, move to Stage 4 to extract them with our 7-DOF surgical robot arm."
    ]
  },
  "stage-4": {
    tag: "Build • Robotic Arm",
    nextStage: "stage-5",
    nextLabel: "Ethics & Pitch →",
    tips: [
      "Use the virtual gamepad (or WASD + I/K) to guide the EndoWrist tip over a tumour until it glows GOLD, then hit EXTRACT!",
      "Notice how teleoperation blends smooth robotic joints with your human clinical judgment.",
      "Have a USB/Bluetooth game controller? Plug it in — it controls the 3D surgical robot live!"
    ]
  },
  "stage-5": {
    tag: "Showcase • Ethics & Pitch",
    nextStage: "stage-1",
    nextLabel: "Back to Overview",
    tips: [
      "Solve the 3 clinical AI ethics scenarios on the left, then test your team in the CCIS Clinical Quiz!",
      "Customize your Med-Tech Pitch Card below and practice with the 3-minute mentor timer."
    ]
  }
};

function doctorSpeak(text, mood = "talking") {
  const avatar = document.getElementById("doctor-avatar");
  const mouth = document.getElementById("doc-mouth");
  const speechEl = document.getElementById("doc-speech-text");
  if (!avatar || !speechEl) return;

  speechEl.textContent = text;
  avatar.classList.remove("happy", "alert");
  if (mood === "happy" || mood === "alert") {
    void avatar.offsetWidth;
    avatar.classList.add(mood);
  }
  if (mouth) {
    mouth.classList.add("talking");
    clearTimeout(mouth._t);
    mouth._t = setTimeout(() => mouth.classList.remove("talking"), 1400);
  }

  if (state.voice && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.rate = 1.05;
      window.speechSynthesis.speak(u);
    } catch {
      // Ignore speech errors
    }
  }
}

// Web Audio monitor sounds
let audioCtx = null;
function playSfx(type) {
  if (!state.sound) return;
  try {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (type === "beep") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === "alarm") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.linearRampToValueAtTime(170, now + 0.25);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (type === "win") {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = "sine";
        o.frequency.value = f;
        o.connect(g);
        g.connect(audioCtx.destination);
        g.gain.setValueAtTime(0.1, now + i * 0.06);
        g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.24);
        o.start(now + i * 0.06);
        o.stop(now + i * 0.06 + 0.24);
      });
    }
  } catch {
    // Ignore browser autoplay restrictions
  }
}

function addXP(amt, msg) {
  state.xp += amt;
  document.getElementById("xp-score").textContent = state.xp;
  showToast(`+${amt} XP — ${msg}`);
}

function showToast(msg) {
  const el = document.getElementById("toast");
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(el._t);
  el._t = setTimeout(() => el.classList.remove("show"), 2600);
}

function fireConfetti() {
  if (typeof window.confetti === "function") {
    window.confetti({
      particleCount: 70,
      spread: 68,
      origin: { y: 0.65 },
      colors: ["#14b8a6", "#38bdf8", "#facc15", "#ffffff"]
    });
  }
}

// =========================================================================
// LAZY 3D SCENE LIFECYCLE
// =========================================================================
let heroScene = null;
let anatomyScene = null;
let endoScene = null;
let robotScene = null;

function ensureStageScenes(stageId) {
  if (stageId === "stage-1" && !heroScene) {
    heroScene = createHeroSpineScene(document.getElementById("hero-canvas-host"));
  }
  if (stageId === "stage-2" && !anatomyScene) {
    anatomyScene = createAnatomyInspectorScene(document.getElementById("anatomy-canvas-host"));
    startEcgLoop();
  }
  if (stageId === "stage-3" && !endoScene) {
    endoScene = createEndoscopeSurgeryScene(
      document.getElementById("endo-canvas-host"),
      document.getElementById("ai-overlay-canvas"),
      {
        onNerveHit() {
          state.nerveTouches += 1;
          playSfx("alarm");
          appendLog("endo-log", "⚠️ CAUTION: Yellow nerve root touched! Keep clear of spinal nerves.", "err");
          doctorSpeak("Careful, surgeon! You grazed the yellow spinal nerve root — steer clear before dissecting.", "alert");
          updateEndoStatus(null);
        },
        onStickyPartial(name) {
          playSfx("beep");
          appendLog("endo-log", `✂️ Sticky ${name} partially freed — click once more to complete excision.`, "info");
        },
        onTumourRemoved(name, remaining) {
          playSfx("win");
          appendLog("endo-log", `✅ Resected ${name}! Remaining: ${remaining}`, "ok");
          addXP(20, `Resected ${name} cleanly!`);
          updateEndoStatus(remaining);
          if (remaining === 0) {
            fireConfetti();
            showToast("🎉 All 3 spinal tumours successfully removed!");
            doctorSpeak("Brilliant microsurgery! All 3 tumours cleared with minimal nerve stress. Try the 7-DOF Robot next!", "happy");
          } else {
            doctorSpeak(`Nice excision of ${name}! ${remaining} tumour${remaining > 1 ? "s" : ""} left to locate.`, "happy");
          }
        }
      }
    );
  }
  if (stageId === "stage-4" && !robotScene) {
    robotScene = createRobotArmScene(document.getElementById("robot-canvas-host"), (joints, count, extractedName) => {
      document.getElementById("rob-yaw").textContent = joints.yaw.toFixed(2);
      document.getElementById("rob-sh").textContent = joints.shoulder.toFixed(2);
      document.getElementById("rob-el").textContent = joints.elbow.toFixed(2);
      document.getElementById("rob-count").textContent = `${count} / 3`;
      document.getElementById("robot-status-pill").textContent =
        count === 3
          ? "🎉 All 3 Tumours Extracted!"
          : `Extracted: ${count} / 3 • Align glowing tip near tumour (turns Gold) → Extract!`;
      if (extractedName) {
        playSfx("win");
        appendLog("robot-log", `🤖 Extracted ${extractedName} via robotic teleoperation!`, "ok");
        addXP(25, `Robotic extraction: ${extractedName}`);
        doctorSpeak(count === 3 ? "All 3 tumours extracted by EndoWrist! Ready for Ethics & Mentor Pitch in Stage 5!" : `Precision grab on ${extractedName}!`, "happy");
        if (count === 3) fireConfetti();
      }
    });
  }
}

function updateDoctorBarForStage(stageId) {
  const guide = DOCTOR_GUIDE[stageId];
  if (!guide) return;
  state.tipIdx = 0;
  document.getElementById("doc-stage-tag").textContent = guide.tag;
  const actBtn = document.getElementById("doc-action-btn");
  actBtn.textContent = guide.nextLabel;
  actBtn.dataset.targetStage = guide.nextStage;
  doctorSpeak(guide.tips[0], "talking");
}

function goToStage(stageId) {
  state.stage = stageId;
  document.querySelectorAll(".stage-tab").forEach((t) => t.classList.toggle("active", t.dataset.stage === stageId));
  document.querySelectorAll(".stage-panel").forEach((p) => p.classList.toggle("active", p.id === stageId));
  updateDoctorBarForStage(stageId);
  requestAnimationFrame(() => ensureStageScenes(stageId));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll(".stage-tab").forEach((t) => t.addEventListener("click", () => goToStage(t.dataset.stage)));
document.querySelectorAll("[data-goto]").forEach((b) => b.addEventListener("click", () => goToStage(b.dataset.goto)));

document.getElementById("doc-next-tip").addEventListener("click", () => {
  const guide = DOCTOR_GUIDE[state.stage];
  state.tipIdx = (state.tipIdx + 1) % guide.tips.length;
  playSfx("beep");
  doctorSpeak(guide.tips[state.tipIdx], "talking");
});

document.getElementById("doc-action-btn").addEventListener("click", (e) => {
  const next = e.currentTarget.dataset.targetStage || "stage-2";
  goToStage(next);
});

// Topbar controls (including Voice & Fullscreen top-right)
document.getElementById("sound-toggle").addEventListener("click", (e) => {
  state.sound = !state.sound;
  e.currentTarget.textContent = state.sound ? "🔊 Monitor Audio" : "🔇 Muted";
});

document.getElementById("voice-toggle").addEventListener("click", (e) => {
  state.voice = !state.voice;
  e.currentTarget.classList.toggle("active", state.voice);
  e.currentTarget.textContent = state.voice ? "🗣️ Voice: On" : "🗣️ Voice: Off";
  if (state.voice) doctorSpeak(document.getElementById("doc-speech-text").textContent, "talking");
  else if ("speechSynthesis" in window) window.speechSynthesis.cancel();
});

document.getElementById("mentor-toggle").addEventListener("click", (e) => {
  state.mentorMode = !state.mentorMode;
  e.currentTarget.classList.toggle("active", state.mentorMode);
  document.getElementById("mentor-drawer").hidden = !state.mentorMode;
});

const fsBtn = document.getElementById("fullscreen-toggle");
function syncFsBtn() {
  const isFull = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
  fsBtn.classList.toggle("active", isFull);
  fsBtn.textContent = isFull ? "🗗 Exit Fullscreen" : "⛶ Fullscreen";
}
fsBtn.addEventListener("click", async () => {
  try {
    if (!document.fullscreenElement && !document.webkitFullscreenElement) {
      const root = document.documentElement;
      if (root.requestFullscreen) await root.requestFullscreen();
      else if (root.webkitRequestFullscreen) root.webkitRequestFullscreen();
    } else {
      if (document.exitFullscreen) await document.exitFullscreen();
      else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
    }
  } catch {
    showToast("Fullscreen blocked by browser.");
  }
});
document.addEventListener("fullscreenchange", syncFsBtn);
document.addEventListener("webkitfullscreenchange", syncFsBtn);

function appendLog(hostId, msg, cls = "info") {
  const host = document.getElementById(hostId);
  const d = document.createElement("div");
  d.className = `log-line ${cls}`;
  d.textContent = msg;
  host.prepend(d);
}

// =========================================================================
// STAGE 1: PILLARS, 7-DAY ROADMAP, GALLERY & RESOURCES
// =========================================================================
function renderStage1() {
  document.getElementById("pillars-grid").innerHTML = PILLARS.map(
    (p) => `
    <div class="pillar-card">
      <img src="${p.img}" alt="${p.alt}" loading="lazy" />
      <div class="pillar-body">
        <div>
          <span class="tag-teal">${p.badge}</span>
          <h3 style="margin-top:8px;">${p.title}</h3>
          <p style="font-size:0.86rem; color:var(--ink-muted); margin:6px 0 0;">${p.desc}</p>
        </div>
        <button class="btn-outline" data-pillar-goto="${p.goto}" style="width:fit-content;">Open Activity →</button>
      </div>
    </div>`
  ).join("");

  document.querySelectorAll("[data-pillar-goto]").forEach((b) => {
    b.addEventListener("click", () => goToStage(b.dataset.pillarGoto));
  });

  // 7-day roadmap
  const strip = document.getElementById("roadmap-strip");
  const detail = document.getElementById("roadmap-detail");
  strip.innerHTML = SEVEN_DAY_ROADMAP.map(
    (d, i) => `
    <button class="day-node ${i === 2 ? "active" : ""}" data-idx="${i}">
      <div class="mono" style="font-size:0.76rem; color:#5eead4; font-weight:700;">${d.day} • ${d.phase}</div>
      <div style="font-size:0.84rem; font-weight:700; margin-top:3px;">${d.title}</div>
    </button>`
  ).join("");

  function selectDay(idx) {
    const d = SEVEN_DAY_ROADMAP[idx];
    strip.querySelectorAll(".day-node").forEach((n, i) => n.classList.toggle("active", i === idx));
    detail.innerHTML = `
      <span class="tag-cyan">${d.day} — ${d.phase} Phase</span>
      <h4 style="margin:6px 0 4px;">${d.title}</h4>
      <p style="margin:0; font-size:0.9rem; color:var(--ink-muted);">${d.detail}</p>`;
  }
  strip.querySelectorAll(".day-node").forEach((n) => {
    n.addEventListener("click", () => {
      playSfx("beep");
      selectDay(Number(n.dataset.idx));
    });
  });
  selectDay(2);

  // Gallery
  const galHost = document.getElementById("gallery-grid");
  galHost.innerHTML = GALLERY_SHOTS.map(
    (g, i) => `
    <div class="gallery-thumb" data-idx="${i}">
      <img src="${g.file}" alt="${g.title}" loading="lazy" />
      <div style="padding:10px 12px;">
        <strong style="font-size:0.86rem;">${g.title}</strong>
        <div style="font-size:0.76rem; color:var(--ink-muted); margin-top:2px;">${g.caption}</div>
      </div>
    </div>`
  ).join("");
  galHost.querySelectorAll(".gallery-thumb").forEach((c) => {
    c.addEventListener("click", () => {
      const g = GALLERY_SHOTS[Number(c.dataset.idx)];
      openModal(g.title, `<img src="${g.file}" alt="${g.title}" style="width:100%; border-radius:12px;" /><p style="margin-top:10px; color:var(--ink-muted);">${g.caption}</p>`);
    });
  });

  // External resources
  document.getElementById("resources-grid").innerHTML = INTERNET_RESOURCES.map(
    (r) => `
    <a class="resource-card" href="${r.url}" target="_blank" rel="noopener noreferrer">
      <div>
        <span class="tag-teal">${r.tag}</span>
        <h4 style="margin-top:8px; font-size:0.96rem;">${r.title} ↗</h4>
        <p style="font-size:0.82rem; color:var(--ink-muted); margin:6px 0 0;">${r.desc}</p>
      </div>
      <span style="font-size:0.78rem; font-weight:700; color:#5eead4;">Visit Resource →</span>
    </a>`
  ).join("");
}

// =========================================================================
// STAGE 2: EXPLORE — ER CASE, ECG ANIMATION & X-RAY SPINE
// =========================================================================
let ecgStarted = false;
function startEcgLoop() {
  if (ecgStarted) return;
  ecgStarted = true;
  const canvas = document.getElementById("ecg-canvas");
  const ctx = canvas.getContext("2d");
  let x = 0;

  function ecgY(phase) {
    // Classic P-QRS-T synthetic waveform
    if (phase > 0.15 && phase < 0.24) return -7 * Math.sin(((phase - 0.15) / 0.09) * Math.PI);
    if (phase >= 0.30 && phase < 0.34) return 6;
    if (phase >= 0.34 && phase < 0.39) return -28 * Math.sin(((phase - 0.34) / 0.05) * Math.PI);
    if (phase >= 0.39 && phase < 0.44) return 10;
    if (phase > 0.56 && phase < 0.72) return -10 * Math.sin(((phase - 0.56) / 0.16) * Math.PI);
    return 0;
  }

  let prevY = 46;
  function tick() {
    requestAnimationFrame(tick);
    if (state.stage !== "stage-2") return;
    ctx.fillStyle = "rgba(5, 8, 17, 0.06)";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const phase = (x % 135) / 135;
    const y = 48 + ecgY(phase);
    ctx.strokeStyle = "#14b8a6";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(x, prevY);
    ctx.lineTo(x + 2, y);
    ctx.stroke();

    prevY = y;
    x += 2;
    if (x >= canvas.width) {
      x = 0;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }
  tick();
}

function renderStage2Case() {
  document.getElementById("case-patient-name").textContent = `Patient: ${PATIENT_CASE.name}`;
  document.getElementById("case-complaint").textContent = PATIENT_CASE.chiefComplaint;

  const testsRow = document.getElementById("case-tests-row");
  testsRow.innerHTML = PATIENT_CASE.tests
    .map((t) => `<button class="btn-outline case-test-btn" data-id="${t.id}">🔬 ${t.name}</button>`)
    .join("");
  testsRow.querySelectorAll(".case-test-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const t = PATIENT_CASE.tests.find((x) => x.id === btn.dataset.id);
      playSfx("beep");
      appendLog("case-test-output", `[${t.name}] ${t.result} → ${t.clue}`, "ok");
      doctorSpeak(t.clue, "talking");
      addXP(10, `Reviewed ${t.name}`);
    });
  });

  const diagHost = document.getElementById("case-diagnosis-list");
  diagHost.innerHTML = PATIENT_CASE.diagnoses
    .map((d, i) => `<button class="quiz-opt diag-opt" data-idx="${i}">${d.label}</button>`)
    .join("");
  diagHost.querySelectorAll(".diag-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const d = PATIENT_CASE.diagnoses[Number(btn.dataset.idx)];
      btn.classList.add(d.correct ? "correct" : "wrong");
      playSfx(d.correct ? "win" : "alarm");
      appendLog("case-test-output", d.feedback, d.correct ? "ok" : "err");
      doctorSpeak(d.feedback, d.correct ? "happy" : "alert");
      if (d.correct) {
        fireConfetti();
        addXP(25, "Solved HMS MEDscience Clinical Case!");
      }
    });
  });
}

const anatLayers = { skin: true, skeleton: true, nerves: true, vessels: true };
document.querySelectorAll(".layer-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    const key = btn.dataset.layer;
    anatLayers[key] = !anatLayers[key];
    btn.classList.toggle("active", anatLayers[key]);
    playSfx("beep");
    if (anatomyScene) anatomyScene.setLayers(anatLayers);
  });
});

document.getElementById("xray-toggle-btn").addEventListener("click", (e) => {
  state.xray = !state.xray;
  e.currentTarget.classList.toggle("active", state.xray);
  e.currentTarget.textContent = state.xray ? "🦴 X-Ray: ON" : "🦴 X-Ray";
  if (anatomyScene) anatomyScene.setXRay(state.xray);
});

// =========================================================================
// STAGE 3: ENDOSCOPIC SURGERY & AI COMPUTER VISION
// =========================================================================
let remainingTumours = 3;
function updateEndoStatus(rem) {
  if (rem !== null) remainingTumours = rem;
  document.getElementById("endo-status-pill").textContent =
    `Tumours Remaining: ${remainingTumours} • Nerve Touches: ${state.nerveTouches}`;
}

document.querySelectorAll("[data-endo]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!endoScene) return;
    const [dx, dy, dz] = btn.dataset.endo.split(",").map(Number);
    endoScene.nudge(dx, dy, dz);
  });
});

document.getElementById("ai-vision-btn").addEventListener("click", (e) => {
  state.aiEnabled = !state.aiEnabled;
  e.currentTarget.classList.toggle("active", state.aiEnabled);
  e.currentTarget.textContent = state.aiEnabled ? "🤖 AI Vision: ON" : "🤖 AI Vision: OFF";
  if (endoScene) endoScene.setAI(state.aiEnabled, state.aiSamples);
  playSfx("beep");
  if (state.aiEnabled) {
    addXP(10, "Activated Moonshot Forge AI Tumour Overlay");
    doctorSpeak("Moonshot AI Vision active! Pink boxes mark detected tumours and yellow boxes guard the spinal nerve.", "happy");
  } else {
    doctorSpeak("AI Vision turned off — relying on surgeon eyesight alone.", "talking");
  }
});

document.getElementById("ai-samples-slider").addEventListener("input", (e) => {
  state.aiSamples = Number(e.target.value);
  document.getElementById("ai-samples-val").textContent = `${state.aiSamples} labelled images`;
  if (endoScene) endoScene.setAI(state.aiEnabled, state.aiSamples);
});

function syncDifficulty() {
  const dim = document.getElementById("diff-dim").checked;
  const bleed = document.getElementById("diff-bleed").checked;
  const sticky = document.getElementById("diff-sticky").checked;
  document.getElementById("endo-vignette").classList.toggle("dim", dim);
  document.getElementById("endo-bleeding").classList.toggle("on", bleed);
  if (endoScene) endoScene.setDifficulty({ dim, sticky });
}
["diff-dim", "diff-bleed", "diff-sticky"].forEach((id) => {
  document.getElementById(id).addEventListener("change", syncDifficulty);
});

document.getElementById("endo-reset-btn").addEventListener("click", () => {
  state.nerveTouches = 0;
  remainingTumours = 3;
  updateEndoStatus(3);
  if (endoScene) endoScene.resetTumours();
  appendLog("endo-log", "Tumours reset inside spinal canal.", "info");
});

// =========================================================================
// STAGE 4: TELEOPERATED SURGICAL ROBOT ARM
// =========================================================================
document.querySelectorAll("[data-rob]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (!robotScene) return;
    const [y, s, e] = btn.dataset.rob.split(",").map(Number);
    robotScene.move(y, s, e);
  });
});

document.getElementById("robot-grab-btn").addEventListener("click", () => {
  if (!robotScene) return;
  const got = robotScene.grabTumour();
  if (!got) {
    playSfx("alarm");
    appendLog("robot-log", "No tumour in gripper range — steer closer until tip turns GOLD.", "err");
  }
});

document.getElementById("robot-reset-btn").addEventListener("click", () => {
  if (robotScene) robotScene.reset();
  appendLog("robot-log", "Robot arm & 3 spine tumour targets reset.", "info");
});

// Keyboard shortcuts for Endoscope (Stage 3) & Robot Arm (Stage 4)
window.addEventListener("keydown", (e) => {
  if (["INPUT", "TEXTAREA"].includes(document.activeElement?.tagName)) return;
  const k = e.key.toLowerCase();
  if (state.stage === "stage-3" && endoScene) {
    if (k === "w") endoScene.nudge(0, 0.09, 0);
    if (k === "s") endoScene.nudge(0, -0.09, 0);
    if (k === "a") endoScene.nudge(-0.1, 0, 0);
    if (k === "d") endoScene.nudge(0.1, 0, 0);
    if (k === "q") endoScene.nudge(0, 0, -0.12);
    if (k === "e") endoScene.nudge(0, 0, 0.12);
  } else if (state.stage === "stage-4" && robotScene) {
    if (k === "a") robotScene.move(0.07, 0, 0);
    if (k === "d") robotScene.move(-0.07, 0, 0);
    if (k === "w") robotScene.move(0, 0.06, 0);
    if (k === "s") robotScene.move(0, -0.06, 0);
    if (k === "i") robotScene.move(0, 0, 0.06);
    if (k === "k") robotScene.move(0, 0, -0.06);
    if (k === " " || k === "x") {
      e.preventDefault();
      document.getElementById("robot-grab-btn").click();
    }
  }
});

// =========================================================================
// STAGE 5: ETHICS, PITCH TIMER & QUIZ
// =========================================================================
function renderStage5() {
  const ethHost = document.getElementById("ethics-list");
  ethHost.innerHTML = ETHICS_DILEMMAS.map(
    (d, di) => `
    <div style="background:var(--surface-2); border:1px solid var(--border); border-radius:14px; padding:14px;">
      <strong style="color:#5eead4;">${d.title}</strong>
      <p style="font-size:0.84rem; color:var(--ink-muted); margin:6px 0 10px;">${d.scenario}</p>
      <div style="display:flex; flex-direction:column; gap:6px;">
        ${d.options
          .map(
            (o, oi) =>
              `<button class="quiz-opt eth-opt" data-di="${di}" data-oi="${oi}" style="margin:0; font-size:0.84rem;">${o.text}</button>`
          )
          .join("")}
      </div>
      <div id="eth-verdict-${di}" style="display:none; margin-top:8px; font-size:0.82rem; padding:8px 10px; border-radius:10px;"></div>
    </div>`
  ).join("");

  ethHost.querySelectorAll(".eth-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      const di = Number(btn.dataset.di);
      const oi = Number(btn.dataset.oi);
      const dilemma = ETHICS_DILEMMAS[di];
      const ok = oi === dilemma.best;
      const vBox = document.getElementById(`eth-verdict-${di}`);
      vBox.style.display = "block";
      vBox.style.background = ok ? "rgba(20, 184, 166, 0.16)" : "rgba(244, 63, 94, 0.16)";
      vBox.textContent = dilemma.options[oi].verdict;
      playSfx(ok ? "win" : "alarm");
      if (ok) addXP(15, "Sound clinical ethics decision!");
    });
  });

  renderQuiz();
}

function renderQuiz() {
  const host = document.getElementById("quiz-host");
  if (state.quizIdx >= QUIZ_QUESTIONS.length) {
    document.getElementById("quiz-progress-pill").textContent = "Complete!";
    host.innerHTML = `
      <div style="text-align:center; padding:18px;">
        <div style="font-size:2.4rem;">🩺</div>
        <h3>CCIS Quiz Score: ${state.quizScore} / ${QUIZ_QUESTIONS.length}</h3>
        <button id="quiz-retry" class="btn-primary" style="margin-top:12px;">↺ Retry Quiz</button>
      </div>`;
    document.getElementById("quiz-retry").addEventListener("click", () => {
      state.quizIdx = 0;
      state.quizScore = 0;
      state.quizAnswered = false;
      renderQuiz();
    });
    return;
  }

  const q = QUIZ_QUESTIONS[state.quizIdx];
  document.getElementById("quiz-progress-pill").textContent = `Q ${state.quizIdx + 1} / ${QUIZ_QUESTIONS.length}`;
  host.innerHTML = `
    <span class="tag-cyan">${q.tag}</span>
    <p style="font-weight:700; margin:10px 0 12px;">${q.q}</p>
    <div>
      ${q.options.map((o, i) => `<button class="quiz-opt" data-i="${i}"><strong>${["A", "B", "C", "D"][i]}.</strong> ${o}</button>`).join("")}
    </div>
    <div id="quiz-fb" style="display:none; margin-top:10px;"></div>`;

  host.querySelectorAll(".quiz-opt").forEach((b) => {
    b.addEventListener("click", () => {
      if (state.quizAnswered) return;
      state.quizAnswered = true;
      const chosen = Number(b.dataset.i);
      const ok = chosen === q.answer;
      host.querySelectorAll(".quiz-opt").forEach((optBtn, idx) => {
        optBtn.disabled = true;
        if (idx === q.answer) optBtn.classList.add("correct");
        else if (idx === chosen && !ok) optBtn.classList.add("wrong");
      });
      if (ok) {
        state.quizScore += 1;
        playSfx("win");
        addXP(15, "Clinical Quiz Correct!");
      } else {
        playSfx("alarm");
      }
      const fb = document.getElementById("quiz-fb");
      fb.style.display = "block";
      fb.innerHTML = `
        <div style="background:var(--surface-2); padding:12px; border-radius:12px; border:1px solid ${ok ? "var(--teal)" : "var(--coral)"};">
          <strong>${ok ? "✅ Correct!" : "❌ Clinical Note:"}</strong>
          <p style="font-size:0.84rem; margin:4px 0 10px;">${q.explanation}</p>
          <button id="quiz-next" class="btn-primary">Next →</button>
        </div>`;
      document.getElementById("quiz-next").addEventListener("click", () => {
        state.quizIdx += 1;
        state.quizAnswered = false;
        renderQuiz();
      });
    });
  });
}

// 3-Minute Pitch Timer
function renderPitchTimer() {
  const m = String(Math.floor(state.pitchSec / 60)).padStart(2, "0");
  const s = String(state.pitchSec % 60).padStart(2, "0");
  document.getElementById("pitch-timer-readout").textContent = `${m}:${s}`;
}
document.getElementById("pitch-timer-btn").addEventListener("click", (e) => {
  if (state.pitchTimer) {
    clearInterval(state.pitchTimer);
    state.pitchTimer = null;
    e.currentTarget.textContent = "▶ Resume";
    return;
  }
  e.currentTarget.textContent = "⏸ Pause";
  state.pitchTimer = setInterval(() => {
    if (state.pitchSec > 0) {
      state.pitchSec -= 1;
      renderPitchTimer();
      if (state.pitchSec === 0) {
        playSfx("win");
        fireConfetti();
        showToast("🎉 Pitch complete! Great job CCIS team!");
        clearInterval(state.pitchTimer);
        state.pitchTimer = null;
        document.getElementById("pitch-timer-btn").textContent = "▶ Start 3m Timer";
      }
    }
  }, 1000);
});
document.getElementById("pitch-print-btn").addEventListener("click", () => window.print());

// Modal
function openModal(title, html) {
  document.getElementById("modal-title").textContent = title;
  document.getElementById("modal-content").innerHTML = html;
  document.getElementById("modal-backdrop").classList.add("open");
}
document.getElementById("modal-close").addEventListener("click", () => document.getElementById("modal-backdrop").classList.remove("open"));
document.getElementById("modal-backdrop").addEventListener("click", (e) => {
  if (e.target.id === "modal-backdrop") document.getElementById("modal-backdrop").classList.remove("open");
});

document.getElementById("open-sketchfab-doc").addEventListener("click", () => {
  openModal(
    "3D Doctor Model — Sketchfab Viewer (Doutor / Doctor)",
    `<div style="position:relative; width:100%; aspect-ratio:16/10; border-radius:14px; overflow:hidden; background:#0f172a;">
       <iframe title="Doutor / Doctor 3D Model" frameborder="0" allowfullscreen mozallowfullscreen="true" webkitallowfullscreen="true" allow="autoplay; fullscreen; xr-spatial-tracking" src="https://sketchfab.com/models/6c41e9a186b2485b9d151f821f7d3ff4/embed?autostart=1" style="width:100%; height:100%; border:0;"></iframe>
     </div>
     <div style="display:flex; justify-content:space-between; align-items:center; margin-top:12px; flex-wrap:wrap; gap:10px;">
       <span style="font-size:0.82rem; color:var(--ink-muted);">Interactive 3D character model streamed from Sketchfab</span>
       <a href="https://sketchfab.com/3d-models/doutordoctor-6c41e9a186b2485b9d151f821f7d3ff4" target="_blank" rel="noopener noreferrer" class="btn-outline">Open on Sketchfab ↗</a>
     </div>`
  );
});

// Init
renderStage1();
renderStage2Case();
renderStage5();
updateDoctorBarForStage("stage-1");
requestAnimationFrame(() => ensureStageScenes("stage-1"));
