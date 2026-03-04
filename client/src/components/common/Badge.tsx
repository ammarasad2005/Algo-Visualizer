import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'accent' | 'success' | 'warning' | 'error';
  className?: string;
}

const variantMap = {
  default: 'bg-surface text-text-secondary border-border',
  accent: 'badge-accent',
  success: 'badge-success',
  warning: 'badge-warning',
  error: 'badge-error',
};

/**
 * Badge/chip component
 */
const Badge: React.FC<BadgeProps> = ({ children, variant = 'default', className = '' }) => {
  return (
    <span className={`badge ${variantMap[variant]} border ${className}`}>
      {children}
    </span>
  );
};

export default Badge;
