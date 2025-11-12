
import React from 'react';
import { Loader } from './Loader';

interface VideoDescriptionInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  isAnalyzing: boolean;
}

export const VideoDescriptionInput: React.FC<VideoDescriptionInputProps> = ({ value, onChange, disabled, isAnalyzing }) => (
  <div className="relative">
    <textarea
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled || isAnalyzing}
      placeholder={isAnalyzing ? "Dein Video wird analysiert..." : "z.B., Ein Golden-Retriever-Welpe, der auf einem Holzboden ausrutscht, während er einen roten Ball jagt, und dabei überrascht und niedlich aussieht..."}
      className="w-full h-32 p-4 bg-base-100 border-2 border-base-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors duration-200 resize-none text-base-content placeholder-gray-500 disabled:bg-base-300/50 disabled:cursor-not-allowed"
    />
    {isAnalyzing && (
      <div className="absolute inset-0 bg-base-100/80 backdrop-blur-sm flex items-center justify-center rounded-lg">
        <Loader className="text-brand-primary" />
        <span className="ml-3 text-base-content font-medium">Video wird analysiert...</span>
      </div>
    )}
  </div>
);
