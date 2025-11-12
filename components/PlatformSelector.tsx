
import React from 'react';
import { Platform } from '../types';

interface PlatformSelectorProps {
  value: Platform;
  onChange: (value: Platform) => void;
  disabled: boolean;
}

export const PlatformSelector: React.FC<PlatformSelectorProps> = ({ value, onChange, disabled }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as Platform)}
      disabled={disabled}
      className="w-full appearance-none bg-base-100 border-2 border-base-300 text-base-content py-3 px-4 pr-8 rounded-lg leading-tight focus:outline-none focus:bg-base-100 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary disabled:bg-base-300/50 disabled:cursor-not-allowed transition-colors"
    >
      {Object.values(Platform).map((platform) => (
        <option key={platform} value={platform}>
          {platform}
        </option>
      ))}
    </select>
    <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-400">
      <svg className="fill-current h-4 w-4" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">
        <path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
      </svg>
    </div>
  </div>
);
