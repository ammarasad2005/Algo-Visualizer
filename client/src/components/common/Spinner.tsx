import React from 'react';

interface SpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeMap = {
  sm: 'w-4 h-4',
  md: 'w-6 h-6',
  lg: 'w-12 h-12',
};

/**
 * Loading spinner component
 */
const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
  return (
    <div
      role="status"
      aria-label="Loading"
      className={`inline-block rounded-full border-2 border-border border-t-accent animate-spin ${sizeMap[size]} ${className}`}
    />
  );
};

export default Spinner;
