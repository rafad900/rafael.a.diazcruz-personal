import React from 'react';

const CHARACTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+-';
const FONT_SIZE = 16;

export function drawMatrixFrame(context, width, height, drops, spacing) {
  context.fillStyle = 'rgba(0, 8, 4, 0.13)';
  context.fillRect(0, 0, width, height);
  context.font = `${FONT_SIZE}px monospace`;
  drops.forEach((drop, index) => {
    const character = CHARACTERS[Math.floor(Math.random() * CHARACTERS.length)];
    context.fillStyle = '#77ff9d';
    context.fillText(character, index * spacing, drop.y);
    drop.y += FONT_SIZE;
    if (drop.y > height + FONT_SIZE) drop.y = -Math.random() * height * 0.5;
  });
}

export default function MatrixRain({ playing = true, speed = 20, density = 1, resetKey = 0 }) {
  const canvasRef = React.useRef(null);
  const optionsRef = React.useRef({ playing, speed });
  optionsRef.current = { playing, speed };

  React.useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    if (!context) return undefined;
    const container = canvas.parentElement;
    const spacing = FONT_SIZE / density;
    let width = 0;
    let height = 0;
    let drops = [];
    let animation;
    let lastFrame = 0;

    const resize = () => {
      width = container.clientWidth;
      height = container.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.fillStyle = '#000804';
      context.fillRect(0, 0, width, height);
      drops = Array.from({ length: Math.ceil(width / spacing) }, () => ({ y: Math.random() * height }));
      drawMatrixFrame(context, width, height, drops, spacing);
    };

    const observer = new ResizeObserver(resize);
    observer.observe(container);
    resize();
    const animate = (time) => {
      if (optionsRef.current.playing && time - lastFrame >= 1000 / optionsRef.current.speed) {
        drawMatrixFrame(context, width, height, drops, spacing);
        lastFrame = time;
      }
      animation = requestAnimationFrame(animate);
    };
    animation = requestAnimationFrame(animate);
    return () => {
      cancelAnimationFrame(animation);
      observer.disconnect();
    };
  }, [density, resetKey]);

  return <canvas ref={canvasRef} aria-hidden="true" style={{ display: 'block', width: '100%', height: '100%' }} />;
}