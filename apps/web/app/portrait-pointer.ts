export function portraitPointer(scene: HTMLElement, pointerX: number, pointerY: number) {
  const sceneRect = scene.getBoundingClientRect();
  const canvasRect = scene.closest('.home-hero')?.querySelector('.hero-grid')?.getBoundingClientRect();
  const centerX = sceneRect.left + sceneRect.width / 2;
  const centerY = sceneRect.top + sceneRect.height / 2;
  const left = canvasRect?.left ?? 0;
  const right = canvasRect?.right ?? window.innerWidth;
  const top = canvasRect?.top ?? 0;
  const bottom = canvasRect?.bottom ?? window.innerHeight;
  const farthestCorner = Math.hypot(
    Math.max(Math.abs(left - centerX), Math.abs(right - centerX)),
    Math.max(Math.abs(top - centerY), Math.abs(bottom - centerY)),
  );

  const dx = pointerX - centerX;
  const dy = pointerY - centerY;
  const reference = Math.max(1, farthestCorner, Math.hypot(dx, dy));
  return { x: dx / reference, y: dy / reference };
}

export function portraitLightPoint(figure: HTMLElement, x: number, y: number) {
  // The portrait plane stays nearly front-facing. Its projected bounds avoid
  // synchronous computed-style reads during pointer movement.
  const rect = figure.getBoundingClientRect();
  return {
    x: (x - rect.left) / Math.max(1, rect.width),
    y: (y - rect.top) / Math.max(1, rect.height),
  };
}
