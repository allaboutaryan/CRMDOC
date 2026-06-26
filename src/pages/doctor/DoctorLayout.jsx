import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import { SPECIALTIES } from '../../data/specialties';
import {
  Heart,
  LogOut,
  Menu,
  X,
  ClipboardList,
  FolderKanban,
  Smile,
  Ear,
  Eye,
  Stethoscope,
  Droplets,
  ScanFace,
  Bone
} from 'lucide-react';

const ICON_MAP = {
  Smile,
  Ear,
  Eye,
  Stethoscope,
  Droplets,
  ScanFace,
  Bone
};

export default function DoctorLayout() {
  const { logout, currentUser, doctors } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Find the active doctor details
  const activeDoctor = doctors.find(d => d.id === currentUser?.doctorId) || {
    name: 'Dr. Doctor',
    specialty: 'general',
    dept: 'General Medicine'
  };

  const specialtyConfig = SPECIALTIES.find(s => s.id === activeDoctor.specialty) || SPECIALTIES[3]; // Fallback to general
  const SpecIcon = ICON_MAP[specialtyConfig.icon] || Stethoscope;

  const menuItems = [
    { name: 'My Queue', path: '/doctor', icon: ClipboardList },
    { name: 'My Reports', path: '/doctor/reports', icon: FolderKanban },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-pagebg flex">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-[240px] bg-navy text-white fixed h-screen z-20 shadow-md">
        {/* Logo */}
        <div className="h-16 flex items-center px-6 gap-2 border-b border-navy-dark">
          <Heart className="w-6 h-6 text-teal fill-teal animate-pulse" />
          <span className="text-xl font-bold tracking-tight">MediCamp</span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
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

        {/* Doctor profile card with specialty colored indicator */}
        <div className="border-t border-navy-dark">
          <div 
            className="h-1.5 w-full" 
            style={{ backgroundColor: specialtyConfig.color }}
          />
          <div className="p-4 bg-navy-dark/40 space-y-3">
            <div className="flex items-center gap-3">
              <div 
                className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-white shadow-inner"
                style={{ backgroundColor: specialtyConfig.color }}
              >
                <SpecIcon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-semibold truncate text-white">{activeDoctor.name}</p>
                <span 
                  className="text-[10px] px-1.5 py-0.5 rounded font-bold uppercase tracking-wider inline-block mt-0.5"
                  style={{ color: specialtyConfig.color, backgroundColor: specialtyConfig.bgColor }}
                >
                  {specialtyConfig.label}
                </span>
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
        </div>
      </aside>

      {/* Mobile Drawer */}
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
                <span className="text-xl font-bold font-sans">MediCamp</span>
              </div>
              <button onClick={() => setMobileMenuOpen(false)}>
                <X className="w-5 h-5 text-gray-300" />
              </button>
            </div>

            <nav className="flex-1 px-4 py-6 space-y-1">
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

            <div className="border-t border-navy-dark">
              <div 
                className="h-1 w-full" 
                style={{ backgroundColor: specialtyConfig.color }}
              />
              <div className="p-4 bg-navy-dark/40 space-y-3">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white"
                    style={{ backgroundColor: specialtyConfig.color }}
                  >
                    <SpecIcon className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold">{activeDoctor.name}</p>
                    <span 
                      className="text-[9px] px-1.5 py-0.5 rounded font-bold uppercase inline-block mt-0.5"
                      style={{ color: specialtyConfig.color, backgroundColor: specialtyConfig.bgColor }}
                    >
                      {specialtyConfig.label}
                    </span>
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
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Pane */}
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
              <span className="text-textmuted">Doctor Portal</span>
              <span className="text-gray-400">/</span>
              <span className="text-navy font-semibold">
                {location.pathname.includes('/checkup') ? 'Patient Checkup' : getPageTitle()}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-textmuted bg-gray-100 px-2.5 py-1 rounded font-medium border border-borderdefault">
              Dept: {activeDoctor.dept}
            </span>
          </div>
        </header>

        {/* Page content */}
        <main className="p-6 flex-1">
          <Outlet />
        </main>
      </div>
    </div>
  );

  function getPageTitle() {
    const item = menuItems.find(i => i.path === location.pathname);
    return item ? item.name : 'Dashboard';
  }
}
