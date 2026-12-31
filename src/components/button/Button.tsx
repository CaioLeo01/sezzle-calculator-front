import type { ButtonHTMLAttributes, ReactNode } from 'react';
import classes from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'quiet' | 'key' | 'danger';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  iconOnly?: boolean;
  children: ReactNode;
};

export function Button({ variant = 'secondary', iconOnly = false, className = '', children, ...props }: ButtonProps) {
  const classNames = [classes.button, classes[variant], iconOnly ? classes.iconOnly : '', className].filter(Boolean).join(' ');
  return (
    <button className={classNames} {...props}>
      {children}
    </button>
  );
}
