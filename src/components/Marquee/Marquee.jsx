import { useEffect, useRef } from 'react';

const skills = [
  'TypeScript', '·', 'React', '·', 'Next.js', '·', 'Node.js', '·', 'Express.js', '·',
  'MongoDB', '·', 'REST APIs', '·', 'JWT Auth', '·', 'Server-Sent Events', '·',
  'Tailwind CSS', '·', 'JavaScript', '·', 'HTML', '·', 'CSS', '·',
  'Git', '·', 'Vercel', '·', 'Render', '·', 'Postman', '·', 'Gemini API', '·',
];

export default function Marquee() {
  const ref = useRef(null);

  // Pause the infinite marquee while it's off-screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const track = el.querySelector('.marquee-track');
    if (!track) return;
    const io = new IntersectionObserver(([entry]) => {
      track.style.animationPlayState = entry.isIntersecting ? 'running' : 'paused';
    });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="border-y border-paper/12 overflow-hidden py-5 bg-ink-soft" aria-hidden="true">
      <div className="marquee-track flex gap-[22px] whitespace-nowrap w-max" style={{ animation: 'marquee 32s linear infinite' }}>
        {[...skills, ...skills].map((skill, i) => (
          <span key={i} className="font-mono text-sm text-paper/34 tracking-[.03em]">{skill}</span>
        ))}
      </div>
    </div>
  );
}
