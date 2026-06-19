import React from 'react';
import { Database } from 'lucide-react';

interface EmptyStateProps {
  title?: string;
  description?: string;
  icon?: 'search' | 'database';
  actionButton?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ 
  title = 'No records found matching your criteria', 
  description = 'Try adjusting your filters or search terms', 
  icon = 'search',
  actionButton
}) => {
  return (
    <div className="flex flex-col items-center justify-center text-center p-12 border border-dashed border-neutral-300 rounded-2xl bg-neutral-50/50 w-full col-span-full">
      <div className="w-16 h-16 rounded-full bg-neutral-100 flex items-center justify-center mb-4 text-neutral-400 shadow-sm border border-neutral-200">
        {icon === 'database' ? (
          <Database className="w-6 h-6 text-neutral-500" />
        ) : (
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="w-8 h-8 text-[#C8102E] stroke-current fill-none" 
            viewBox="0 0 24 24" 
            strokeWidth="1.5" 
            strokeLinecap="round" 
            strokeLinejoin="round"
          >
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
        )}
      </div>
      <h3 className="text-sm font-bold text-neutral-800 mb-1 select-none font-sans">
        {title}
      </h3>
      <p className="text-xs text-neutral-500 max-w-xs leading-relaxed mb-4 font-semibold select-none font-sans">
        {description}
      </p>
      {actionButton}
    </div>
  );
};
export default EmptyState;
