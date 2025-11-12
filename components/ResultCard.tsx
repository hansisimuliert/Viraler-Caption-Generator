import React, { useState, useEffect } from 'react';

interface ResultCardProps {
  title: string;
  content: string;
  step: string;
  isFinal?: boolean;
  onCopy?: (editedContent: string) => void;
}

const CopyIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const CheckIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
);

const ThumbsUpIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.085a2 2 0 00-1.736.97l-2.7 4.5m7-10H7a2 2 0 00-2 2v10a2 2 0 002 2h2.286l.9-1.5z" />
    </svg>
);

const ThumbsDownIcon: React.FC<{className?: string}> = ({className}) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className || "h-5 w-5"} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M10 14H5.236a2 2 0 01-1.789-2.894l3.5-7A2 2 0 018.738 3h4.017c.163 0 .326.02.485.06L17 4m-7 10v5a2 2 0 002 2h.085a2 2 0 001.736-.97l2.7-4.5M10 14h7a2 2 0 002-2V4a2 2 0 00-2-2h-2.286l-.9 1.5z" />
    </svg>
);

export const ResultCard: React.FC<ResultCardProps> = ({ title, content, step, isFinal = false, onCopy }) => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);
  const [editedContent, setEditedContent] = useState(content);

  useEffect(() => {
    setEditedContent(content);
  }, [content]);


  const handleCopy = () => {
    if (copied) return;
    navigator.clipboard.writeText(editedContent);
    setCopied(true);
    if (onCopy) {
      onCopy(editedContent);
    }
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={`p-6 rounded-2xl ${isFinal ? 'bg-gradient-to-br from-brand-dark to-brand-primary' : 'bg-base-300/50'}`}>
      <div className="flex justify-between items-start">
        <h3 className="text-xl font-bold flex items-center mb-4">
            <span className={`bg-brand-primary text-base-100 rounded-full h-8 w-8 flex items-center justify-center mr-3 font-mono`}>{step}</span>
            {title}
        </h3>
        <div className="flex items-center gap-2">
            <div className={`transition-all duration-300 ease-in-out ${copied ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-2 pointer-events-none'}`}>
                <span className="text-sm font-semibold text-green-400">Kopiert!</span>
            </div>
            <button
              onClick={handleCopy}
              className="bg-base-100/50 hover:bg-base-100 text-white font-bold p-2 rounded-full transition-colors duration-200"
              aria-label="In die Zwischenablage kopieren"
            >
              {copied ? <CheckIcon className="h-5 w-5 text-green-400"/> : <CopyIcon className="h-5 w-5 text-brand-light"/>}
            </button>
        </div>
      </div>
      <textarea
        value={editedContent}
        onChange={(e) => setEditedContent(e.target.value)}
        className="w-full h-40 bg-base-100 p-4 rounded-lg font-mono text-sm text-gray-300 border-2 border-transparent focus:border-brand-primary focus:ring-2 focus:ring-brand-primary transition-colors duration-200 resize-y"
        aria-label={title}
      />
      
      {isFinal && (
        <div className="mt-4 flex justify-end items-center gap-4">
          {feedback ? (
             <p className="text-sm text-brand-light transition-opacity duration-300">Danke für dein Feedback!</p>
          ) : (
             <p className="text-sm text-gray-400">Wie war das Ergebnis?</p>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => setFeedback('up')}
              disabled={!!feedback}
              className={`p-2 rounded-full transition-colors duration-200 ${
                feedback === 'up' 
                  ? 'bg-green-500/20 text-green-400' 
                  : 'text-gray-400 hover:bg-base-100/50 hover:text-green-400 disabled:cursor-not-allowed disabled:opacity-50'
              }`}
              aria-label="Gutes Ergebnis"
            >
              <ThumbsUpIcon className="h-5 w-5" />
            </button>
            <button
              onClick={() => setFeedback('down')}
              disabled={!!feedback}
              className={`p-2 rounded-full transition-colors duration-200 ${
                feedback === 'down' 
                  ? 'bg-red-500/20 text-red-400' 
                  : 'text-gray-400 hover:bg-base-100/50 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50'
              }`}
              aria-label="Schlechtes Ergebnis"
            >
              <ThumbsDownIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};