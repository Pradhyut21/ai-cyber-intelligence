import React from 'react';

interface LoadingSpinnerProps {
  message?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ message = 'Loading records...', className = '' }) => {
  return (
    <div className={`w-full p-6 bg-red-50/30 border border-red-100 rounded-xl space-y-4 animate-pulse ${className}`}>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-red-100/80 shrink-0"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-red-100/80 rounded w-1/3"></div>
          <div className="h-3 bg-red-100/50 rounded w-1/2"></div>
        </div>
      </div>
      <div className="space-y-2.5">
        <div className="h-3.5 bg-red-100/50 rounded w-full"></div>
        <div className="h-3.5 bg-red-100/50 rounded w-5/6"></div>
        <div className="h-3.5 bg-red-100/50 rounded w-4/5"></div>
      </div>
      {message && (
        <div className="text-[10px] font-bold text-red-650 uppercase tracking-wider text-center mt-2">
          {message}
        </div>
      )}
    </div>
  );
};
export default LoadingSpinner;
