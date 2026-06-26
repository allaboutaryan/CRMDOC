import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Heart, Eye, EyeOff, Lock, Mail, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const { login, showToast, users } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);

    // Simulate network delay for premium experience
    setTimeout(() => {
      const user = users.find(
        u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
      );

      if (user) {
        login(user);
        showToast('Login successful', 'success');
        
        // Navigate based on user role
        if (user.role === 'admin') navigate('/admin');
        else if (user.role === 'doctor') navigate('/doctor');
        else if (user.role === 'institution') navigate('/institution');
        else if (user.role === 'patient') navigate('/patient');
        else navigate('/');
      } else {
        setError('Invalid email or password.');
        setLoading(false);
      }
    }, 800);
  };

  const handleQuickLogin = (quickEmail, quickPassword) => {
    setEmail(quickEmail);
    setPassword(quickPassword);
    setError('');
    setLoading(true);

    setTimeout(() => {
      const user = users.find(
        u => u.email.toLowerCase() === quickEmail.toLowerCase() && u.password === quickPassword
      );

      if (user) {
        login(user);
        showToast(`Logged in as ${user.role}`, 'success');
        
        if (user.role === 'admin') navigate('/admin');
        else if (user.role === 'doctor') navigate('/doctor');
        else if (user.role === 'institution') navigate('/institution');
        else if (user.role === 'patient') navigate('/patient');
        else navigate('/');
      } else {
        setError('Quick login configuration error.');
        setLoading(false);
      }
    }, 600);
  };

  const quickTiles = [
    { title: '🔐 Admin', email: 'admin@medicamp.in', pass: 'admin123' },
    { title: '👨‍⚕️ Doctor', email: 'dr.sharma@medicamp.in', pass: 'doc123' },
    { title: '🏫 Institution', email: 'sunshine@school.com', pass: 'school123' },
    { title: '👨‍👩‍👦 Patient', email: 'parent.arjun@gmail.com', pass: 'parent123' }
  ];

  return (
    <div className="min-h-screen bg-pagebg flex flex-col items-center justify-center p-4">
      {/* Login Card */}
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg border border-borderdefault p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-2">
            <Heart className="w-8 h-8 text-teal fill-teal animate-pulse" />
            <span className="text-2xl font-bold text-navy font-sans tracking-tight">MediCamp</span>
          </div>
          <p className="text-sm text-textmuted">Enter credentials to access your dashboard</p>
        </div>

        {/* Error alert */}
        {error && (
          <div className="bg-red-50 border border-red-200 text-danger text-sm rounded-md p-3 font-medium">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Mail className="w-4 h-4" />
              </span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                placeholder="e.g. admin@medicamp.in"
                className="w-full pl-10 pr-4 py-2 border border-borderdefault rounded-md focus:outline-none focus:border-teal focus:ring-2 focus:ring-teal/20 transition-all-200 text-sm text-textdark bg-white disabled:bg-gray-50"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-textdark uppercase tracking-wider mb-1">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2 border border-borderdefault rounded-md focus:outline-none focus:border-teal focus:ring-2 focus:ring-teal/20 transition-all-200 text-sm text-textdark bg-white disabled:bg-gray-50"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-textdark"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-teal text-white font-semibold py-2.5 rounded-md hover:bg-teal-dark shadow-sm transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center">
          <div className="absolute inset-x-0 h-px bg-borderdefault" />
          <span className="relative bg-white px-3 text-xs text-textmuted uppercase tracking-wider font-semibold">
            Quick Testing Roles
          </span>
        </div>

        {/* Quick login grid */}
        <div className="grid grid-cols-2 gap-3">
          {quickTiles.map((tile) => (
            <button
              key={tile.title}
              type="button"
              disabled={loading}
              onClick={() => handleQuickLogin(tile.email, tile.pass)}
              className="p-3 text-left border border-borderdefault rounded-lg hover:bg-teal-light hover:border-teal/30 transition-all duration-200 group flex flex-col gap-0.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <span className="text-xs font-bold text-navy group-hover:text-teal">{tile.title}</span>
              <span className="text-[10px] text-textmuted truncate w-full">{tile.email}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
