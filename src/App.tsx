import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/app-shell/AppShell';
import { CalculatorPage } from './features/calculator/CalculatorPage';
import { HistoryPage } from './features/history/HistoryPage';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: { retry: 1, refetchOnWindowFocus: false },
    mutations: { retry: false },
  },
});

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AppShell>
          <Routes>
            <Route element={<CalculatorPage />} path="/" />
            <Route element={<HistoryPage />} path="/history" />
            <Route element={<HistoryPage />} path="/history/:id" />
            <Route element={<Navigate replace to="/" />} path="*" />
          </Routes>
        </AppShell>
      </BrowserRouter>
    </QueryClientProvider>
  );
}
