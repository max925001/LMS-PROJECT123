// src/components/LoadingSpinner.jsx
import React from 'react';

const LoadingSpinner = ({
  size = 'medium',          // small | medium | large
  message = 'Loading...',
  fullScreen = false,       // true for overlay over entire page/screen
  className = '',
}) => {
  const sizeClasses = {
    small: 'h-8 w-8 border-4',
    medium: 'h-12 w-12 border-4',
    large: 'h-16 w-16 border-5',
  }[size] || 'h-12 w-12 border-4';

  if (fullScreen) {
    return (
      <div className="fixed inset-0 bg-gray-900/70 flex flex-col items-center justify-center z-50">
        <div
          className={`${sizeClasses} animate-spin rounded-full border-t-4 border-t-yellow-500 border-gray-600`}
        />
        {message && (
          <p className="mt-6 text-lg font-semibold text-yellow-500">
            {message}
          </p>
        )}
      </div>
    );
  }

  // Inline / non-fullscreen version
  return (
    <div className={`flex flex-col items-center justify-center ${className}`}>
      <div
        className={`${sizeClasses} animate-spin rounded-full border-t-4 border-t-yellow-500 border-gray-600`}
      />
      {message && (
        <p className="mt-3 text-gray-400 font-medium">{message}</p>
      )}
    </div>
  );
};

export default LoadingSpinner;