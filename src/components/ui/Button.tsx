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
    'inline-flex items-center justify-center font-semibold rounded-control transition-all duration-150 focus-ring cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 select-none';

  const sizeClasses = {
    sm: 'min-h-[38px] px-3.5 py-1.5 text-xs',
    md: 'min-h-[42px] px-4.5 py-2.5 text-sm px-4',
    lg: 'min-h-[46px] px-6 py-3 text-sm sm:text-base',
  }[size];

  const variantClasses = {
    primary:
      'bg-brand text-white hover:bg-brand-hover border border-brand-border shadow-subtle active:scale-[0.98]',
    secondary:
      'bg-cyan-soft text-cyan hover:bg-brand-soft border border-cyan-border active:scale-[0.98]',
    outline:
      'bg-surface text-ink-secondary hover:text-ink hover:bg-surface-elevated border border-hairline-strong active:scale-[0.98]',
    danger:
      'bg-risk-high text-white hover:opacity-90 border border-risk-high-border shadow-subtle active:scale-[0.98]',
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
