'use client';

import { motion, type HTMLMotionProps } from 'motion/react';
import type { ReactNode } from 'react';

type Props = Omit<HTMLMotionProps<'div'>, 'children'> & {
  children: ReactNode;
  interactive?: boolean;
};

export function GlassCard({ children, className = '', interactive = false, ...props }: Props) {
  return (
    <motion.div
      className={`glass-card ${interactive ? 'glass-card-interactive' : ''} ${className}`}
      whileHover={interactive ? { y: -4, scale: 1.01 } : undefined}
      transition={{ type: 'spring', stiffness: 320, damping: 24 }}
      {...props}
    >
      {children}
    </motion.div>
  );
}
