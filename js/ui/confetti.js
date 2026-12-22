const COLORS = ['#38bdf8', '#fb7185', '#a78bfa', '#facc15', '#34d399', '#fb923c'];
const PARTICLE_COUNT = 140;

/**
 * Lightweight canvas confetti burst — no dependencies, no images.
 * Respects the user's "reduce motion" preference.
 */
export function createConfetti(canvas) {
  const context = canvas.getContext('2d');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let particles = [];
  let frameId = null;

  window.addEventListener('resize', resizeCanvas);

  function resizeCanvas() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = window.innerWidth * pixelRatio;
    canvas.height = window.innerHeight * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function launch() {
    if (reducedMotion.matches || !context) return;

    resizeCanvas();
    const originX = window.innerWidth / 2;
    const originY = window.innerHeight * 0.38;

    particles = Array.from({ length: PARTICLE_COUNT }, () => createParticle(originX, originY));

    if (frameId === null) frameId = window.requestAnimationFrame(tick);
  }

  function tick() {
    const { innerWidth: width, innerHeight: height } = window;
    context.clearRect(0, 0, width, height);

    particles = particles.filter((particle) => particle.age < particle.ttl && particle.y < height + 40);

    for (const particle of particles) {
      particle.age += 1;
      particle.vy += 0.22;
      particle.vx *= 0.99;
      particle.vy *= 0.995;
      particle.wobble += particle.wobbleSpeed;
      particle.x += particle.vx + Math.cos(particle.wobble) * 0.6;
      particle.y += particle.vy;
      particle.rotation += particle.rotationSpeed;

      const fade = Math.min(1, (particle.ttl - particle.age) / 25);

      context.save();
      context.globalAlpha = fade;
      context.translate(particle.x, particle.y);
      context.rotate(particle.rotation);
      context.fillStyle = particle.color;

      if (particle.shape === 'rect') {
        context.fillRect(-particle.size / 2, -particle.size / 4, particle.size, particle.size / 2);
      } else {
        context.beginPath();
        context.arc(0, 0, particle.size / 3, 0, Math.PI * 2);
        context.fill();
      }

      context.restore();
    }

    if (particles.length > 0) {
      frameId = window.requestAnimationFrame(tick);
    } else {
      frameId = null;
      context.clearRect(0, 0, width, height);
    }
  }

  return { launch };
}

function createParticle(originX, originY) {
  const angle = Math.random() * Math.PI * 2;
  const speed = 4 + Math.random() * 10;

  return {
    x: originX,
    y: originY,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed - 4,
    size: 6 + Math.random() * 6,
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
    shape: Math.random() > 0.35 ? 'rect' : 'circle',
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.3,
    wobble: Math.random() * Math.PI * 2,
    wobbleSpeed: 0.05 + Math.random() * 0.1,
    ttl: 100 + Math.random() * 50,
    age: 0,
  };
}
