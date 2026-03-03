import React from 'react';
import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

const NotFoundPage: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] px-4 text-center">
      <div className="text-8xl font-bold text-gradient mb-4">404</div>
      <h1 className="text-2xl font-semibold text-text-primary mb-2">Page Not Found</h1>
      <p className="text-text-secondary mb-8 max-w-md">
        The page you're looking for doesn't exist. You might have mistyped the URL or the page may have moved.
      </p>
      <Link to="/" className="btn-primary flex items-center gap-2">
        <Home size={16} />
        Go Home
      </Link>
    </div>
  );
};

export default NotFoundPage;
