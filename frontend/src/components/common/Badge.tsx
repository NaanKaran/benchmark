import React from 'react';
import { colors, spacing, borderRadius, typography } from '../../styles/design-system';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'success' | 'warning' | 'error' | 'info' | 'neutral';
  size?: 'sm' | 'md' | 'lg';
  style?: React.CSSProperties;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'neutral',
  size = 'md',
  style,
}) => {
  const variantStyles = {
    success: {
      backgroundColor: colors.success[100],
      color: colors.success[800],
      border: `1px solid ${colors.success[200]}`,
    },
    warning: {
      backgroundColor: colors.warning[100],
      color: colors.warning[800],
      border: `1px solid ${colors.warning[200]}`,
    },
    error: {
      backgroundColor: colors.error[100],
      color: colors.error[800],
      border: `1px solid ${colors.error[200]}`,
    },
    info: {
      backgroundColor: colors.primary[100],
      color: colors.primary[800],
      border: `1px solid ${colors.primary[200]}`,
    },
    neutral: {
      backgroundColor: colors.gray[100],
      color: colors.gray[800],
      border: `1px solid ${colors.gray[200]}`,
    },
  };

  const sizeStyles = {
    sm: {
      padding: `${spacing[1]} ${spacing[2]}`,
      fontSize: typography.fontSize.xs,
    },
    md: {
      padding: `${spacing[1]} ${spacing[3]}`,
      fontSize: typography.fontSize.sm,
    },
    lg: {
      padding: `${spacing[2]} ${spacing[4]}`,
      fontSize: typography.fontSize.base,
    },
  };

  const badgeStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    fontFamily: typography.fontFamily.sans,
    fontWeight: typography.fontWeight.medium,
    borderRadius: borderRadius.full,
    whiteSpace: 'nowrap',
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...style,
  };

  return <span style={badgeStyle}>{children}</span>;
};
