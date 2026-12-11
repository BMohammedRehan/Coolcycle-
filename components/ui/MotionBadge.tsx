'use client';

import { motion } from 'motion/react';
import type { ReactNode } from 'react';

export function MotionBadge({ children }: { children: ReactNode }) {
  return (
    <motion.span
      className="motion-badge"
      initial={{ opacity: 0, scale: 0.92 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ type: 'spring', stiffness: 360, damping: 22 }}
    >
      {children}
    </motion.span>
  );
}
