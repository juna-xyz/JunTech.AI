import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  disabled,
  type = 'button',
  ...props
}) => {
  const baseClasses =
    'inline-flex items-center justify-center font-semibold rounded-control transition-colors duration-150 focus-ring cursor-pointer disabled:cursor-not-allowed disabled:bg-surface-elevated disabled:border-hairline disabled:text-ink-muted select-none';

  const sizeClasses = {
    sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
    md: 'min-h-11 px-4 py-2.5 text-sm',
    lg: 'min-h-12 px-5 py-3 text-sm sm:text-base',
  }[size];

  const variantClasses = {
    primary:
      'border border-transparent bg-cta text-cta-ink enabled:hover:bg-cta-hover',
    secondary:
      'bg-brand-soft text-accent enabled:hover:bg-surface-elevated border border-brand-border',
    outline:
      'bg-surface text-ink enabled:hover:bg-surface-elevated border border-hairline-strong',
    danger:
      'bg-danger-fill text-white enabled:hover:opacity-90 border border-risk-high-border',
    ghost:
      'bg-transparent text-ink-muted hover:text-ink hover:bg-surface-elevated',
  }[variant];

  return (
    <button
      type={type}
      className={`${baseClasses} ${sizeClasses} ${variantClasses} ${className}`}
      disabled={disabled}
      {...props}
    >
      {children}
    </button>
  );
};
