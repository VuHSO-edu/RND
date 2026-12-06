import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'heritage' | 'gold' | 'artisan';
  size?: 'sm' | 'md' | 'lg';
}

export const Button: React.FC<ButtonProps> = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  disabled,
  type = 'button',
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center font-sans font-medium transition-[background-color,border-color,color,box-shadow,transform] duration-200 rounded-xl focus-visible:outline-2 focus-visible:outline-heritage-red focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none active:scale-[0.98] cursor-pointer whitespace-nowrap';

  const variants = {
    primary:
      'bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper text-[13px] font-bold shadow-heritage-card',
    heritage:
      'bg-heritage-indigo hover:bg-heritage-indigoInk text-heritage-paper text-[13px] font-bold shadow-heritage-card',
    gold:
      'bg-heritage-gold hover:bg-heritage-hoverGold text-heritage-inkDark text-[13px] font-bold shadow-heritage-card',
    danger:
      'bg-heritage-danger hover:bg-heritage-dangerHover text-heritage-paper text-[13px] font-bold',
    secondary:
      'bg-heritage-surface hover:bg-heritage-surfaceElevated text-heritage-indigo border border-heritage-border text-[13px] font-medium',
    artisan:
      'bg-heritage-red hover:bg-heritage-hoverRed text-heritage-paper text-base font-bold min-h-[52px] px-6 shadow-heritage-card rounded-2xl',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-[13px]',
    lg: 'px-7 py-3.5 text-base',
  };

  return (
    <button
      type={type}
      className={twMerge(clsx(baseStyles, variants[variant], variant !== 'artisan' && sizes[size], className))}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
