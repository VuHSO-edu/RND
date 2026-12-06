import React from 'react';
import { HeritageModal } from './HeritageModal';

interface CustomModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  isDirty?: boolean;
  children: React.ReactNode;
}

export const CustomModal: React.FC<CustomModalProps> = ({
  isOpen,
  onClose,
  title = 'BHTT',
  isDirty = false,
  children,
}) => {
  return (
    <HeritageModal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      isDirty={isDirty}
      maxWidth="2xl"
      showFooter={false}
    >
      {children}
    </HeritageModal>
  );
};
