// Keyboard + mouse, normalised to game actions. Canvas is fixed 1280x800 logical.
export function attachInput(canvas, state, onAction) {
  const toGame = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width * 1280, y: (e.clientY - r.top) / r.height * 800 };
  };
  window.addEventListener('keydown', (e) => {
    if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
    if (e.repeat) return;
    state.keys[e.code] = true;
    onAction('keydown', e.code);
  });
  window.addEventListener('keyup', (e) => { state.keys[e.code] = false; onAction('keyup', e.code); });
  canvas.addEventListener('pointermove', (e) => { const p = toGame(e); state.mouse.x = p.x; state.mouse.y = p.y; });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e); state.mouse.x = p.x; state.mouse.y = p.y; state.mouse.down = true;
    onAction('pointerdown', null);
  });
  window.addEventListener('pointerup', () => { state.mouse.down = false; onAction('pointerup', null); });
}
export const holding = (s) => !!(s.keys.Space || s.mouse.down);
export const steerOf = (s) => (s.keys.ArrowLeft || s.keys.KeyA ? -1 : 0) + (s.keys.ArrowRight || s.keys.KeyD ? 1 : 0);
