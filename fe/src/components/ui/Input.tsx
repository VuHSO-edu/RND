import React, { useId } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  required?: boolean;
}

export const Input: React.FC<InputProps> = ({
  label,
  error,
  required,
  className,
  onBlur,
  disabled,
  id,
  ...props
}) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    if (e.target.value) {
      e.target.value = e.target.value.trim();
    }
    if (onBlur) {
      onBlur(e);
    }
  };

  return (
    <div className="flex flex-col gap-1.5 w-full text-left">
      {label && (
        <label
          htmlFor={inputId}
          className="text-[13px] font-sans font-bold text-heritage-inkDark flex items-center justify-between"
        >
          <span className="flex items-center gap-1">
            {label}
            {required && (
              <span className="text-heritage-danger font-bold" aria-hidden="true">
                *
              </span>
            )}
          </span>
        </label>
      )}
      <input
        id={inputId}
        aria-required={required}
        aria-invalid={!!error}
        aria-describedby={error ? errorId : undefined}
        className={twMerge(
          clsx(
            'w-full px-4 py-2.5 text-sm font-semibold font-sans rounded-lg border transition-[background-color,border-color,color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-heritage-red focus-visible:outline-offset-1',
            'text-heritage-indigo placeholder:text-heritage-subtext/70 bg-heritage-surfaceElevated hover:bg-heritage-paper border-heritage-border focus:border-heritage-indigo',
            disabled && 'bg-heritage-surfaceMuted text-heritage-subtext cursor-not-allowed border-heritage-border',
            error && 'border-heritage-danger focus:border-heritage-danger text-heritage-danger',
            className
          )
        )}
        disabled={disabled}
        onBlur={handleBlur}
        {...props}
      />
      {error && (
        <span id={errorId} role="alert" className="text-xs text-heritage-danger font-sans mt-0.5">
          {error}
        </span>
      )}
    </div>
  );
};
