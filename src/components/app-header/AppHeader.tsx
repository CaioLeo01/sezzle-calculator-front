import { Calculator, History } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import classes from './AppHeader.module.css';

export function AppHeader() {
  const isHistoryRoute = useLocation().pathname.startsWith('/history');

  return (
    <header className={classes.header}>
      <NavLink aria-label="Sezzle, ir para calculadora" className={classes.brand} to="/">
        <span aria-hidden="true" className={classes.brandMark}>S</span>
        <span>Sezzle</span>
      </NavLink>
      <nav aria-label="Navegação principal" className={classes.navigation}>
        <span
          aria-hidden="true"
          className={[classes.indicator, isHistoryRoute ? classes.indicatorHistory : ''].filter(Boolean).join(' ')}
          data-testid="navigation-indicator"
        />
        <NavLink className={({ isActive }) => [classes.navLink, isActive ? classes.active : ''].join(' ')} end to="/">
          <Calculator aria-hidden="true" size={17} />
          <span>Calculadora</span>
        </NavLink>
        <NavLink className={({ isActive }) => [classes.navLink, isActive ? classes.active : ''].join(' ')} to="/history">
          <History aria-hidden="true" size={17} />
          <span>Histórico</span>
        </NavLink>
      </nav>
    </header>
  );
}
