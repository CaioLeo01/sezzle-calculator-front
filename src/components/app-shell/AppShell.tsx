import type { ReactNode } from 'react';
import { AppHeader } from '../app-header/AppHeader';
import classes from './AppShell.module.css';

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className={classes.shell}>
      <AppHeader />
      <main className={classes.main}>{children}</main>
      <footer className={classes.footer}>Cálculos processados pela API Sezzle</footer>
    </div>
  );
}
