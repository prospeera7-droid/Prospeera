import { memo, useMemo } from 'react';
import { motion } from 'framer-motion';

const FloatingPaths = memo(function FloatingPaths({ position }: { position: number }) {
  const paths = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        id: i,
        d: `M-${380 - i * 7.5 * position} -${189 + i * 9}C-${
          380 - i * 7.5 * position
        } -${189 + i * 9} -${312 - i * 7.5 * position} ${216 - i * 9} ${
          152 - i * 7.5 * position
        } ${343 - i * 9}C${616 - i * 7.5 * position} ${470 - i * 9} ${
          684 - i * 7.5 * position
        } ${875 - i * 9} ${684 - i * 7.5 * position} ${875 - i * 9}`,
        width: 0.6 + i * 0.04,
        opacity: 0.08 + i * 0.025,
        duration: 24 + (i % 7) * 3,
      })),
    [position]
  );

  return (
    <div className="absolute inset-0 pointer-events-none">
      <svg
        className="w-full h-full"
        viewBox="0 0 696 316"
        fill="none"
        preserveAspectRatio="xMidYMid slice"
      >
        <title>Background Paths</title>
        {paths.map((path) => (
          <motion.path
            key={path.id}
            d={path.d}
            stroke="currentColor"
            strokeWidth={path.width}
            strokeOpacity={path.opacity}
            initial={{ pathLength: 0.35, pathOffset: 0 }}
            animate={{
              pathLength: 1,
              pathOffset: [0, 1],
            }}
            transition={{
              duration: path.duration,
              repeat: Infinity,
              ease: 'linear',
            }}
          />
        ))}
      </svg>
    </div>
  );
});

export const BackgroundPaths = memo(function BackgroundPaths() {
  return (
    <div
      className="fixed inset-0 z-0 text-[#145D99]/30 pointer-events-none overflow-hidden"
      style={{ transform: 'translate3d(0, 0, 0)', contain: 'strict' }}
      aria-hidden="true"
    >
      <FloatingPaths position={1} />
      <FloatingPaths position={-1} />
    </div>
  );
});
