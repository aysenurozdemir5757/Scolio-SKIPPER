import { useState, useEffect } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Home, Dumbbell, Calendar, Users, User, LogOut, Menu, X } from 'lucide-react';

export function Layout() {
  const { signOut } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Track scroll for navbar shadow
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Prevent body scroll when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: Home, label: 'Ana Sayfa' },
    { path: '/daily-tracker', icon: Calendar, label: 'Günlük Takip' },
    { path: '/exercises', icon: Dumbbell, label: 'Egzersizler' },
    { path: '/physiotherapists', icon: Users, label: 'Fizyoterapistler' },
    { path: '/profile', icon: User, label: 'Profil' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-primary-50">
      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 safe-area-top ${
          isScrolled
            ? 'bg-white/95 backdrop-blur-md shadow-soft'
            : 'bg-white'
        }`}
      >
        <div className="container-app">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2 group cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl gradient-primary flex items-center justify-center shadow-button transition-transform duration-200 group-hover:scale-105">
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  className="w-5 h-5 text-white"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 2v4M12 18v4M12 9a3 3 0 1 0 0 6M8 12H4M20 12h-4" />
                </svg>
              </div>
              <span className="text-xl font-bold font-heading text-primary-700 tracking-tight">
                VertebrAI
              </span>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden md:flex items-center gap-1">
              {menuItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium transition-all duration-200 cursor-pointer touch-target ${
                    isActive(item.path)
                      ? 'text-primary-700 bg-primary-100'
                      : 'text-primary-600 hover:text-primary-700 hover:bg-primary-50'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              ))}
              <div className="w-px h-8 bg-primary-200 mx-2" />
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl font-medium text-primary-600 hover:text-error-600 hover:bg-error-50 transition-all duration-200 cursor-pointer touch-target"
              >
                <LogOut className="w-5 h-5" />
                <span>Çıkış</span>
              </button>
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="md:hidden flex items-center justify-center w-11 h-11 rounded-xl text-primary-600 hover:bg-primary-100 transition-colors duration-200 cursor-pointer touch-target"
              aria-label={isMenuOpen ? 'Menüyü kapat' : 'Menüyü aç'}
              aria-expanded={isMenuOpen}
            >
              {isMenuOpen ? (
                <X className="w-6 h-6" />
              ) : (
                <Menu className="w-6 h-6" />
              )}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${
          isMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-primary-950/20 backdrop-blur-sm"
          onClick={() => setIsMenuOpen(false)}
        />

        {/* Menu Panel */}
        <div
          className={`absolute top-16 left-0 right-0 bg-white shadow-soft transform transition-transform duration-300 safe-area-top ${
            isMenuOpen ? 'translate-y-0' : '-translate-y-full'
          }`}
        >
          <div className="container-app py-4 space-y-1">
            {menuItems.map((item, index) => (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl font-medium transition-all duration-200 cursor-pointer touch-target animate-slide-down ${
                  isActive(item.path)
                    ? 'text-primary-700 bg-primary-100'
                    : 'text-primary-600 hover:bg-primary-50 active:bg-primary-100'
                }`}
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            ))}
            <div className="h-px bg-primary-100 my-2" />
            <button
              onClick={handleSignOut}
              className="flex w-full items-center gap-3 px-4 py-3.5 rounded-xl font-medium text-error-600 hover:bg-error-50 active:bg-error-100 transition-all duration-200 cursor-pointer touch-target animate-slide-down"
              style={{ animationDelay: `${menuItems.length * 50}ms` }}
            >
              <LogOut className="w-5 h-5" />
              <span>Çıkış Yap</span>
            </button>
          </div>
          {/* Safe area for mobile bottom */}
          <div className="h-2 safe-area-bottom" />
        </div>
      </div>

      {/* Main Content */}
      <main className="pt-20 pb-8 safe-area-bottom">
        <div className="container-app animate-fade-in">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
