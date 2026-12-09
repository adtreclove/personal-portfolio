import React, { useEffect, useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Interactive "network sphere": small cards and keyword nodes are spread
// evenly over a sphere (Fibonacci lattice, so any number of cards fits
// without overlapping), linked to their nearest neighbours by thin lines on
// which tiny light pulses travel. Visitors spin it around its vertical axis
// by dragging; clicking a card rotates it to the front and zooms in on it.
//
// Cards come straight from translations (about.skills.* and
// about.quickFacts.*), so adding an entry there adds a card here.

// Language-neutral tech keywords: small decorative nodes in the network.
const KEYWORDS = [
  "Unreal Engine", "Unity", "C++", "C#", "Blueprints", "DOTS",
  "Gameplay Systems", "Real-time Graphics", "Dart", "Flutter", "Riverpod",
  "Kotlin", "Swift", "REST API", "Supabase", "Python", "PHP", "Firebase",
  "GitLab", "React", "TypeScript", "Electron", "Android", "iOS",
];

const LAYOUTS = {
  desktop: { radius: 250, width: 820, height: 640, focal: 900, cardWidth: 136 },
  mobile: { radius: 150, width: 420, height: 440, focal: 620, cardWidth: 100 },
};

const RAD = Math.PI / 180;
const TILT = 12 * RAD; // look at the sphere slightly from above
const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const NEIGHBOURS = 3; // lines per node to its nearest nodes
const ZOOM = 1.9; // camera zoom when a card is opened
const AUTO_SPEED = 0.0022; // rad per frame (~60fps) while idle
const DRAG_SENSITIVITY = 0.006; // rad per pixel dragged
const FRICTION = 0.94;
const MAX_PULSES = 16;
const PINK = "255,45,149";

const shortestAngle = (a) => {
  const t = (a + Math.PI) % (2 * Math.PI);
  return (t < 0 ? t + 2 * Math.PI : t) - Math.PI;
};

function buildCards(about) {
  const skills = Object.entries(about.skills).map(([id, s]) => ({
    id: `skill-${id}`,
    kind: "skill",
    title: s.title,
    text: s.text,
  }));
  const facts = Object.entries(about.quickFacts)
    .filter(([key]) => key !== "title")
    .map(([id, text]) => ({
      id: `fact-${id}`,
      kind: "fact",
      title: about.quickFacts.title,
      text,
    }));
  // Interleave skills and facts so similar cards don't cluster.
  const cards = [];
  for (let i = 0; i < Math.max(skills.length, facts.length); i++) {
    if (skills[i]) cards.push(skills[i]);
    if (facts[i]) cards.push(facts[i]);
  }
  return cards;
}

function buildGraph(cards, keywords) {
  const total = cards.length + keywords.length;
  // Cards take evenly spaced lattice slots, keywords fill the rest.
  const cardSlots = new Set(
    cards.map((_, j) => Math.floor(((j + 0.5) * total) / cards.length))
  );
  const nodes = [];
  let ci = 0;
  let ki = 0;
  for (let i = 0; i < total; i++) {
    const y = 1 - (2 * (i + 0.5)) / total;
    const r = Math.sqrt(1 - y * y);
    const phi = i * GOLDEN_ANGLE;
    const pos = { x: Math.cos(phi) * r, y, z: Math.sin(phi) * r };
    if (cardSlots.has(i)) {
      nodes.push({ type: "card", card: cards[ci], cardIndex: ci++, ...pos });
    } else {
      nodes.push({ type: "keyword", label: keywords[ki++], ...pos });
    }
  }

  const edgeKeys = new Set();
  const edges = [];
  nodes.forEach((a, i) => {
    nodes
      .map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 + (a.z - b.z) ** 2 }))
      .filter(({ j }) => j !== i)
      .sort((p, q) => p.d - q.d)
      .slice(0, NEIGHBOURS)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!edgeKeys.has(key)) {
          edgeKeys.add(key);
          edges.push([i, j]);
        }
      });
  });

  const nodeOfCard = nodes
    .map((n, i) => (n.type === "card" ? i : -1))
    .filter((i) => i >= 0);
  return { nodes, edges, nodeOfCard };
}

