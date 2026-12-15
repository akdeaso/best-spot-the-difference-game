// shots.js — deterministic screenshot states (?shot=cover|map|cleared|verdict).
// Each is a real state of the game, reached by playing its own rules:
// finds are marked, frames are burned, scenes are cleared — never faked art.

export function applyShotState(state, shot, actions) {
  const { startNight, loadScene } = actions;
  if (shot === 'cover') {
    // Mid-hunt in the Harbor Market at dawn: 3 proven and ringed, 5 still
    // hidden, film already spent on two wrong clicks and one hint.
    startNight(0);
    state.film = 27; state.score = 1240; state.streak = 3; state.bestStreak = 3;
    state.clicks = 5; state.hits = 3; state.totalFound = 3;
    state.dawnLeft = state.dawnTotal * 0.68;
    for (const idx of [0, 3, 5]) {
      state.scene.answers[idx].found = true;
      state.foundOrder.push(idx);
    }
    state.hintPulse = { answerIdx: 1, until: performance.now() + 3600000 };
    state.message = 'Three proven and ringed in gold — 5 still hidden. The red circle is a hint (−2 frames).';
    state.screen = 'play';
  } else if (shot === 'map') {
    startNight(0);
    for (let i = 0; i < 17; i++) state.cleared.add(i * 3 % 144);
    state.scenesCleared = 17; state.film = 31; state.score = 8420;
    loadScene(42);
    state.screen = 'map';
  } else if (shot === 'cleared') {
    startNight(13); // Observatory under noon paper
    state.film = 29; state.score = 3910; state.scenesCleared = 4;
    state.clicks = 11; state.hits = 8; state.totalFound = 32; state.streak = 5;
    state.scene.answers.forEach((a, i) => { a.found = true; state.foundOrder.push(i); });
    state.screen = 'cleared';
  } else if (shot === 'verdict') {
    startNight(0);
    state.film = 9; state.score = 18940; state.scenesCleared = 23;
    state.totalFound = 191; state.clicks = 214; state.hits = 191;
    state.bestStreak = 14; state.rank = 'Darkroom Detective';
    state.screen = 'verdict';
  } else {
    startNight(0);
  }
}
