import classes from './Toggle.module.css';

type ToggleProps = {
  checked: boolean;
  label: string;
  onChange: (checked: boolean) => void;
};

export function Toggle({ checked, label, onChange }: ToggleProps) {
  return (
    <button
      aria-checked={checked}
      aria-label={label}
      className={[classes.toggle, checked ? classes.checked : ''].filter(Boolean).join(' ')}
      onClick={() => onChange(!checked)}
      role="switch"
      type="button"
    >
      <span aria-hidden="true" className={classes.knob} />
    </button>
  );
}
