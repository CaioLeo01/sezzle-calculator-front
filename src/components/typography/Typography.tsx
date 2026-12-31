import type { HTMLAttributes, ReactNode } from 'react';
import classes from './Typography.module.css';

type TypographyProps = HTMLAttributes<HTMLElement> & {
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  variant?: 'display' | 'headline' | 'title' | 'body' | 'label' | 'mono';
  children: ReactNode;
};

export function Typography({ as: Element = 'p', variant = 'body', className = '', children, ...props }: TypographyProps) {
  return (
    <Element className={[classes.text, classes[variant], className].filter(Boolean).join(' ')} {...props}>
      {children}
    </Element>
  );
}
