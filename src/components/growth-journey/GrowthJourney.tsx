"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const FRAME_COUNT = 96;
const FRAME_W = 1920;
const FRAME_H = 1080;
// Full-res frames for desktop; a downscaled set (~1/3 the bytes) for phones.
const frameName = (i: number) => `frame_${String(i + 1).padStart(3, "0")}.webp`;
const frameSrc = (i: number, small: boolean) =>
  `/${small ? "frames-sm" : "frames"}/${frameName(i)}`;

const RM_QUERY = "(prefers-reduced-motion: reduce)";

function useReducedMotion() {
  return useSyncExternalStore(
    (onChange) => {
      const m = window.matchMedia(RM_QUERY);
      m.addEventListener("change", onChange);
      return () => m.removeEventListener("change", onChange);
    },
    () => window.matchMedia(RM_QUERY).matches,
    () => false,
  );
}

/** Open event teased at the top of the hero (most visitors land from Instagram on a phone). */
export type HeroEvent = { href: string; title: string; emoji: string; when?: string };

function EventPill({ event }: { event: HeroEvent }) {
  return (
    <Link
      href={event.href}
      className="group mx-auto mb-5 flex w-fit max-w-full items-center gap-3 rounded-[1.75rem] bg-cream p-1.5 pr-2 text-left text-ink shadow-lg [text-shadow:none] transition-transform hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cream focus-visible:ring-offset-2 focus-visible:ring-offset-ink short:mb-0"
    >
      <span
        aria-hidden
        className="grid h-12 w-12 shrink-0 place-items-center rounded-[1.25rem] bg-coral-soft text-2xl"
      >
        {event.emoji}
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-coral">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-coral" />
          Şimdi Kidora&apos;da
        </span>
        <span className="line-clamp-2 font-display text-sm font-semibold leading-snug sm:text-base squat:line-clamp-1">
          {event.title}
        </span>
        {event.when && (
          <span className="mt-0.5 block text-xs font-semibold text-muted squat:hidden">
            {event.when}
          </span>
        )}
      </span>
      <span
        aria-hidden
        className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-coral text-cream transition-transform group-hover:translate-x-0.5"
      >
        →
      </span>
    </Link>
  );
}

function HeroCopy({ event }: { event?: HeroEvent }) {
  return (
    <div className="max-w-2xl hero-rise">
      {/* The event pill takes the chip's slot — two pills above the headline compete. */}
      {event ? (
        <EventPill event={event} />
      ) : (
        <span className="inline-flex items-center gap-2 rounded-full bg-cream/15 px-4 py-1.5 text-sm font-bold text-cream ring-1 ring-cream/25 backdrop-blur-sm">
          Erken çocukluk gelişimi · 0–3 yaş
        </span>
      )}
      <h1 className="mt-5 font-display text-4xl font-semibold leading-tight text-cream sm:text-6xl short:text-3xl squat:mt-3">
        <span className="text-sky">Her adımında</span>
        <br />
        yanınızdayız.
      </h1>
      <p className="mx-auto mt-5 max-w-md text-lg text-cream short:mt-3 short:text-base squat:hidden">
        İlk gülümsemeden ilk adımlara, çocuğunuzun gelişimini oyunla ve
        uzman desteğiyle büyütüyoruz.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3 short:mt-5 squat:mt-4">
        <Link
          href="/schedule"
          className="rounded-full bg-coral px-7 py-3.5 font-bold text-cream shadow-lg transition-transform hover:-translate-y-0.5"
        >
          Randevu al
        </Link>
        <Link
          href="/services"
          className="rounded-full border-2 border-cream/30 bg-cream/10 px-7 py-3.5 font-bold text-cream backdrop-blur-sm transition-colors hover:border-cream"
        >
          Hizmetlerimiz
        </Link>
      </div>
      <p
        className="mt-10 animate-pulse text-sm font-semibold uppercase tracking-widest text-cream/90 short:hidden"
        style={{ animationIterationCount: 3 }}
      >
        Aşağı kaydır ↓
      </p>
    </div>
  );
}

/**
 * Landing hero: scroll-scrubbed cinematic sequence. The clip (frame rising +
 * child growing newborn→toddler) is pre-extracted to a frame sequence and drawn
 * to a <canvas> by scroll progress (Apple-style) — no video seeking, so it's
 * smooth. Pinned (sticky) while scrubbing. Reduced-motion → static poster.
 */
