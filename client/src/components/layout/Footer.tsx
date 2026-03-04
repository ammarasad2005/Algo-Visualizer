import React from 'react';
import { Link } from 'react-router-dom';
import { Zap, Github, ExternalLink } from 'lucide-react';

/**
 * Footer component
 */
const Footer: React.FC = () => {
  return (
    <footer className="border-t border-border bg-surface/50 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 text-accent font-bold text-lg mb-3">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-accent to-accent-alt flex items-center justify-center">
                <Zap size={14} className="text-background" />
              </div>
              <span className="text-gradient">EvoSearch Lab</span>
            </div>
            <p className="text-text-secondary text-sm max-w-xs">
              The definitive interactive educational platform for understanding Genetic Algorithms
              and Informed Search Algorithms through rich step-by-step visualizations.
            </p>
          </div>

          {/* Algorithms */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
              Algorithms
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-text-secondary">
              <li>
                <Link to="/genetic-algorithms" className="hover:text-accent transition-colors">
                  Genetic Algorithms
                </Link>
              </li>
              <li>
                <Link to="/informed-search" className="hover:text-accent transition-colors">
                  A* Search
                </Link>
              </li>
              <li>
                <Link to="/informed-search/simulated-annealing" className="hover:text-accent transition-colors">
                  Simulated Annealing
                </Link>
              </li>
              <li>
                <Link to="/comparison" className="hover:text-accent transition-colors">
                  Algorithm Comparison
                </Link>
              </li>
            </ul>
          </div>

          {/* Resources */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-text-secondary mb-3">
              Resources
            </h3>
            <ul className="flex flex-col gap-2 text-sm text-text-secondary">
              <li>
                <Link to="/learn" className="hover:text-accent transition-colors">
                  Tutorials
                </Link>
              </li>
              <li>
                <Link to="/playground" className="hover:text-accent transition-colors">
                  Playground
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-accent transition-colors">
                  About
                </Link>
              </li>
              <li>
                <a
                  href="https://github.com/ammarasad2005/Algo-Visualizer"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors flex items-center gap-1"
                >
                  <Github size={13} />
                  GitHub
                  <ExternalLink size={11} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-border flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-text-secondary">
            © {new Date().getFullYear()} EvoSearch Lab. Built for education.
          </p>
          <p className="text-xs text-text-secondary">
            Open source under MIT License
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
