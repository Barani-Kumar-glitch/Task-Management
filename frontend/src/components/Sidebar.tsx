import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Clock,
  Users,
  DollarSign,
  Briefcase,
  Ticket,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const { user } = useAuth();
  const role = user?.role_type || 'EMPLOYEE';

  const allNavItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard, roles: ['ADMIN', 'EMPLOYEE', 'CLIENT'] },
    { label: 'Projects', path: '/projects', icon: FolderKanban, roles: ['ADMIN', 'EMPLOYEE', 'CLIENT'] },
    { label: 'Tasks', path: '/tasks', icon: CheckSquare, roles: ['ADMIN', 'EMPLOYEE'] },
    { label: 'Time Logs', path: '/timelogs', icon: Clock, roles: ['ADMIN', 'EMPLOYEE'] },
    { label: 'Leads / CRM', path: '/leads', icon: Briefcase, roles: ['ADMIN'] },
    { label: 'Finance', path: '/finance', icon: DollarSign, roles: ['ADMIN', 'CLIENT'] },
    { label: 'HR / Attendance', path: '/attendance', icon: Users, roles: ['ADMIN', 'EMPLOYEE'] },
    { label: 'Support Tickets', path: '/tickets', icon: Ticket, roles: ['ADMIN', 'EMPLOYEE', 'CLIENT'] },
  ];

  const visibleNavItems = allNavItems.filter((item) => item.roles.includes(role));

  return (
    <aside className="w-64 bg-white dark:bg-darkcard border-r border-gray-200 dark:border-darkborder min-h-screen flex flex-col justify-between transition-colors duration-200">
      <div>
        <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-darkborder">
          <div className="flex items-center space-x-3">
            <div className="w-9 h-9 rounded-lg bg-brandblue flex items-center font-bold text-white justify-center text-xl shadow-md">
              W
            </div>
            <span className="font-bold text-lg text-gray-900 dark:text-white tracking-wide">
              Worksuite
            </span>
          </div>
        </div>

        <nav className="p-4 space-y-1.5">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center space-x-3 px-4 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-brandblue text-white shadow-sm'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-darkborder'
                }`
              }
            >
              <item.icon className="w-5 h-5" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      <div className="p-4 border-t border-gray-200 dark:border-darkborder">
        <div className="px-4 py-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
            Role: <span className="text-brandblue dark:text-blue-400 font-bold">{role}</span>
          </p>
        </div>
      </div>
    </aside>
  );
};

