// main.js — the night shift: film economy, marking, dawn pressure, screens.
// The core dilemma: every wrong click burns one of the film frames you need
// to prove the remaining forgeries, and hints burn two from the same roll.

import {
  buildSceneCatalogue144, FILM_FRAMES_AT_NIGHTFALL, FILM_COST_OF_A_WRONG_CLICK,
  FILM_COST_OF_A_HINT, FILM_EARNED_PER_SCENE_CLEARED, FILM_BURNED_WHEN_DAWN_CATCHES_YOU,
} from './catalogue.js';
import { buildScene } from './scene.js';
import {
  VIEW_W, VIEW_H, PANEL, paintPlayScreen, paintTitleScreen, paintMapScreen,
  paintClearedScreen, paintVerdictScreen,
} from './render.js';
import { sfx, setMuted, isMuted } from './sound.js';
import { applyShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export const state = {
  screen: 'title', // title | play | map | cleared | verdict
  catalogue: buildSceneCatalogue144(),
  scene: null, foundOrder: [], cleared: new Set(),
  film: FILM_FRAMES_AT_NIGHTFALL, score: 0, streak: 0, bestStreak: 0,
  scenesCleared: 0, totalFound: 0, clicks: 0, hits: 0,
  dawnTotal: 150_000, dawnLeft: 150_000, paused: false, zoomLens: false,
  mouse: { x: 0, y: 0, inside: false },
  reticle: { visible: false, side: 'left', x: 290, y: 270 },
  hintPulse: null, wrongFlash: null, now: 0,
  message: 'Find the 8 differences. A wrong click burns 1 film frame.',
  rank: '—', best: 0,
};
try { state.best = Number(localStorage.getItem('last-exposure-best') || 0); } catch { state.best = 0; }

export function startNight(firstSceneIndex = 0) {
  state.film = FILM_FRAMES_AT_NIGHTFALL;
  state.score = 0; state.streak = 0; state.bestStreak = 0;
  state.scenesCleared = 0; state.totalFound = 0; state.clicks = 0; state.hits = 0;
  state.cleared = new Set();
  loadScene(firstSceneIndex);
}

export function loadScene(index) {
  const def = state.catalogue[((index % 144) + 144) % 144];
  state.scene = buildScene(def);
  state.foundOrder = [];
  state.hintPulse = null; state.wrongFlash = null;
  state.dawnTotal = 150_000 - def.diffSet.subtlety * 30_000;
  state.dawnLeft = state.dawnTotal;
  state.screen = 'play';
  state.message = `${def.title}: 8 differences hide here. Wrong click = −1 frame.`;
}

function rankForNight() {
  if (state.scenesCleared >= 40) return 'Master Archivist';
  if (state.scenesCleared >= 20) return 'Darkroom Detective';
  if (state.scenesCleared >= 10) return 'Sharp-Eyed Developer';
  if (state.scenesCleared >= 4) return 'Night Assistant';
  return 'Apprentice of the Safelight';
}

function endNight() {
  state.rank = rankForNight();
  state.screen = 'verdict';
  if (state.scenesCleared > state.best) {
    state.best = state.scenesCleared;
    try { localStorage.setItem('last-exposure-best', String(state.best)); } catch { /* private mode */ }
  }
}

// burnFilmFrames: the one pool every mistake and hint draws from. Running
// dry ends the run on the spot — that is the spent-resource pressure.
export function burnFilmFrames(count, why) {
  state.film -= count;
  if (state.film <= 0) {
    state.film = 0;
    state.message = why;
    endNight();
    return false;
  }
  return true;
}

export function markDifferenceAt(side, localX, localY) {
  if (state.screen !== 'play' || state.paused) return;
  sfx.shutter();
  state.clicks++;
  const hit = state.scene.answers.findIndex((a) =>
    !a.found && Math.hypot(a.x - localX, (a.y - 24) - localY) <= 40);
  if (hit >= 0) {
    const answer = state.scene.answers[hit];
    answer.found = true;
    state.foundOrder.push(hit);
    state.hits++; state.totalFound++;
    state.streak++; state.bestStreak = Math.max(state.bestStreak, state.streak);
    const gained = 100 + state.streak * 15 + Math.round(state.dawnLeft / 5000);
    state.score += gained;
    sfx.found(state.streak);
    const remain = state.scene.answers.filter((a) => !a.found).length;
    state.message = `Proven: ${answer.label}. +${gained} · ${remain} still hidden.`;
    if (remain === 0) {
      state.scenesCleared++;
      state.cleared.add(state.scene.def.index);
      state.film += FILM_EARNED_PER_SCENE_CLEARED;
      state.score += 400;
      sfx.sceneCleared();
      state.screen = 'cleared';
    }
  } else {
    state.streak = 0;
    state.wrongFlash = { side, x: localX, y: localY, until: state.now + 650 };
    sfx.burnFilm();
    state.message = `No difference there — a frame burns. ${Math.max(0, state.film - FILM_COST_OF_A_WRONG_CLICK)} left after this.`;
    burnFilmFrames(FILM_COST_OF_A_WRONG_CLICK, 'The last frame burned on a wrong click.');
  }
}

export function spendHintExposure() {
  if (state.screen !== 'play' || state.paused) return;
  const hidden = state.scene.answers.map((a, i) => (a.found ? -1 : i)).filter((i) => i >= 0);
  if (!hidden.length) return;
  sfx.hint();
  const answerIdx = hidden[Math.floor(Math.random() * hidden.length)];
  state.hintPulse = { answerIdx, until: state.now + 2400 };
  state.message = `The safelight circles one forgery — 2 frames burned for the hint.`;
  burnFilmFrames(FILM_COST_OF_A_HINT, 'The hint burned the last of the film.');
}

function dawnTick(dtMs) {
  if (state.screen !== 'play' || state.paused) return;
  state.dawnLeft -= dtMs;
  if (state.dawnLeft <= 0) {
    sfx.dawnCatchesYou();
    state.message = `Dawn light leaks in and fogs ${FILM_BURNED_WHEN_DAWN_CATCHES_YOU} frames.`;
    if (burnFilmFrames(FILM_BURNED_WHEN_DAWN_CATCHES_YOU, 'Dawn fogged the last frames.')) {
      loadScene(state.scene.def.index + 1);
    }
  }
}

// ------------------------------------------------------------------- input
function toCanvasCoords(event) {
  const r = canvas.getBoundingClientRect();
  return { x: (event.clientX - r.left) * VIEW_W / r.width, y: (event.clientY - r.top) * VIEW_H / r.height };
}

canvas.addEventListener('mousemove', (event) => {
  const p = toCanvasCoords(event);
  state.mouse = { ...p, inside: true };
});
canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; });

