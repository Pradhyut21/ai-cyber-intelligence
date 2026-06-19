import React, { useState, useEffect, useRef } from 'react';
import { Search, X } from 'lucide-react';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export const SearchBar: React.FC<SearchBarProps> = ({ 
  value, 
  onChange, 
  placeholder = 'Search...', 
  className = '' 
}) => {
  const [localValue, setLocalValue] = useState(value);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setLocalValue(value);
  }, [value]);

  const handleTextChange = (text: string) => {
    setLocalValue(text);
    if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current);
    
    debounceTimerRef.current = setTimeout(() => {
      onChange(text);
    }, 300); // 300ms debounce
  };

  const handleClear = () => {
    setLocalValue('');
    onChange('');
  };

  return (
    <div className={`relative flex items-center ${className}`}>
      <input
        type="text"
        value={localValue}
        onChange={(e) => handleTextChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-9 py-2 bg-white text-sm border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C8102E] focus:border-[#C8102E] transition"
      />
      <Search className="absolute left-3 w-4 h-4 text-neutral-400" />
      {localValue && (
        <button 
          onClick={handleClear}
          className="absolute right-3 p-0.5 rounded-full hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
};
export default SearchBar;
