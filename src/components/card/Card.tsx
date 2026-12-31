import type { HTMLAttributes, ReactNode } from 'react';
import classes from './Card.module.css';

type CardProps = HTMLAttributes<HTMLElement> & {
  variant?: 'elevated' | 'action' | 'interactive';
  children: ReactNode;
};

export function Card({ variant = 'elevated', className = '', children, ...props }: CardProps) {
  return (
    <section className={[classes.card, classes[variant], className].filter(Boolean).join(' ')} {...props}>
      {children}
    </section>
  );
}
