// input.js — mouse and keyboard state for one frame: where the pointer is,
// which plot it is over, and which keys were just pressed. The game loop
// polls this; nothing here changes game state.
export function createInput(canvas) {
  const input = {
    mouseX: -1, mouseY: -1, mouseDown: false,
    clicked: null, // {x, y} once per click, consumed by the loop
    keys: new Set(), pressed: new Set(),
  };
  const toLocal = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * (canvas.width / r.width), y: (e.clientY - r.top) * (canvas.height / r.height) };
  };
  canvas.addEventListener('mousemove', (e) => {
    const p = toLocal(e); input.mouseX = p.x; input.mouseY = p.y;
  });
  canvas.addEventListener('mousedown', (e) => {
    const p = toLocal(e); input.mouseX = p.x; input.mouseY = p.y; input.mouseDown = true;
  });
  window.addEventListener('mouseup', (e) => {
    const p = toLocal(e);
    if (input.mouseDown) input.clicked = p;
    input.mouseDown = false;
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    input.keys.add(e.key.toLowerCase());
    input.pressed.add(e.key.toLowerCase());
    if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(e.key.toLowerCase())) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.key.toLowerCase()));
  input.endFrame = () => { input.clicked = null; input.pressed.clear(); };
  return input;
}
