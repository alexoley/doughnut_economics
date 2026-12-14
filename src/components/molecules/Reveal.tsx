import { motion } from 'motion/react';
import type { ReactNode } from 'react';
import { useSettings } from '../../hooks/settings';

/** One quiet fade-up per major section, once. Nothing at all under reduced motion. */
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const { reducedMotion } = useSettings();
  if (reducedMotion) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-8% 0px' }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
