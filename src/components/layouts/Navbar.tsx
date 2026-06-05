import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';
import { useState } from 'react';

export function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl">🥦</span>
              <span className="text-xl font-bold text-primary-700">SurplusBoard</span>
            </Link>
            <div className="hidden sm:flex sm:ml-8 sm:gap-4">
              <Link to="/" className="text-gray-600 hover:text-primary-700 px-3 py-2 text-sm font-medium">
                Browse
              </Link>
              {user && (
                <>
                  <Link to="/listings/new" className="text-gray-600 hover:text-primary-700 px-3 py-2 text-sm font-medium">
                    Donate Food
                  </Link>
                  <Link to="/dashboard" className="text-gray-600 hover:text-primary-700 px-3 py-2 text-sm font-medium">
                    Dashboard
                  </Link>
                </>
              )}
            </div>
          </div>

          <div className="hidden sm:flex sm:items-center sm:gap-3">
            {user ? (
              <>
                <Link to="/profile" className="text-sm text-gray-700 hover:text-primary-700">
                  {user.displayName || user.email}
                </Link>
                <Button variant="ghost" size="sm" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">Login</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">Sign Up</Button>
                </Link>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="flex items-center sm:hidden">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              aria-label="Toggle menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="sm:hidden border-t border-gray-200 bg-white">
          <div className="px-4 py-3 space-y-2">
            <Link to="/" className="block text-gray-600 hover:text-primary-700 py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
              Browse
            </Link>
            {user ? (
              <>
                <Link to="/listings/new" className="block text-gray-600 hover:text-primary-700 py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
                  Donate Food
                </Link>
                <Link to="/dashboard" className="block text-gray-600 hover:text-primary-700 py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
                  Dashboard
                </Link>
                <Link to="/profile" className="block text-gray-600 hover:text-primary-700 py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
                  Profile
                </Link>
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="block w-full text-left text-gray-600 hover:text-primary-700 py-2 text-sm font-medium">
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block text-gray-600 hover:text-primary-700 py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
                  Login
                </Link>
                <Link to="/register" className="block text-primary-600 hover:text-primary-700 py-2 text-sm font-medium" onClick={() => setMobileOpen(false)}>
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
