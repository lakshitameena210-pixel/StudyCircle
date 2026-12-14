import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { BrandMark } from '../components/BrandMark';
import { useStudyCircle } from '../context/StudyCircleContext';

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export const MarketingLayout: React.FC<MarketingLayoutProps> = ({ children }) => {
  const { isAuthenticated, currentUser } = useStudyCircle();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleAnchorClick = (hash: string) => {
    setMobileMenuOpen(false);
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(hash);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      const el = document.getElementById(hash);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F7FC] text-slate-900">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 md:gap-4 lg:gap-8">
          <Link to="/" className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600 rounded-lg">
            <BrandMark />
          </Link>

          <nav className="hidden md:flex items-center gap-4 lg:gap-7 text-sm font-medium text-slate-600">
            <Link
              to="/"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Home
            </Link>
            <Link
              to="/explore"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Explore Groups
            </Link>
            <button
              type="button"
              onClick={() => handleAnchorClick('features')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleAnchorClick('about')}
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              About
            </button>
          </nav>

          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {isAuthenticated && currentUser && (
              <Link
                to="/dashboard"
                className="hidden md:inline-flex px-3 py-2 text-xs lg:text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Dashboard
              </Link>
            )}
            <Link
              to="/login"
              className="px-2.5 sm:px-3 py-2 text-xs lg:text-sm font-medium text-slate-700 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </Link>
            <Link
              to="/signup"
              className="px-3 sm:px-3.5 py-2 text-xs lg:text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Sign Up
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              className="md:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-lg"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-3">
            <div className="flex flex-col space-y-2 text-sm font-medium text-slate-700">
              <Link to="/" onClick={() => setMobileMenuOpen(false)} className="py-2 px-2 rounded-lg hover:bg-slate-50">
                Home
              </Link>
              <Link to="/explore" onClick={() => setMobileMenuOpen(false)} className="py-2 px-2 rounded-lg hover:bg-slate-50">
                Explore Groups
              </Link>
              <button
                type="button"
                onClick={() => handleAnchorClick('features')}
                className="text-left py-2 px-2 rounded-lg hover:bg-slate-50"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => handleAnchorClick('about')}
                className="text-left py-2 px-2 rounded-lg hover:bg-slate-50"
              >
                About
              </button>
            </div>
            <div className="pt-2 border-t border-slate-100 flex items-center gap-3">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                >
                  Open Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 text-center px-4 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg"
                  >
                    Sign Up
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-white border-t border-slate-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="space-y-3">
              <BrandMark />
              <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
                Collaborative learning workspaces built for college students preparing for coursework, labs, and semester examinations.
              </p>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold text-slate-900 mb-3">Platform</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/" className="hover:text-indigo-600 transition-colors">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/explore" className="hover:text-indigo-600 transition-colors">
                    Explore Study Groups
                  </Link>
                </li>
                <li>
                  <Link to="/resources" className="hover:text-indigo-600 transition-colors">
                    Resource Library
                  </Link>
                </li>
                <li>
                  <Link to="/groups/create" className="hover:text-indigo-600 transition-colors">
                    Create a Study Group
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold text-slate-900 mb-3">Student Workspace</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/dashboard" className="hover:text-indigo-600 transition-colors">
                    Student Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/progress" className="hover:text-indigo-600 transition-colors">
                    Study Progress
                  </Link>
                </li>
                <li>
                  <Link to="/profile" className="hover:text-indigo-600 transition-colors">
                    Student Profile
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-display text-sm font-semibold text-slate-900 mb-3">Account</h4>
              <ul className="space-y-2 text-sm text-slate-600">
                <li>
                  <Link to="/login" className="hover:text-indigo-600 transition-colors">
                    Sign In
                  </Link>
                </li>
                <li>
                  <Link to="/signup" className="hover:text-indigo-600 transition-colors">
                    Create Student Account
                  </Link>
                </li>
                <li>
                  <Link to="/forgot-password" className="hover:text-indigo-600 transition-colors">
                    Reset Password
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} StudyCircle. Built for collaborative university learning.</p>
            <p>Academic collaboration · Peer notes · Semester study tracking</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
