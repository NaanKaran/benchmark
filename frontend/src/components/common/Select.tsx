import React from 'react';
import { colors, spacing, borderRadius, typography, transitions, shadows } from '../../styles/design-system';

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  fullWidth?: boolean;
  options: { value: string; label: string }[];
}

export const Select: React.FC<SelectProps> = ({
  label,
  error,
  fullWidth = false,
  options,
  style,
  ...props
}) => {
  const selectStyle: React.CSSProperties = {
    width: fullWidth ? '100%' : 'auto',
    padding: `${spacing[3]} ${spacing[10]} ${spacing[3]} ${spacing[4]}`,
    fontSize: typography.fontSize.base,
    fontFamily: typography.fontFamily.sans,
    color: colors.text.primary,
    backgroundColor: colors.surface,
    border: `1px solid ${error ? colors.error[400] : colors.gray[300]}`,
    borderRadius: borderRadius.lg,
    outline: 'none',
    transition: transitions.normal,
    boxShadow: shadows.sm,
    appearance: 'none',
    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3E%3Cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3E%3C/svg%3E")`,
    backgroundPosition: `right ${spacing[3]} center`,
    backgroundRepeat: 'no-repeat',
    backgroundSize: '1.5em 1.5em',
    cursor: 'pointer',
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

  return (
    <div style={containerStyle}>
      {label && <label style={labelStyle}>{label}</label>}
      <select
        style={selectStyle}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = error ? colors.error[500] : colors.primary[500];
          e.currentTarget.style.boxShadow = `0 0 0 3px ${error ? colors.error[100] : colors.primary[100]}`;
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = error ? colors.error[400] : colors.gray[300];
          e.currentTarget.style.boxShadow = shadows.sm;
        }}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error && <span style={errorStyle}>{error}</span>}
    </div>
  );
};
