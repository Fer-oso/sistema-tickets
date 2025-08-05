import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext';
import Index from './pages/Index';
import NotFound from './pages/NotFound';
import Dashboard from './pages/Dashboard';
import TicketsPage from './pages/TicketsPage';
import ClosedTicketsPage from './pages/ClosedTicketsPage';
import TicketDetailsPage from './pages/TicketDetailsPage';
import NewTicketPage from './pages/NewTicketPage';
import EditTicketPage from './pages/EditTicketPage';
import LeaderView from './pages/LeaderView';
import HierarchicalTasksPage from './pages/HierarchicalTasksPage';
import MainLayout from './components/layout/MainLayout';
import { TicketProvider } from './context/TicketContext';

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <ThemeProvider>
      <TicketProvider>
        <TooltipProvider>
          <Toaster />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route element={<MainLayout />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/tickets" element={<TicketsPage />} />
                <Route path="/closed-tickets" element={<ClosedTicketsPage />} />
                <Route path="/ticket/:id" element={<TicketDetailsPage />} />
                <Route path="/new-ticket" element={<NewTicketPage />} />
                <Route path="/edit-ticket/:id" element={<EditTicketPage />} />
                <Route path="/leader-view" element={<LeaderView />} />
                <Route path="/hierarchical-tasks" element={<HierarchicalTasksPage />} />
              </Route>
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </TicketProvider>
    </ThemeProvider>
  </QueryClientProvider>
);

export default App;