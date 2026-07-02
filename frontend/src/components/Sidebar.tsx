import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, User, FileText, Zap, Map, Briefcase, GitBranch,
  LogOut, Sun, Moon, Rocket, FolderGit2, Award   // ← add FolderGit2, Award
} from 'lucide-react';

interface SidebarProps {
  onLogout: () => void;
  darkMode: boolean;
  onToggleDark: () => void;
}

const navItems = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/profile', icon: User, label: 'My Profile' },
  { to: '/resume', icon: FileText, label: 'Resume & ATS' },
  { to: '/skills', icon: Zap, label: 'Skills' },
  { to: '/projects', icon: FolderGit2, label: 'Projects' },        // ADD THIS
  { to: '/certifications', icon: Award, label: 'Certifications' }, // ADD THIS
  { to: '/roadmap', icon: Map, label: 'AI Roadmap' },
  { to: '/gap-analysis', icon: GitBranch, label: 'Gap Analysis' },
  { to: '/applications', icon: Briefcase, label: 'Applications' },
];

const Sidebar: React.FC<SidebarProps> = ({ onLogout, darkMode, onToggleDark }) => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  return (
    <aside className="fixed top-0 left-0 h-screen w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col z-10">
      <div className="p-6 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2">
          <Rocket className="text-blue-600" size={24} />
          <span className="text-xl font-bold text-gray-900 dark:text-white">Career GPS</span>
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Your career navigator</p>
      </div>

      <nav className="flex-1 p-4 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors duration-150 ${
                    isActive
                      ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`
                }
              >
                <Icon size={18} />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 border-t border-gray-200 dark:border-gray-700 space-y-2">
        <div className="px-3 py-2">
          <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{user.name || 'User'}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{user.email || ''}</p>
        </div>
        <button onClick={onToggleDark}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors">
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          {darkMode ? 'Light mode' : 'Dark mode'}
        </button>
        <button onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors">
          <LogOut size={18} />
          Logout
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;