
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User } from '../types';
import { useSettings } from '../context/SettingsContext';

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const location = useLocation();
  const { t } = useSettings();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const isActive = (path: string) => location.pathname === path;

  const studentLinks = [
    { path: '/', icon: 'fa-home', label: t('home') },
    { path: '/favorites', icon: 'fa-heart', label: t('favorites') },
    { path: '/profile', icon: 'fa-user', label: t('profile') },
  ];

  const adminLinks = [
    { path: '/admin', icon: 'fa-chart-line', label: t('stats') },
    { path: '/admin/courses', icon: 'fa-book', label: t('manageCourses') },
    { path: '/admin/users', icon: 'fa-users', label: t('manageUsers') },
  ];

  const links = user.role === 'ADMIN' ? [...studentLinks, ...adminLinks] : studentLinks;

  return (
    <>
      <aside className="w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-screen flex flex-col fixed left-0 top-0 shadow-sm z-50 transition-colors duration-200">
        <div className="p-6 border-b border-slate-100 dark:border-slate-800 flex items-center space-x-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-200">
            <i className="fa-solid fa-brain text-xl"></i>
          </div>
          <span className="font-bold text-xl tracking-tight text-slate-800 dark:text-white">EduSmart <span className="text-indigo-600">AI</span></span>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          <p className="px-4 py-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">Navigation</p>
          {links.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive(link.path)
                  ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 font-semibold'
                  : 'text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <i className={`fa-solid ${link.icon} w-5`}></i>
              <span>{link.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center space-x-3 px-4 py-3 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-900/20 rounded-xl transition-all duration-200"
          >
            <i className="fa-solid fa-arrow-right-from-bracket w-5"></i>
            <span className="font-semibold">{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Logout Confirmation Modal */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div 
            className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
            onClick={() => setShowLogoutConfirm(false)}
          ></div>
          <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-scaleIn text-center border border-slate-100 dark:border-slate-800">
            <div className="w-16 h-16 bg-rose-100 dark:bg-rose-900/30 text-rose-600 rounded-2xl flex items-center justify-center mx-auto mb-6 text-2xl shadow-inner">
              <i className="fa-solid fa-door-open"></i>
            </div>
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mb-2">
              {t('logoutConfirmTitle')}
            </h3>
            <p className="text-slate-500 dark:text-slate-400 mb-8">
              {t('logoutConfirmMessage')}
            </p>
            <div className="grid grid-cols-2 gap-4">
              <button 
                onClick={() => setShowLogoutConfirm(false)} 
                className="px-6 py-3 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 rounded-xl font-bold hover:bg-slate-200 dark:hover:bg-slate-700 transition-all"
              >
                {t('cancel')}
              </button>
              <button 
                onClick={() => {
                  setShowLogoutConfirm(false);
                  onLogout();
                }} 
                className="px-6 py-3 bg-rose-600 text-white rounded-xl font-bold shadow-lg shadow-rose-200 dark:shadow-rose-900/20 hover:bg-rose-700 active:scale-95 transition-all"
              >
                {t('logout')}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
