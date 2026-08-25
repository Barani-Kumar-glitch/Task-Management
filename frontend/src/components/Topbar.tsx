import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Plus, LogOut } from 'lucide-react';

interface TopbarProps {
  onOpenDrawer: (content: 'task' | 'project' | 'lead') => void;
}

export const Topbar: React.FC<TopbarProps> = ({ onOpenDrawer }) => {
  const { user, logout } = useAuth();
  const { darkMode, toggleDarkMode } = useTheme();

  return (
    <header className="h-16 bg-white dark:bg-darkcard border-b border-gray-200 dark:border-darkborder px-6 flex items-center justify-between transition-colors duration-200 sticky top-0 z-20">
      <div className="flex items-center space-x-4">
        {/* Workspace Brand / Header */}
        <span className="font-bold text-gray-800 dark:text-gray-200 text-sm tracking-wide">
          {user?.company_details?.company_name || 'Worksuite Workspace'}
        </span>
      </div>

      <div className="flex items-center space-x-3">
        {/* Quick Add Button */}
        {user?.role_type !== 'CLIENT' && (
          <button
            onClick={() => onOpenDrawer('task')}
            className="flex items-center space-x-1.5 bg-brandblue hover:bg-blue-600 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Quick Create</span>
          </button>
        )}

        {/* Theme Toggle */}
        <button
          onClick={toggleDarkMode}
          className="p-2 text-gray-500 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-darkborder rounded-lg transition"
        >
          {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
        </button>

        {/* Profile / Logout */}
        <div className="flex items-center space-x-3 border-l border-gray-200 dark:border-darkborder pl-3">
          <div className="w-8 h-8 rounded-full bg-brandblue text-white flex items-center justify-center font-bold text-sm">
            {user?.first_name ? user.first_name[0] : user?.username[0]}
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-200 hidden md:inline">
            {user?.full_name}
          </span>
          <button
            onClick={logout}
            className="p-2 text-gray-500 hover:text-red-500 transition"
            title="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
