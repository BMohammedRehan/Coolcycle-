'use client';

import { motion, type HTMLMotionProps } from 'motion/react';
import type { ReactNode } from 'react';

type Props = Omit<HTMLMotionProps<'button'>, 'children'> & {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
};

export function CoolButton({ children, variant = 'primary', className = '', ...props }: Props) {
  return (
    <motion.button
      className={`cool-button cool-button-${variant} ${className}`}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      transition={{ type: 'spring', stiffness: 400, damping: 26 }}
      {...props}
    >
      {children}
    </motion.button>
  );
}
