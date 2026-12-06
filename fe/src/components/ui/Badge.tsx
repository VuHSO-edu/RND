import React from 'react';

export interface BadgeProps {
  variant?: 'verified' | 'warning' | 'info' | 'danger' | 'celadon' | 'bronze';
  children: React.ReactNode;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  variant = 'info',
  children,
  className = '',
}) => {
  const styles: Record<NonNullable<BadgeProps['variant']>, string> = {
    verified: 'bg-heritage-success/10 text-heritage-success border-heritage-success/30',
    celadon: 'bg-heritage-celadon/10 text-heritage-celadon border-heritage-celadon/30',
    warning: 'bg-heritage-bronze/10 text-heritage-bronze border-heritage-bronze/35',
    bronze: 'bg-heritage-gold/15 text-heritage-bronze border-heritage-gold/40',
    danger: 'bg-heritage-danger/10 text-heritage-danger border-heritage-danger/30',
    info: 'bg-heritage-indigo/10 text-heritage-indigo border-heritage-indigo/25',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${styles[variant]} ${className}`}
    >
      {children}
    </span>
  );
};
