import React from 'react';
import { colors, spacing, borderRadius, shadows, transitions, typography } from '../../styles/design-system';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'success' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
  icon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  icon,
  children,
  disabled,
  style,
  ...props
}) => {
  const variantStyles = {
    primary: {
      backgroundColor: colors.primary[600],
      color: colors.text.inverse,
      border: 'none',
      hover: {
        backgroundColor: colors.primary[700],
      },
    },
    secondary: {
      backgroundColor: colors.gray[100],
      color: colors.text.primary,
      border: `1px solid ${colors.gray[300]}`,
      hover: {
        backgroundColor: colors.gray[200],
      },
    },
    success: {
      backgroundColor: colors.success[600],
      color: colors.text.inverse,
      border: 'none',
      hover: {
        backgroundColor: colors.success[700],
      },
    },
    danger: {
      backgroundColor: colors.error[600],
      color: colors.text.inverse,
      border: 'none',
      hover: {
        backgroundColor: colors.error[700],
      },
    },
    ghost: {
      backgroundColor: 'transparent',
      color: colors.primary[600],
      border: 'none',
      hover: {
        backgroundColor: colors.primary[50],
      },
    },
  };

  const sizeStyles = {
    sm: {
      padding: `${spacing[2]} ${spacing[3]}`,
      fontSize: typography.fontSize.sm,
      height: '32px',
    },
    md: {
      padding: `${spacing[3]} ${spacing[4]}`,
      fontSize: typography.fontSize.base,
      height: '40px',
    },
    lg: {
      padding: `${spacing[4]} ${spacing[6]}`,
      fontSize: typography.fontSize.lg,
      height: '48px',
    },
  };

  const currentVariant = variantStyles[variant];
  const currentSize = sizeStyles[size];

  const buttonStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing[2],
    fontFamily: typography.fontFamily.sans,
    fontWeight: typography.fontWeight.medium,
    borderRadius: borderRadius.lg,
    cursor: disabled || loading ? 'not-allowed' : 'pointer',
    transition: transitions.normal,
    boxShadow: shadows.sm,
    width: fullWidth ? '100%' : 'auto',
    opacity: disabled || loading ? 0.6 : 1,
    ...currentVariant,
    ...currentSize,
    ...style,
  };

  return (
    <button
      style={buttonStyle}
      disabled={disabled || loading}
      onMouseEnter={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = currentVariant.hover.backgroundColor;
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = shadows.md;
        }
      }}
      onMouseLeave={(e) => {
        if (!disabled && !loading) {
          e.currentTarget.style.backgroundColor = currentVariant.backgroundColor;
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = shadows.sm;
        }
      }}
      {...props}
    >
      {loading && (
        <svg
          style={{ animation: 'spin 1s linear infinite', width: '16px', height: '16px' }}
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            style={{ opacity: 0.25 }}
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            style={{ opacity: 0.75 }}
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {!loading && icon && icon}
      {children}
    </button>
  );
};
