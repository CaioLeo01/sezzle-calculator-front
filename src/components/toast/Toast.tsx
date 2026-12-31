import { useEffect, useState } from 'react';
import { AlertCircle, Check, Info, X } from 'lucide-react';
import { Button } from '../button/Button';
import classes from './Toast.module.css';

export type ToastVariant = 'default' | 'success' | 'error';

export type ToastProps = {
  variant?: ToastVariant;
  title: string;
  message: string;
  onClose: () => void;
};

const icons = {
  default: Info,
  success: Check,
  error: AlertCircle,
} satisfies Record<ToastVariant, typeof Info>;

export function Toast({ variant = 'default', title, message, onClose }: ToastProps) {
  const [isClosing, setIsClosing] = useState(false);
  const Icon = icons[variant];
  const role = variant === 'error' ? 'alert' : 'status';

  useEffect(() => {
    if (isClosing) return undefined;

    const timer = window.setTimeout(() => setIsClosing(true), 5000);
    return () => window.clearTimeout(timer);
  }, [isClosing]);

  useEffect(() => {
    if (!isClosing) return undefined;

    const timer = window.setTimeout(onClose, 220);
    return () => window.clearTimeout(timer);
  }, [isClosing, onClose]);

  return (
    <div
      aria-atomic="true"
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      className={[classes.toast, classes[variant], isClosing ? classes.exiting : ''].filter(Boolean).join(' ')}
      role={role}
    >
      <span aria-hidden="true" className={classes.icon}>
        <Icon size={17} strokeWidth={2.25} />
      </span>
      <div className={classes.content}>
        <p className={classes.title}>{title}</p>
        <p className={classes.message}>{message}</p>
      </div>
      <Button
        aria-label="Fechar notificação"
        className={classes.dismiss}
        iconOnly
        onClick={() => setIsClosing(true)}
        variant="quiet"
      >
        <X aria-hidden="true" size={17} />
      </Button>
    </div>
  );
}
