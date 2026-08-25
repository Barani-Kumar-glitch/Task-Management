import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { TimerProvider } from './context/TimerContext';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { QuickCreateDrawer } from './components/QuickCreateDrawer';

import { LoginPage } from './pages/LoginPage';
import { Dashboard } from './pages/Dashboard';
import { ProjectsPage } from './pages/ProjectsPage';
import { TaskBoardPage } from './pages/TaskBoardPage';
import { TimelogsPage } from './pages/TimelogsPage';
import { LeadsPage } from './pages/LeadsPage';
import { FinancePage } from './pages/FinancePage';
import { AttendancePage } from './pages/AttendancePage';
import { TicketsPage } from './pages/TicketsPage';

interface RoleRouteProps {
  children: React.ReactNode;
  allowedRoles: string[];
}

const RoleRoute: React.FC<RoleRouteProps> = ({ children, allowedRoles }) => {
  const { user } = useAuth();
  const role = user?.role_type || 'EMPLOYEE';
  if (!allowedRoles.includes(role)) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
};

const ProtectedLayout: React.FC = () => {
  const { user, loading } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerType, setDrawerType] = useState<'task' | 'project' | 'lead'>('task');

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-darkbg text-gray-500">
        Loading Worksuite...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const handleOpenDrawer = (type: 'task' | 'project' | 'lead') => {
    setDrawerType(type);
    setDrawerOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-darkbg text-gray-800 dark:text-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar onOpenDrawer={handleOpenDrawer} />
        <main className="flex-1 overflow-y-auto p-6 lg:p-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/tasks" element={<RoleRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><TaskBoardPage /></RoleRoute>} />
            <Route path="/timelogs" element={<RoleRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><TimelogsPage /></RoleRoute>} />
            <Route path="/leads" element={<RoleRoute allowedRoles={['ADMIN']}><LeadsPage /></RoleRoute>} />
            <Route path="/finance" element={<RoleRoute allowedRoles={['ADMIN', 'CLIENT']}><FinancePage /></RoleRoute>} />
            <Route path="/attendance" element={<RoleRoute allowedRoles={['ADMIN', 'EMPLOYEE']}><AttendancePage /></RoleRoute>} />
            <Route path="/tickets" element={<TicketsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      {/* Quick Create Drawer Component */}
      <QuickCreateDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        drawerType={drawerType}
      />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <AuthProvider>
          <TimerProvider>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/*" element={<ProtectedLayout />} />
            </Routes>
          </TimerProvider>
        </AuthProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
};
