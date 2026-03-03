import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Dna, Search, GitCompare, FlaskConical, BookOpen, Info, Zap } from 'lucide-react';

const navItems = [
  { to: '/genetic-algorithms', label: 'Genetic Algorithms', icon: <Dna size={15} /> },
  { to: '/informed-search', label: 'Informed Search', icon: <Search size={15} /> },
  { to: '/comparison', label: 'Compare', icon: <GitCompare size={15} /> },
  { to: '/playground', label: 'Playground', icon: <FlaskConical size={15} /> },
  { to: '/learn', label: 'Learn', icon: <BookOpen size={15} /> },
  { to: '/about', label: 'About', icon: <Info size={15} /> },
];

/**
 * Main navigation bar
 */
const Navbar: React.FC = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <nav className="sticky top-0 z-40 bg-background/90 backdrop-blur-md border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            className="flex items-center gap-2 text-accent font-bold text-lg hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-accent-alt flex items-center justify-center">
              <Zap size={16} className="text-background" />
            </div>
            <span className="text-gradient">EvoSearch Lab</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm transition-colors duration-200 ${
                    isActive
                      ? 'bg-accent/10 text-accent'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                  }`
                }
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden btn-ghost p-2"
            onClick={() => setMobileOpen(v => !v)}
            aria-label="Toggle menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-surface">
          <div className="px-4 py-3 flex flex-col gap-1">
            {navItems.map(item => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? 'bg-accent/10 text-accent'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                  }`
                }
              >
                {item.icon}
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
