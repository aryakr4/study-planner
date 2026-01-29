'use client';

import { ReactNode, ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled,
  ...props
}: ButtonProps) {
  const baseStyles = `
    inline-flex items-center justify-center font-medium rounded-lg
    transition-all duration-150 focus:outline-none focus-visible:ring-2
    focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed
  `;

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const variantStyles = {
    primary: `text-white hover:opacity-90`,
    secondary: `bg-white text-gray-700 hover:bg-gray-50`,
    ghost: `text-gray-600 hover:bg-gray-100 hover:text-gray-900`,
  };

  const getVariantStyle = () => {
    if (variant === 'primary') {
      return {
        backgroundColor: disabled ? 'var(--muted-light)' : 'var(--accent)',
        color: 'white',
      };
    }
    if (variant === 'secondary') {
      return {
        backgroundColor: 'white',
        border: '1px solid var(--border)',
      };
    }
    return {};
  };

  return (
    <button
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${className}`}
      style={getVariantStyle()}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
}