canvas.addEventListener('click', (event) => {
  const p = toCanvasCoords(event);
  if (state.screen === 'title') { sfx.uiClick(); startNight(0); return; }
  if (state.screen === 'verdict') { sfx.uiClick(); startNight(0); return; }
  if (state.screen === 'cleared') { sfx.uiClick(); loadScene(state.scene.def.index + 1); return; }
  if (state.screen === 'map') {
    const row = Math.floor((p.y - 122) / 52);
    const col = Math.floor((p.x - 262) / 82);
    if (row >= 0 && row < 12 && col >= 0 && col < 12 && p.x >= 262) {
      sfx.uiClick(); loadScene(row * 12 + col);
    }
    return;
  }
  if (state.screen !== 'play') return;
  if (p.y > 700 && p.y < 744) {
    if (p.x > 688 && p.x < 864) spendHintExposure();
    else if (p.x > 884 && p.x < 1060) state.zoomLens = !state.zoomLens;
    else if (p.x > 1080) state.screen = 'map';
    return;
  }
  for (const [side, x0] of [['left', PANEL.leftX], ['right', PANEL.rightX]]) {
    const lx = p.x - x0, ly = p.y - PANEL.y;
    if (lx >= 0 && lx <= PANEL.w && ly >= 0 && ly <= PANEL.h) markDifferenceAt(side, lx, ly);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key;
  if (key === 'Tab') { event.preventDefault(); state.screen = state.screen === 'map' ? 'play' : 'map'; return; }
  if (key === 'Escape' && state.screen === 'map') { state.screen = 'play'; return; }
  if (key === 'm' || key === 'M') { setMuted(!isMuted()); state.message = isMuted() ? 'Sound off.' : 'Sound on.'; return; }
  if (key === 'p' || key === 'P') { state.paused = !state.paused; return; }
  if (state.screen === 'title' && (key === 'Enter' || key === ' ')) { startNight(0); return; }
  if (state.screen === 'verdict' && key === 'Enter') { startNight(0); return; }
  if (state.screen === 'cleared' && key === 'Enter') { loadScene(state.scene.def.index + 1); return; }
  if (state.screen !== 'play') return;
  if (key === 'h' || key === 'H') spendHintExposure();
  if (key === 'z' || key === 'Z') state.zoomLens = !state.zoomLens;
  const step = event.shiftKey ? 42 : 14;
  const r = state.reticle;
  if (key.startsWith('Arrow')) {
    event.preventDefault();
    r.visible = true;
    if (key === 'ArrowLeft') r.x -= step;
    if (key === 'ArrowRight') r.x += step;
    if (key === 'ArrowUp') r.y -= step;
    if (key === 'ArrowDown') r.y += step;
    if (r.x < 0 && r.side === 'right') { r.side = 'left'; r.x = PANEL.w - 20; }
    if (r.x > PANEL.w && r.side === 'left') { r.side = 'right'; r.x = 20; }
    r.x = Math.max(8, Math.min(PANEL.w - 8, r.x));
    r.y = Math.max(8, Math.min(PANEL.h - 8, r.y));
  }
  if ((key === 'Enter' || key === ' ') && r.visible) {
    event.preventDefault();
    markDifferenceAt(r.side, r.x, r.y);
  }
});

// -------------------------------------------------------------------- loop
let lastFrame = performance.now();
function frame(nowMs) {
  const dt = Math.min(100, nowMs - lastFrame);
  lastFrame = nowMs;
  state.now = nowMs;
  dawnTick(dt);
  if (state.screen === 'title') paintTitleScreen(ctx, state);
  else if (state.screen === 'map') paintMapScreen(ctx, state);
  else if (state.screen === 'cleared') paintClearedScreen(ctx, state);
  else if (state.screen === 'verdict') paintVerdictScreen(ctx, state);
  else paintPlayScreen(ctx, state);
  requestAnimationFrame(frame);
}

const params = new URLSearchParams(location.search);
if (params.has('shot')) applyShotState(state, params.get('shot'), { startNight, loadScene });
else loadScene(0), state.screen = 'title';
requestAnimationFrame(frame);
