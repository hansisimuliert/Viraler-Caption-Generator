import React from 'react';

interface EditableResultCardProps {
  title: string;
  content: string;
  step: string;
  onChange: (newContent: string) => void;
  disabled: boolean;
}

export const EditableResultCard: React.FC<EditableResultCardProps> = ({ title, content, step, onChange, disabled }) => {
  return (
    <div className="p-6 rounded-2xl bg-base-300/50">
      <div className="flex justify-between items-start">
        <h3 className="text-xl font-bold flex items-center mb-4">
            <span className="bg-brand-primary text-base-100 rounded-full h-8 w-8 flex items-center justify-center mr-3 font-mono">{step}</span>
            {title}
        </h3>
      </div>
       <textarea
          value={content}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full h-28 p-4 bg-base-100 border-2 border-base-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors duration-200 resize-y text-base-content placeholder-gray-500 disabled:bg-base-300/50 disabled:cursor-not-allowed"
          placeholder="Hier können Sie die Prompt-Idee der KI anpassen..."
        />
    </div>
  );
};
