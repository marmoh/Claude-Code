// ============================================================================
// NeuroMetric - Sidebar
// Barre de navigation latérale pour le praticien
// ============================================================================

import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  ClipboardList,
  Settings,
  Brain,
  LogOut,
} from 'lucide-react';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
}

const navItems: NavItem[] = [
  {
    to: '/',
    icon: <LayoutDashboard size={20} />,
    label: 'Tableau de bord',
  },
  {
    to: '/patients',
    icon: <Users size={20} />,
    label: 'Patients',
  },
  {
    to: '/sessions',
    icon: <ClipboardList size={20} />,
    label: 'Sessions',
  },
  {
    to: '/settings',
    icon: <Settings size={20} />,
    label: 'Paramètres',
  },
];

const Sidebar: React.FC = () => {
  const location = useLocation();

  return (
    <aside className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0">
      {/* Logo */}
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
            <Brain size={24} className="text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">NeuroMetric</h1>
            <p className="text-xs text-slate-400">Tests Neuropsychologiques</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6">
        <ul className="space-y-1 px-3">
          {navItems.map((item) => {
            const isActive =
              item.to === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.to);

            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={`
                    flex items-center gap-3 px-4 py-3 rounded-lg
                    transition-colors duration-200
                    ${
                      isActive
                        ? 'bg-indigo-600 text-white'
                        : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                    }
                  `}
                >
                  {item.icon}
                  <span className="font-medium">{item.label}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mode Kiosk */}
      <div className="px-3 py-4 border-t border-slate-700">
        <NavLink
          to="/kiosk"
          className="flex items-center gap-3 px-4 py-3 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
        >
          <ClipboardList size={20} />
          <span className="font-medium">Mode Patient</span>
        </NavLink>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-slate-700">
        <button className="flex items-center gap-3 px-4 py-2 w-full text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800">
          <LogOut size={20} />
          <span>Déconnexion</span>
        </button>
        <p className="text-xs text-slate-500 mt-4 text-center">
          Version 1.0.0
        </p>
      </div>
    </aside>
  );
};

export default Sidebar;