export default function AboutSphere({ about, compact = false }) {
  const layout = compact ? LAYOUTS.mobile : LAYOUTS.desktop;
  const { radius: R, width: W, height: H, focal } = layout;

  const cards = useMemo(() => buildCards(about), [about]);
  const { nodes, edges, nodeOfCard } = useMemo(
    () => buildGraph(cards, KEYWORDS),
    [cards]
  );

  const wrapperRef = useRef(null);
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const nodeRefs = useRef([]);

  // Animation state lives in refs so the loop never re-renders React.
  const rotation = useRef(0);
  const velocity = useRef(0);
  const targetRotation = useRef(null);
  const zoomProgress = useRef(0);
  const focusedNode = useRef(null);
  const hoveredNode = useRef(null);
  const hovering = useRef(false);
  const drag = useRef(null);
  const suppressClick = useRef(false);
  const pulses = useRef([]);

  const [focusedCard, setFocusedCard] = useState(null); // card index or null
  const [scale, setScale] = useState(1);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  // Scale the fixed-size stage down to fit narrow containers.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      setScale(Math.min(1, entry.contentRect.width / W));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, [W]);

  // Only animate while on screen.
  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Language switch rebuilds the cards: drop pulses on stale edges.
  useEffect(() => {
    pulses.current = [];
  }, [edges]);

  // High-DPI canvas.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = window.devicePixelRatio || 1;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    canvas.getContext("2d").setTransform(dpr, 0, 0, dpr, 0, 0);
  }, [W, H]);

  // Rotate (around the vertical axis), tilt and project a unit-sphere point.
  const project = (n, rot) => {
    const cr = Math.cos(rot);
    const sr = Math.sin(rot);
    const x = n.x * cr + n.z * sr;
    const z = -n.x * sr + n.z * cr;
    const ct = Math.cos(TILT);
    const st = Math.sin(TILT);
    const y2 = n.y * ct - z * st;
    const z2 = z * ct + n.y * st; // +1 = facing the viewer, -1 = behind
    const s = focal / (focal - z2 * R);
    return { x: x * R * s, y: -y2 * R * s, s, depth: z2 };
  };

  const render = (dt, animatePulses) => {
    const rot = rotation.current;
    const zp = zoomProgress.current;
    const zoom = 1 + (ZOOM - 1) * zp;
    const proj = nodes.map((n) => project(n, rot));

    // Camera pans towards the focused node while zooming.
    const f = focusedNode.current !== null ? proj[focusedNode.current] : { x: 0, y: 0 };
    const toScreen = (p) => ({
      x: W / 2 + (p.x - f.x * zp) * zoom,
      y: H / 2 + (p.y - f.y * zp) * zoom,
    });
    const screen = proj.map(toScreen);
    const highlight = hoveredNode.current ?? focusedNode.current;

    // Nodes.
    nodes.forEach((n, i) => {
      const el = nodeRefs.current[i];
      if (!el) return;
      const p = proj[i];
      const { x, y } = screen[i];
      const facing = (p.depth + 1) / 2; // 0 back .. 1 front
      let opacity = 0.12 + 0.88 * facing ** 1.5;
      if (focusedNode.current !== null && i !== focusedNode.current) {
        opacity *= 1 - 0.88 * zp;
      }
      const size = p.s * zoom * (n.type === "card" ? 0.9 : 0.85);
      el.style.transform =
        n.type === "card"
          ? `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${size})`
          : `translate(${x}px, ${y}px) translate(-50%, -4px) scale(${size})`;
      el.style.opacity = opacity.toFixed(3);
      el.style.zIndex = String(Math.round(facing * 1000));
      if (n.type === "card") {
        el.style.pointerEvents = p.depth > -0.2 && zp < 0.05 ? "auto" : "none";
      }
    });

    // Lines + light pulses.
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, W, H);
    ctx.lineWidth = 0.8;
    const edgeAlpha = (a, b) => {
      const facing = (proj[a].depth + proj[b].depth + 2) / 4;
      const lit = highlight !== null && (a === highlight || b === highlight);
      if (lit) return 0.75;
      return (0.04 + 0.3 * facing ** 2) * (1 - 0.6 * zp);
    };
    edges.forEach(([a, b]) => {
      ctx.strokeStyle = `rgba(${PINK},${edgeAlpha(a, b).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(screen[a].x, screen[a].y);
      ctx.lineTo(screen[b].x, screen[b].y);
      ctx.stroke();
    });

    if (!animatePulses) return;
    // Spawn new pulses at random moments on random lines.
    if (pulses.current.length < MAX_PULSES && Math.random() < 0.18 * dt) {
      pulses.current.push({
        edge: Math.floor(Math.random() * edges.length),
        t: 0,
        speed: 0.006 + Math.random() * 0.014,
        reverse: Math.random() < 0.5,
      });
    }
    ctx.globalCompositeOperation = "lighter";
    pulses.current = pulses.current.filter((pulse) => {
      pulse.t += pulse.speed * dt;
      if (pulse.t >= 1) return false;
      const [ia, ib] = pulse.edge < edges.length ? edges[pulse.edge] : [0, 0];
      const [a, b] = pulse.reverse ? [ib, ia] : [ia, ib];
      const t = pulse.t;
      const x = screen[a].x + (screen[b].x - screen[a].x) * t;
      const y = screen[a].y + (screen[b].y - screen[a].y) * t;
      const depth = proj[a].depth + (proj[b].depth - proj[a].depth) * t;
      const fade = Math.sin(t * Math.PI); // fade in and out along the line
      const alpha = fade * (0.15 + 0.85 * ((depth + 1) / 2) ** 2);
      const r = 5 * zoom * (0.7 + 0.3 * (depth + 1));
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,255,255,${alpha})`);
      g.addColorStop(0.3, `rgba(${PINK},${alpha * 0.8})`);
      g.addColorStop(1, `rgba(${PINK},0)`);
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
      return true;
    });
    ctx.globalCompositeOperation = "source-over";
  };

  // Animation loop.
  useEffect(() => {
    render(0, false);
    if (!visible) return;
    let raf;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(now - last, 50) / (1000 / 60);
      last = now;
      if (!drag.current?.moved) {
        if (targetRotation.current !== null) {
          const diff = shortestAngle(targetRotation.current - rotation.current);
          rotation.current += diff * Math.min(1, 0.1 * dt);
          if (Math.abs(diff) < 0.001) targetRotation.current = null;
        } else if (Math.abs(velocity.current) > 0.0003) {
          rotation.current += velocity.current * dt;
          velocity.current *= Math.pow(FRICTION, dt);
        } else if (!reducedMotion && !hovering.current && focusedNode.current === null) {
          velocity.current = 0;
          rotation.current += AUTO_SPEED * dt;
        }
      }
      const zoomTarget = focusedNode.current !== null ? 1 : 0;
      zoomProgress.current += (zoomTarget - zoomProgress.current) * Math.min(1, 0.08 * dt);
      render(dt, !reducedMotion);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [visible, reducedMotion, nodes, edges, scale]);

  const openCard = (cardIndex) => {
    const nodeIndex = nodeOfCard[cardIndex];
    const n = nodes[nodeIndex];
    focusedNode.current = nodeIndex;
    velocity.current = 0;
    targetRotation.current = -Math.atan2(n.x, n.z); // bring it to the front
    if (reducedMotion) {
      rotation.current = targetRotation.current;
      targetRotation.current = null;
      zoomProgress.current = 1;
      render(0, false);
    }
    setFocusedCard(cardIndex);
  };

  const closeCard = () => {
    const nodeIndex = focusedNode.current;
    focusedNode.current = null;
    hoveredNode.current = null;
    if (reducedMotion) {
      zoomProgress.current = 0;
      render(0, false);
    }
    setFocusedCard(null);
    if (nodeIndex !== null) nodeRefs.current[nodeIndex]?.focus({ preventScroll: true });
  };

  const stepCard = (step) =>
    openCard(((focusedCard ?? 0) + step + cards.length) % cards.length);

  const onPointerDown = (e) => {
    if (focusedNode.current !== null) return;
    if (e.button !== undefined && e.button !== 0) return;
    drag.current = {
      startX: e.clientX,
      lastX: e.clientX,
      lastTime: performance.now(),
      moved: false,
      pointerId: e.pointerId,
    };
    targetRotation.current = null;
    velocity.current = 0;
  };

  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d) return;
    if (!d.moved && Math.abs(e.clientX - d.startX) > 6) {
      d.moved = true;
      stageRef.current?.setPointerCapture(d.pointerId);
    }
    if (!d.moved) return;
    const delta = ((e.clientX - d.lastX) * DRAG_SENSITIVITY) / scale;
    rotation.current += delta;
    velocity.current = delta;
    d.lastX = e.clientX;
    d.lastTime = performance.now();
  };

  const onPointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (!d?.moved) return;
    if (performance.now() - d.lastTime > 80) velocity.current = 0;
    // A drag that ends over a card must not open it.
    suppressClick.current = true;
    setTimeout(() => (suppressClick.current = false), 0);
  };

  const onKeyDown = (e) => {
    if (focusedCard !== null) {
      if (e.key === "Escape") closeCard();
      else if (e.key === "ArrowRight") stepCard(1);
      else if (e.key === "ArrowLeft") stepCard(-1);
      else return;
      e.preventDefault();
    } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
      e.preventDefault();
      velocity.current = 0;
      targetRotation.current =
        (targetRotation.current ?? rotation.current) +
        (e.key === "ArrowRight" ? -1 : 1) * 30 * RAD;
    }
  };

  const active = focusedCard !== null ? cards[focusedCard] : null;

  return (
    <div ref={wrapperRef} className="relative w-full" onKeyDown={onKeyDown}>
      <div className="relative overflow-hidden" style={{ height: H * scale }}>
        {/* Soft glow behind the sphere */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full"
          style={{
            width: R * 2.6 * scale,
            height: R * 2.6 * scale,
            background: `radial-gradient(circle, rgba(${PINK},0.13) 0%, rgba(${PINK},0.04) 45%, transparent 70%)`,
          }}
        />

        <div
          ref={stageRef}
          role="group"
          tabIndex={0}
          aria-label={about.sphere.ariaLabel}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerEnter={() => (hovering.current = true)}
          onPointerLeave={() => (hovering.current = false)}
          className="absolute left-1/2 top-0 cursor-grab active:cursor-grabbing select-none outline-none rounded-3xl focus-visible:ring-2 focus-visible:ring-pink-400/60"
          style={{
            width: W,
            height: H,
            transform: `translateX(-50%) scale(${scale})`,
            transformOrigin: "top center",
            touchAction: "pan-y",
            // Fade the zoomed-in network out softly instead of a hard clip.
            maskImage: "radial-gradient(ellipse 50% 50% at center, #000 82%, transparent 100%)",
            WebkitMaskImage: "radial-gradient(ellipse 50% 50% at center, #000 82%, transparent 100%)",
          }}
        >
          <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="absolute inset-0 pointer-events-none"
            style={{ width: W, height: H }}
          />

          {nodes.map((n, i) =>
            n.type === "card" ? (
              <button
                key={n.card.id}
                ref={(el) => (nodeRefs.current[i] = el)}
                type="button"
                tabIndex={focusedCard === null ? 0 : -1}
                onClick={() => !suppressClick.current && openCard(n.cardIndex)}
                onPointerEnter={() => (hoveredNode.current = i)}
                onPointerLeave={() => (hoveredNode.current = null)}
                onFocus={() => (hoveredNode.current = i)}
                onBlur={() => (hoveredNode.current = null)}
                className={`group absolute left-0 top-0 cursor-pointer rounded-xl border bg-[#0f0f10]/95 text-center leading-tight transition-colors duration-200 hover:border-pink-400/80 hover:bg-[#1a0d14] focus-visible:outline-none focus-visible:border-pink-400 ${
                  compact ? "px-2 py-1.5 text-[10px]" : "px-3 py-2 text-xs"
                }`}
                style={{
                  width: layout.cardWidth,
                  borderColor: `rgba(${PINK},0.35)`,
                  boxShadow: `0 0 18px rgba(${PINK},0.12)`,
                  willChange: "transform, opacity",
                }}
              >
                <span className={n.card.kind === "fact" ? "text-gray-100" : "font-semibold text-pink-400"}>
                  {n.card.kind === "fact" ? n.card.text : n.card.title}
                </span>
              </button>
            ) : (
              <div
                key={`kw-${n.label}`}
                ref={(el) => (nodeRefs.current[i] = el)}
                aria-hidden="true"
                className={`absolute left-0 top-0 pointer-events-none flex flex-col items-center gap-1 whitespace-nowrap text-pink-200/80 ${
                  compact ? "text-[9px]" : "text-[11px]"
                }`}
                style={{ willChange: "transform, opacity" }}
              >
                <span
                  className="h-2 w-2 rounded-full bg-pink-400"
                  style={{ boxShadow: `0 0 8px rgba(${PINK},0.9)` }}
                />
                {n.label}
              </div>
            )
          )}
        </div>

        {/* Zoomed-in card */}
        <AnimatePresence>
          {active && (
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={closeCard}
              className="absolute inset-0 z-[2000] flex items-center justify-center p-4"
            >
              <motion.div
                key={active.id}
                role="dialog"
                aria-label={active.kind === "fact" ? active.text : active.title}
                initial={{ opacity: 0, scale: 0.25 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.25 }}
                transition={{ type: "spring", stiffness: 260, damping: 24, delay: 0.1 }}
                onClick={(e) => e.stopPropagation()}
                className="relative w-full max-w-md rounded-2xl border bg-[#0f0f10]/95 p-6 backdrop-blur"
                style={{
                  borderColor: `rgba(${PINK},0.55)`,
                  boxShadow: `0 0 48px rgba(${PINK},0.3)`,
                }}
              >
                <button
                  type="button"
                  autoFocus
                  onClick={closeCard}
                  aria-label={about.sphere.close}
                  className="absolute right-3 top-3 h-8 w-8 rounded-full text-gray-400 hover:text-pink-400 hover:bg-white/5"
                >
                  ✕
                </button>
                {active.kind === "fact" ? (
                  <>
                    <div className="text-[11px] uppercase tracking-widest text-pink-400/80">
                      {active.title}
                    </div>
                    <p className="mt-2 pr-6 text-lg text-gray-100">{active.text}</p>
                  </>
                ) : (
                  <>
                    <h4 className="pr-6 text-lg font-semibold text-pink-400">{active.title}</h4>
                    <p className="mt-2 text-sm leading-relaxed text-gray-300">{active.text}</p>
                  </>
                )}
                <div className="mt-5 flex justify-between text-xs">
                  <button
                    type="button"
                    onClick={() => stepCard(-1)}
                    className="rounded-full px-3 py-1 text-gray-400 hover:text-pink-400"
                  >
                    ← {about.sphere.prev}
                  </button>
                  <button
                    type="button"
                    onClick={() => stepCard(1)}
                    className="rounded-full px-3 py-1 text-gray-400 hover:text-pink-400"
                  >
                    {about.sphere.next} →
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <p className="mt-4 text-center text-xs text-gray-500">{about.sphere.hint}</p>
    </div>
  );
}