export default function LandingHero({ event }: { event?: HeroEvent }) {
  const reduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef(-1);

  useEffect(() => {
    // The first client render still has reduced=false (server snapshot), so ask
    // the media query directly — otherwise reduced-motion users download every
    // frame of a sequence they never see.
    if (reduced || window.matchMedia(RM_QUERY).matches) return;
    const canvas = canvasRef.current;
    const section = sectionRef.current;
    if (!canvas || !section) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const images: HTMLImageElement[] = [];
    // Phones get the lighter frame set so the hero isn't a ~7MB download on data.
    const small = window.matchMedia("(max-width: 768px)").matches;

    function paint(index: number, force = false) {
      if (!force && index === currentRef.current) return;
      const img = images[index];
      if (!img || !img.complete || img.naturalWidth === 0) return;
      currentRef.current = index;
      const cw = canvas!.width;
      const ch = canvas!.height;
      ctx!.clearRect(0, 0, cw, ch);
      // Always "contain" so the whole 16:9 frame stays visible. On portrait this
      // means a centred band with the blurred poster filling the letterbox — we
      // must not "cover"/crop, because the subject drifts across the frame as the
      // sequence plays and a side-crop would slide it off-screen.
      const scale = Math.min(cw / FRAME_W, ch / FRAME_H);
      const dw = FRAME_W * scale;
      const dh = FRAME_H * scale;
      ctx!.drawImage(img, (cw - dw) / 2, (ch - dh) / 2, dw, dh);
    }

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas!.getBoundingClientRect();
      const w = Math.round(rect.width * dpr);
      const h = Math.round(rect.height * dpr);
      // Skip no-op resizes (e.g. iOS URL-bar show/hide) so we don't clear and
      // re-rasterize the canvas mid-scrub.
      if (w === canvas!.width && h === canvas!.height) return;
      canvas!.width = w;
      canvas!.height = h;
      // Resizing resets context state; frames are 1080p and large screens
      // upscale them, so re-request the best resampler each time.
      ctx!.imageSmoothingQuality = "high";
      paint(currentRef.current < 0 ? 0 : currentRef.current, true);
    }

    // Fetch only the first frames up front so ~2MB of sequence doesn't compete
    // with fonts/poster during first paint; the rest stream in after `load`.
    // paint() tolerates not-yet-loaded frames, so a fast scroll never breaks.
    const EAGER_FRAMES = 20;
    let loaded = 0;
    const loadFrame = (i: number) => {
      const img = new Image();
      img.src = frameSrc(i, small);
      img.onload = () => {
        loaded++;
        if (i === 0) paint(0, true);
        if (loaded === FRAME_COUNT) ScrollTrigger.refresh();
      };
      images[i] = img;
    };
    for (let i = 0; i < EAGER_FRAMES; i++) loadFrame(i);
    const loadRest = () => {
      for (let i = EAGER_FRAMES; i < FRAME_COUNT; i++) loadFrame(i);
    };
    if (document.readyState === "complete") loadRest();
    else window.addEventListener("load", loadRest, { once: true });

    resize();
    window.addEventListener("resize", resize);

    const st = ScrollTrigger.create({
      trigger: section,
      start: "top top",
      end: "bottom bottom",
      scrub: 0.7,
      onUpdate: (self) => {
        const idx = Math.min(
          FRAME_COUNT - 1,
          Math.round(self.progress * (FRAME_COUNT - 1)),
        );
        paint(idx);
        const content = contentRef.current;
        if (content) {
          // Copy is fully readable at the start, gone by ~35% so the growth plays clean.
          const o = Math.max(0, 1 - self.progress / 0.35);
          content.style.opacity = String(o);
          content.style.pointerEvents = o < 0.1 ? "none" : "auto";
          // Once invisible, drop the copy from the tab order + AT tree too —
          // pointer-events alone leaves the CTAs keyboard-focusable.
          content.style.visibility = o < 0.1 ? "hidden" : "visible";
          // The dark legibility grade only exists for the copy — fade it out
          // with the copy so the frame plays fully lit.
          if (overlayRef.current) overlayRef.current.style.opacity = String(o);
        }
      },
    });

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("load", loadRest);
      st.kill();
      // Cancel frame downloads still in flight.
      for (const img of images) if (img && !img.complete) img.src = "";
    };
  }, [reduced]);

  // ── Reduced-motion: static poster hero, no pin/scrub ──
  if (reduced) {
    return (
      <section id="journey" className="relative h-[100svh] min-h-[34rem] overflow-hidden bg-ink">
        <div
          aria-hidden
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url(/hero-poster.webp)" }}
        />
        <div className="pointer-events-none absolute inset-0 bg-black/35" />
        <div className="relative z-10 flex h-full flex-col items-center justify-center px-5 pt-24 text-center sm:pt-28 [text-shadow:0_2px_22px_rgba(0,0,0,0.6)]">
          <HeroCopy event={event} />
        </div>
      </section>
    );
  }

  return (
    // Section height = scroll distance the growth sequence plays over. Shorter on
    // mobile so the hero clears in fewer thumb-scrolls; full length on desktop.
    <section ref={sectionRef} id="journey" className="hero-pin relative h-[220vh] md:h-[300vh]">
      <div className="sticky top-0 h-[100svh] min-h-[34rem] overflow-hidden bg-ink squat:min-h-0">
        {/* Blurred poster fills the letterbox so the contained frame has no hard bars */}
        <div
          aria-hidden
          className="absolute inset-0 scale-105 bg-cover bg-center blur-md brightness-110 saturate-[1.1]"
          style={{ backgroundImage: "url(/hero-poster.webp)" }}
        />
        {/* The scrubbed growth sequence — brightened + crisper for a well-lit, airy look */}
        <canvas
          ref={canvasRef}
          aria-hidden
          className="absolute inset-0 h-full w-full"
          style={{ filter: "brightness(1.14) contrast(1.04) saturate(1.08)" }}
        />

        {/* Legibility grade — darker behind the centred copy, airy at the edges.
            Fades out with the copy (see onUpdate) so it never dims the sequence. */}
        <div
          ref={overlayRef}
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(90% 75% at 50% 50%, rgba(8,14,20,0.6) 0%, rgba(8,14,20,0.22) 60%, transparent 85%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/25 to-transparent" />

        {/* Hero copy — fades out as the growth sequence plays */}
        <div
          ref={contentRef}
          className="relative z-10 flex h-full flex-col items-center justify-center px-5 pt-24 text-center sm:pt-28 [text-shadow:0_2px_22px_rgba(0,0,0,0.65)]"
        >
          <HeroCopy event={event} />
        </div>
      </div>
    </section>
  );
}
