import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import RippleCanvas from '../RippleCanvas/RippleCanvas';

const TITLES = [
  { lines: ['Nishant', 'Sahu'], className: "font-['Playfair_Display'] italic tracking-tight text-[1.2em]" },
  { lines: ['Full Stack', 'Developer'], className: "font-['Oswald'] uppercase tracking-normal text-[.82em]" },
  { lines: ['React', 'Developer'], className: "font-['VT323'] tracking-widest lowercase text-[1.45em] leading-[0.75]" },
  { lines: ['Backend', 'Developer'], className: "font-['Monoton'] uppercase tracking-normal text-[0.72em] leading-[1.1]" },
];

export default function Hero({ gsapReady }) {
  const timeRef = useRef(null);
  const titleContainerRef = useRef(null);
  const animRef = useRef(null);

  useEffect(() => {
    const tick = () => {
      if (timeRef.current) {
        timeRef.current.textContent = new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
        });
      }
    };
    tick();
    const id = setInterval(tick, 15000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    if (!gsapReady || !titleContainerRef.current) return;

    const blocks = titleContainerRef.current.children;
    Array.from(blocks).forEach((block) => {
      gsap.set(block.children, { opacity: 0, y: 50 });
    });
    gsap.set(blocks[0].children, { opacity: 1, y: 0 });

    let currentIndex = 0;
    let paused = false;
    const playNext = () => {
      if (!titleContainerRef.current || paused) return;
      const currentLines = blocks[currentIndex].children;
      currentIndex = (currentIndex + 1) % blocks.length;
      const nextLines = blocks[currentIndex].children;

      // Outgoing: transform + opacity only. Filter blur on ~200px type
      // forced a full re-raster of the text on every frame.
      gsap.to(currentLines, {
        opacity: 0,
        y: -50,
        duration: 1.1,
        ease: 'power3.inOut',
        stagger: 0.08,
      });
      // Incoming keeps a small blur for the reveal, but only 6px and only
      // on the entering block.
      gsap.fromTo(
        nextLines,
        { opacity: 0, y: 50, filter: 'blur(6px)' },
        {
          opacity: 1,
          y: 0,
          filter: 'blur(0px)',
          duration: 1.1,
          ease: 'power3.inOut',
          stagger: 0.08,
          delay: 0.5,
          onComplete: () => gsap.set(nextLines, { filter: 'none' }),
        },
      );
      animRef.current = gsap.delayedCall(4, playNext);
    };

    animRef.current = gsap.delayedCall(2.5, playNext);

    // Don't animate (or keep large blurred layers alive) once the hero
    // has scrolled away.
    let io;
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver(([entry]) => {
        paused = !entry.isIntersecting;
        if (paused) {
          animRef.current?.pause();
        } else if (animRef.current) {
          animRef.current.restart(true);
        }
      });
      io.observe(titleContainerRef.current.closest('#hero') || titleContainerRef.current);
    }

    return () => {
      if (animRef.current) animRef.current.kill();
      if (io) io.disconnect();
      Array.from(blocks).forEach((block) => gsap.killTweensOf(block.children));
    };
  }, [gsapReady]);

  return (
    <section id="hero" className="relative h-svh min-h-[640px] p-0 flex flex-col justify-between overflow-hidden">
      <RippleCanvas />

      <div
        className="absolute inset-0 z-[1] pointer-events-none"
        style={{
          background: `
            radial-gradient(120% 90% at 50% 100%, rgba(10,13,16,0) 0%, rgba(10,13,16,.9) 78%),
            linear-gradient(180deg, rgba(10,13,16,.55) 0%, rgba(10,13,16,0) 30%, rgba(10,13,16,0) 60%, rgba(10,13,16,.75) 100%)
          `,
        }}
      />

      <div className="hero-rows relative z-[2] flex items-end justify-between px-[var(--edge)] pt-[140px] sm:pt-[110px] font-mono text-[11px] sm:text-[12.5px] text-paper/62 gap-2">
        <div className="idx-head flex items-center gap-4 sm:gap-5">
          <span className="idx-num font-mono text-[13px] text-teal tracking-[.06em] shrink-0">00</span>
          <span className="idx-rule w-[40px] sm:w-[60px] h-px bg-paper/12 shrink-0" />
          <span className="idx-label font-mono text-[12.5px] tracking-[.14em] uppercase text-paper/62 shrink-0">Hero</span>
        </div>
        <p className="shrink-0 text-right whitespace-nowrap">
          Open to internships<br className="sm:hidden" /> <span className="hidden sm:inline">·</span> IN <span ref={timeRef} id="localTime">--:--</span>
        </p>
      </div>

      <div className="hero-title relative z-[2] w-full flex-1 flex items-center justify-center">
        <h1 className="relative text-center px-[var(--edge)] font-display font-[520] leading-[.92] tracking-[-0.02em] w-full text-[clamp(46px,14.5vw,210px)] md:text-[clamp(64px,15vw,210px)]">
          <span className="sr-only">Nishant Sahu — Full Stack Developer</span>
          <span aria-hidden="true" className="invisible pointer-events-none flex flex-col items-center w-full font-['Oswald'] uppercase text-[.82em]">
            <span className="hero__title-line block">Full Stack</span>
            <span className="hero__title-line block">Developer</span>
          </span>
          <span aria-hidden="true" ref={titleContainerRef} className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {TITLES.map((title, i) => (
              <span key={i} className={`absolute flex flex-col items-center w-full ${title.className}`}>
                <span className="hero__title-line block text-paper">{title.lines[0]}</span>
                <span className="hero__title-line hero-outline block">{title.lines[1]}</span>
              </span>
            ))}
          </span>
        </h1>
      </div>

      <div className="hero-rows relative z-[2] flex items-end justify-between px-[var(--edge)] pb-[80px] sm:pb-[46px] font-mono text-[11px] sm:text-[12.5px] text-paper/62 gap-4">
        <p className="max-w-[280px] sm:max-w-[390px] font-body text-[13px] sm:text-[14.5px] text-paper/62 leading-[1.55]">
          Building production-style apps with React, Next.js, TypeScript and Node.js — from polished interfaces to secured, tested APIs.
        </p>
        <div className="flex flex-col items-center gap-[10px] uppercase tracking-[.14em] text-paper/62 shrink-0" data-hover>
          <span>Scroll</span>
          <div className="w-px h-[40px] sm:h-[54px] bg-paper/12 overflow-hidden">
            <i className="block w-full h-[22px] bg-teal not-italic" style={{ animation: 'scrollLine 1.8s ease-in-out infinite' }} />
          </div>
        </div>
      </div>
    </section>
  );
}
