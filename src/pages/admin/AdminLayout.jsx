import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import {
  Home,
  Users,
  Stethoscope,
  Calendar,
  ClipboardList,
  BarChart3,
  History,
  Bell,
  LogOut,
  Menu,
  X,
  Heart,
  UserCheck
} from 'lucide-react';

export default function AdminLayout() {
  const {
    logout,
    notifications,
    markAllNotificationsRead,
    currentUser
  } = useApp();
  
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const menuItems = [
    { name: 'Overview', path: '/admin', icon: Home },
    { name: 'Patients', path: '/admin/patients', icon: Users },
    { name: 'Doctors', path: '/admin/doctors', icon: Stethoscope },
    { name: 'Sessions', path: '/admin/sessions', icon: Calendar },
    { name: 'Reports', path: '/admin/reports', icon: ClipboardList },
    { name: 'Analytics', path: '/admin/analytics', icon: BarChart3 },
    { name: 'Activity Log', path: '/admin/activity', icon: History },
  ];

  const unreadCount = notifications.filter(n => !n.read).length;
  const recentNotifications = notifications.slice(0, 10);

  const getPageTitle = () => {
    const current = menuItems.find(item => item.path === location.pathname);
    return current ? current.name : 'Admin Dashboard';
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const formatTimeAgo = (isoString) => {
    const diff = Date.now() - new Date(isoString).getTime();
    const minutes = Math.floor(diff / 60000);
    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(isoString).toLocaleDateString();
  };

  return (
    <div className="min-h-screen bg-pagebg flex">
      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex flex-col w-[240px] bg-navy text-white fixed h-screen z-20 border-r border-navy-dark shadow-md">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 gap-2 border-b border-navy-dark">
          <Heart className="w-6 h-6 text-teal fill-teal animate-pulse" />
          <span className="text-xl font-bold tracking-tight text-white">MediCamp</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-teal/10 border-l-4 border-teal text-teal'
                    : 'text-gray-300 hover:bg-navy-dark hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-navy-dark bg-navy-dark/50 space-y-3">
          {/* Bell inside sidebar */}
          <div 
            onClick={() => setShowNotifications(!showNotifications)}
            className="flex items-center justify-between px-3 py-2 rounded hover:bg-navy-dark text-gray-300 hover:text-white cursor-pointer relative"
          >
            <div className="flex items-center gap-3 text-sm">
              <Bell className="w-4 h-4" />
              <span>Notifications</span>
            </div>
            {unreadCount > 0 && (
              <span className="bg-danger text-white text-xs px-2 py-0.5 rounded-full font-bold">
                {unreadCount}
              </span>
            )}
          </div>

          <div className="flex items-center gap-3 px-3">
            <div className="w-8 h-8 rounded-full bg-teal flex items-center justify-center font-bold text-white text-sm shadow">
              MK
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate text-white">Dr. Meera Kapoor</p>
              <p className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">Super Admin</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-red-400 hover:text-red-300 rounded hover:bg-navy-dark transition-all duration-200"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Sidebar - Mobile drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 md:hidden flex">
          <div 
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative flex flex-col w-[240px] bg-navy text-white h-screen z-50">
            <div className="h-16 flex items-center justify-between px-6 border-b border-navy-dark">
              <div className="flex items-center gap-2">
                <Heart className="w-6 h-6 text-teal fill-teal" />
                <span className="text-xl font-bold">MediCamp</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="w-5 h-5 text-gray-300" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
              {menuItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.name}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center gap-3 px-4 py-3 rounded text-sm font-medium ${
                      isActive
                        ? 'bg-teal/10 border-l-4 border-teal text-teal'
                        : 'text-gray-300 hover:bg-navy-dark'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="p-4 border-t border-navy-dark bg-navy-dark/50 space-y-3">
              <div className="flex items-center gap-3 px-3">
                <div className="w-8 h-8 rounded-full bg-teal flex items-center justify-center font-bold text-white text-sm">
                  MK
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold truncate">Dr. Meera Kapoor</p>
                  <p className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">Super Admin</p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-3 py-2 text-xs font-semibold text-red-400 hover:text-red-300 rounded hover:bg-navy-dark"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:pl-[240px] min-h-screen relative">
        {/* Top bar */}
        <header className="h-16 bg-white border-b border-borderdefault shadow-sm sticky top-0 z-10 px-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              className="md:hidden p-1 rounded hover:bg-gray-100"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="w-6 h-6 text-navy" />
            </button>
            <div className="flex items-center gap-2 text-sm font-medium">
              <span className="text-textmuted">Portal</span>
              <span className="text-gray-400">/</span>
              <span className="text-navy font-semibold">{getPageTitle()}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 relative">
            {/* Notification Bell */}
            <button 
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-full hover:bg-gray-100 relative text-textdark"
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-danger text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {/* Profile info - Desktop */}
            <div className="hidden sm:flex items-center gap-2">
              <span className="text-sm font-medium text-textdark">Dr. Meera Kapoor</span>
              <span className="text-xs bg-teal/10 text-teal px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                Admin
              </span>
            </div>

            {/* Notifications Dropdown */}
            {showNotifications && (
              <>
                <div 
                  className="fixed inset-0 z-20" 
                  onClick={() => setShowNotifications(false)}
                />
                <div className="absolute right-0 top-12 w-80 bg-white rounded-lg shadow-xl border border-borderdefault z-30 py-2 animate-slide-down">
                  <div className="flex items-center justify-between px-4 py-2 border-b border-borderdefault">
                    <span className="font-semibold text-textdark text-sm">Recent Activity</span>
                    <button 
                      onClick={() => {
                        markAllNotificationsRead();
                        setShowNotifications(false);
                      }}
                      className="text-xs text-teal font-semibold hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto">
                    {recentNotifications.length === 0 ? (
                      <div className="px-4 py-6 text-center text-xs text-textmuted">
                        No notifications.
                      </div>
                    ) : (
                      recentNotifications.map(notification => (
                        <div 
                          key={notification.id}
                          className={`px-4 py-3 border-b border-borderdefault hover:bg-gray-50 flex flex-col gap-1 ${
                            !notification.read ? 'bg-teal-light/30' : ''
                          }`}
                        >
                          <p className="text-xs text-textdark leading-tight">{notification.message}</p>
                          <span className="text-[10px] text-textmuted">{formatTimeAgo(notification.time)}</span>
                        </div>
                      ))
                    )}
                  </div>
                  <div className="px-4 py-1.5 border-t border-borderdefault text-center">
                    <Link 
                      to="/admin/activity" 
                      onClick={() => setShowNotifications(false)}
                      className="text-xs text-navy font-semibold hover:underline"
                    >
                      View all activity log →
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="p-6 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
