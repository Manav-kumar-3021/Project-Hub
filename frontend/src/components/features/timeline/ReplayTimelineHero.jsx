import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import replayDemoEvents from './replayDemoData';

const AUTOPLAY_MS = 2600;

/**
 * The Replay Timeline — the literal homepage hero (UI spec, Section 1.4).
 * A real, scrubbable, keyboard-accessible timeline pre-loaded with a
 * realistic demo project. Not a screenshot, not a video.
 */
export default function ReplayTimelineHero() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const prefersReducedMotion = useReducedMotion();
  const intervalRef = useRef(null);

  const event = replayDemoEvents[activeIndex];
  const percent = (activeIndex / (replayDemoEvents.length - 1)) * 100;

  useEffect(() => {
    if (!isPlaying || prefersReducedMotion) return undefined;
    intervalRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % replayDemoEvents.length);
    }, AUTOPLAY_MS);
    return () => clearInterval(intervalRef.current);
  }, [isPlaying, prefersReducedMotion]);

  const handleScrub = (e) => {
    setIsPlaying(false);
    setActiveIndex(Number(e.target.value));
  };

  const transition = prefersReducedMotion
    ? { duration: 0 }
    : { duration: 0.18, ease: 'easeOut' };

  return (
    <div
      role="group"
      aria-label="Interactive project replay — drag to scrub through the build history"
      style={{
        background: 'var(--color-ink-800)',
        border: '1px solid var(--color-border-default)',
        borderRadius: 'var(--radius-xl)',
        padding: 'clamp(1.25rem, 3vw, 2rem)',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--color-cyan)',
            boxShadow: '0 0 0 3px color-mix(in srgb, var(--color-cyan) 20%, transparent)',
          }} />
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--color-text-mid)' }}>
            northwind-sync / replay
          </span>
        </div>

        <button
          type="button"
          onClick={() => setIsPlaying((p) => !p)}
          aria-label={isPlaying ? 'Pause replay' : 'Play replay'}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            padding: '0.35rem 0.75rem',
            borderRadius: 'var(--radius-full)',
            border: '1px solid var(--color-border-default)',
            background: 'var(--color-ink-900)',
            color: 'var(--color-text-mid)',
            fontSize: '0.78rem',
            fontFamily: 'var(--font-mono)',
            cursor: 'pointer',
          }}
        >
          {isPlaying ? '⏸' : '▶'} {isPlaying ? 'Playing' : 'Paused'}
        </button>
      </div>

      {/* Event detail panel */}
      <div style={{ minHeight: '160px' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeIndex}
            initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -8 }}
            transition={transition}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.6rem', flexWrap: 'wrap' }}>
              <span style={{
                fontFamily: 'var(--font-mono)',
                fontSize: '0.78rem',
                color: 'var(--color-text-mid)',
                background: 'var(--color-ink-900)',
                border: '1px solid var(--color-border-default)',
                borderRadius: 'var(--radius-sm)',
                padding: '0.1rem 0.45rem',
              }}>
                {event.hash}
              </span>
              <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', color: 'var(--color-text-low)' }}>
                {event.date} · {event.author}
              </span>
              {event.milestone && (
                <span style={{
                  fontSize: '0.72rem',
                  fontWeight: 600,
                  color: 'var(--color-warning)',
                  background: 'color-mix(in srgb, var(--color-warning) 14%, transparent)',
                  border: '1px solid color-mix(in srgb, var(--color-warning) 40%, transparent)',
                  borderRadius: 'var(--radius-full)',
                  padding: '0.1rem 0.6rem',
                }}>
                  Milestone
                </span>
              )}
            </div>

            <h3 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--color-text-hi)', marginBottom: '0.4rem' }}>
              {event.title}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-mid)', lineHeight: 1.55, marginBottom: '0.9rem', maxWidth: '46ch' }}>
              {event.detail}
            </p>

            <div style={{ display: 'flex', gap: '1.1rem', fontFamily: 'var(--font-mono)', fontSize: '0.78rem' }}>
              <span style={{ color: 'var(--color-text-low)' }}>{event.filesChanged} files</span>
              <span style={{ color: 'var(--color-cyan)' }}>+{event.additions}</span>
              <span style={{ color: 'var(--color-error)' }}>−{event.deletions}</span>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* The spine + scrubber */}
      <div style={{ position: 'relative', paddingTop: '0.5rem' }}>
        {/* Track line */}
        <div style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '50%',
          height: '2px',
          background: 'var(--color-border-default)',
          transform: 'translateY(-50%)',
        }} />
        {/* Progress line */}
        <div style={{
          position: 'absolute',
          left: 0,
          top: '50%',
          height: '2px',
          width: `${percent}%`,
          background: 'var(--color-cyan)',
          transform: 'translateY(-50%)',
          transition: prefersReducedMotion ? 'none' : 'width 0.15s linear',
        }} />
        {/* Event nodes */}
        {replayDemoEvents.map((e, i) => (
          <span
            key={e.hash}
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '50%',
              left: `${(i / (replayDemoEvents.length - 1)) * 100}%`,
              width: e.milestone ? '9px' : '6px',
              height: e.milestone ? '9px' : '6px',
              borderRadius: '50%',
              background: i <= activeIndex
                ? (e.milestone ? 'var(--color-warning)' : 'var(--color-cyan)')
                : 'var(--color-ink-600)',
              transform: 'translate(-50%, -50%)',
              pointerEvents: 'none',
            }}
          />
        ))}

        <input
          type="range"
          min={0}
          max={replayDemoEvents.length - 1}
          step={1}
          value={activeIndex}
          onChange={handleScrub}
          aria-label="Scrub through project history"
          aria-valuetext={`${event.date}: ${event.title}`}
          style={{
            position: 'relative',
            width: '100%',
            height: '28px',
            margin: 0,
            background: 'transparent',
            accentColor: 'var(--color-cyan)',
            cursor: 'pointer',
          }}
        />

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-text-low)' }}>
            {replayDemoEvents[0].date}
          </span>
          <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.7rem', color: 'var(--color-text-low)' }}>
            {replayDemoEvents[replayDemoEvents.length - 1].date}
          </span>
        </div>
      </div>
    </div>
  );
}
