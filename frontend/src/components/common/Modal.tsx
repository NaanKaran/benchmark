import React from 'react';
import { colors, spacing, borderRadius, shadows, typography, zIndex } from '../../styles/design-system';
import { Button } from './Button';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmVariant?: 'primary' | 'danger' | 'success';
  isLoading?: boolean;
}

export const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = 'Confirm',
  cancelText = 'Cancel',
  confirmVariant = 'danger',
  isLoading = false,
}) => {
  if (!isOpen) return null;

  const backdropStyle: React.CSSProperties = {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: zIndex.modalBackdrop,
    animation: 'fadeIn 0.2s ease-in-out',
  };

  const modalStyle: React.CSSProperties = {
    backgroundColor: colors.surface,
    borderRadius: borderRadius['2xl'],
    padding: spacing[6],
    maxWidth: '480px',
    width: '90%',
    boxShadow: shadows['2xl'],
    zIndex: zIndex.modal,
    animation: 'slideUp 0.2s ease-in-out',
  };

  const titleStyle: React.CSSProperties = {
    marginBottom: spacing[4],
    fontSize: typography.fontSize['2xl'],
    fontWeight: typography.fontWeight.bold,
    color: colors.text.primary,
    fontFamily: typography.fontFamily.sans,
  };

  const messageStyle: React.CSSProperties = {
    marginBottom: spacing[6],
    fontSize: typography.fontSize.base,
    color: colors.text.secondary,
    lineHeight: typography.lineHeight.relaxed,
    fontFamily: typography.fontFamily.sans,
  };

  const buttonContainerStyle: React.CSSProperties = {
    display: 'flex',
    gap: spacing[3],
    justifyContent: 'flex-end',
  };

  return (
    <>
      <div style={backdropStyle} onClick={!isLoading ? onClose : undefined}>
        <div style={modalStyle} onClick={(e) => e.stopPropagation()}>
          <h2 style={titleStyle}>{title}</h2>
          <p style={messageStyle}>{message}</p>
          <div style={buttonContainerStyle}>
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
            >
              {cancelText}
            </Button>
            <Button
              variant={confirmVariant}
              onClick={onConfirm}
              loading={isLoading}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
      <style>
        {`
          @keyframes fadeIn {
            from {
              opacity: 0;
            }
            to {
              opacity: 1;
            }
          }

          @keyframes slideUp {
            from {
              opacity: 0;
              transform: translateY(20px);
            }
            to {
              opacity: 1;
              transform: translateY(0);
            }
          }

          @keyframes spin {
            from {
              transform: rotate(0deg);
            }
            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>
    </>
  );
};

export default Modal;
