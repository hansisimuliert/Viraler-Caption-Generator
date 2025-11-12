import React from 'react';

type InputMode = 'upload' | 'manual';

interface InputModeSelectorProps {
  mode: InputMode;
  onModeChange: (mode: InputMode) => void;
  disabled: boolean;
}

const VideoIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const PencilIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.5L15.232 5.232z" />
    </svg>
);


export const InputModeSelector: React.FC<InputModeSelectorProps> = ({ mode, onModeChange, disabled }) => {
  const baseClasses = 'flex-1 py-3 px-4 rounded-lg font-semibold transition-all duration-300 ease-in-out flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-base-200 focus:ring-brand-primary disabled:opacity-50 disabled:cursor-not-allowed';
  const activeClasses = 'bg-brand-primary text-white shadow-lg';
  const inactiveClasses = 'bg-base-100 text-gray-300 hover:bg-base-300/50';

  return (
    <div className="flex space-x-2 md:space-x-4 bg-base-100 p-1.5 rounded-xl">
      <button
        onClick={() => onModeChange('upload')}
        disabled={disabled}
        className={`${baseClasses} ${mode === 'upload' ? activeClasses : inactiveClasses}`}
        aria-pressed={mode === 'upload'}
      >
        <VideoIcon />
        Video hochladen
      </button>
      <button
        onClick={() => onModeChange('manual')}
        disabled={disabled}
        className={`${baseClasses} ${mode === 'manual' ? activeClasses : inactiveClasses}`}
        aria-pressed={mode === 'manual'}
      >
        <PencilIcon />
        Clip selbst beschreiben
      </button>
    </div>
  );
};
