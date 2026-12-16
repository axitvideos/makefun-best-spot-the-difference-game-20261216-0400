// Pointer and keyboard plumbing: turning raw events into picture-space
// guesses. The keyboard ring can roam both pictures; Enter marks a guess.

export function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

// Which picture a canvas point falls in, and where inside it. Null outside.
export function locateInPanels(point, panels, panelW, panelH) {
  for (let i = 0; i < panels.length; i++) {
    const p = panels[i];
    if (point.x >= p.x && point.x <= p.x + panelW &&
        point.y >= p.y && point.y <= p.y + panelH) {
      return { side: i, x: point.x - p.x, y: point.y - p.y };
    }
  }
  return null;
}

// The nearest still-hidden difference within its ring radius, or null.
export function hitDifference(differences, foundIds, x, y) {
  let best = null;
  let bestDist = Infinity;
  for (const d of differences) {
    if (foundIds.has(d.id)) continue;
    const dist = Math.hypot(d.x - x, d.y - y);
    if (dist <= d.r && dist < bestDist) {
      best = d;
      bestDist = dist;
    }
  }
  return best;
}

const MOVE_KEYS = {
  ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1],
  a: [-1, 0], d: [1, 0], w: [0, -1], s: [0, 1],
};

// Wires keydown to game verbs: move / mark / hint / pause / restart / mute /
// confirm. Returns an unwire function.
export function wireKeyboard(target, verbs) {
  const onKey = (event) => {
    const key = event.key;
    const move = MOVE_KEYS[key] || MOVE_KEYS[key.toLowerCase()];
    if (move) {
      event.preventDefault();
      verbs.move(move[0], move[1], event.shiftKey ? 4 : 16);
    } else if (key === 'Enter' || key === ' ') {
      event.preventDefault();
      verbs.confirm();
    } else if (key === 'h' || key === 'H') verbs.hint();
    else if (key === 'p' || key === 'P' || key === 'Escape') verbs.pause();
    else if (key === 'r' || key === 'R') verbs.restart();
    else if (key === 'm' || key === 'M') verbs.mute();
    else if (key === 'Tab') {
      event.preventDefault();
      verbs.switchSide();
    }
  };
  target.addEventListener('keydown', onKey);
  return () => target.removeEventListener('keydown', onKey);
}
