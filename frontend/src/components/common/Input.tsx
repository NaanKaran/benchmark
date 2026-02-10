import React from 'react';
import { colors, spacing, borderRadius, typography, transitions, shadows } from '../../styles/design-system';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  icon?: React.ReactNode;
  fullWidth?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  icon,
  fullWidth = false,
  style,
  ...props
}) => {
  const inputStyle: React.CSSProperties = {
    width: fullWidth ? '100%' : 'auto',
    padding: icon ? `${spacing[3]} ${spacing[4]} ${spacing[3]} ${spacing[10]}` : `${spacing[3]} ${spacing[4]}`,
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.sans,
    color: colors.text.primary,
    backgroundColor: colors.surface,
    border: `1px solid ${error ? colors.error[400] : colors.gray[300]}`,
    borderRadius: borderRadius.lg,
    outline: 'none',
    transition: transitions.normal,
    boxShadow: shadows.sm,
    ...style,
  };

  const containerStyle: React.CSSProperties = {
    width: fullWidth ? '100%' : 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: spacing[2],
  };

  const labelStyle: React.CSSProperties = {
    fontSize: typography.fontSize.sm,
    fontWeight: typography.fontWeight.medium,
    color: colors.text.primary,
    marginBottom: spacing[1],
  };

  const errorStyle: React.CSSProperties = {
    fontSize: typography.fontSize.sm,
    color: colors.error[600],
    marginTop: spacing[1],
  };

  const iconContainerStyle: React.CSSProperties = {
    position: 'relative',
    width: fullWidth ? '100%' : 'auto',
  };

  const iconStyle: React.CSSProperties = {
    position: 'absolute',
    left: spacing[3],
    top: '50%',
    transform: 'translateY(-50%)',
    color: colors.gray[400],
    pointerEvents: 'none',
  };

  return (
    <div style={containerStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <div style={iconContainerStyle}>
        {icon && <div style={iconStyle}>{icon}</div>}
        <input
          style={inputStyle}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = error ? colors.error[500] : colors.primary[500];
            e.currentTarget.style.boxShadow = `0 0 0 3px ${error ? colors.error[100] : colors.primary[100]}`;
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = error ? colors.error[400] : colors.gray[300];
            e.currentTarget.style.boxShadow = shadows.sm;
          }}
          {...props}
        />
      </div>
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  );
};
