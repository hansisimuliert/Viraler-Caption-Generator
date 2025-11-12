
import React, { useState, useCallback, useRef } from 'react';

interface VideoUploaderProps {
  onVideoSelect: (file: File) => void;
  disabled: boolean;
}

const UploadIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
    </svg>
);

const VideoIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
);

const ShieldCheckIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 20.944A12.02 12.02 0 0012 22a12.02 12.02 0 009-1.056c.343-.344.652-.72.933-1.116A11.955 11.955 0 0112 2.944a11.955 11.955 0 018.618 3.04z" />
    </svg>
);


export const VideoUploader: React.FC<VideoUploaderProps> = ({ onVideoSelect, disabled }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFile = useCallback((file: File | null) => {
    if (file && file.type.startsWith('video/')) {
      setFileName(file.name);
      onVideoSelect(file);
    } else {
        setFileName(null);
    }
  }, [onVideoSelect]);

  const handleDragEnter = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (disabled) return;

    const files = e.dataTransfer.files;
    if (files && files.length > 0) {
      handleFile(files[0]);
    }
  };

  const handleClick = () => {
      if(!disabled) {
          inputRef.current?.click();
      }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (files && files.length > 0) {
          handleFile(files[0]);
      }
      // Reset input value to allow re-uploading the same file
      e.target.value = '';
  }

  const baseClasses = "flex flex-col items-center justify-center w-full h-48 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300";
  const idleClasses = "border-base-300 bg-base-100 hover:bg-base-200/50";
  const draggingClasses = "border-brand-primary bg-brand-primary/10";
  const disabledClasses = "bg-base-300/50 cursor-not-allowed border-base-300";

  return (
    <div>
      <div 
        onClick={handleClick}
        onDragEnter={handleDragEnter}
        onDragLeave={handleDragLeave}
        onDragOver={handleDragOver}
        onDrop={handleDrop}
        className={`${baseClasses} ${disabled ? disabledClasses : isDragging ? draggingClasses : idleClasses}`}
      >
        <input ref={inputRef} type="file" accept="video/*" className="hidden" onChange={handleFileChange} disabled={disabled} />
        
        <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
          {fileName ? (
              <>
                  <VideoIcon />
                  <p className="mt-4 mb-2 text-sm text-gray-300 font-semibold">{fileName}</p>
                  <p className="text-xs text-gray-500">Andere Datei ablegen oder klicken, um zu ersetzen</p>
              </>
          ) : (
              <>
                  <UploadIcon />
                  <p className="mb-2 text-sm text-gray-400"><span className="font-semibold">Klicke zum Hochladen</span> oder ziehe die Datei hierher</p>
                  <p className="text-xs text-gray-500">MP4, MOV, WEBM, etc.</p>
              </>
          )}
        </div>
      </div>
      <div className="flex items-center justify-center mt-2 text-xs text-gray-500">
        <ShieldCheckIcon />
        <span>Datenschutz-Garantie: Dein Video wird lokal im Browser verarbeitet und niemals auf einen Server hochgeladen.</span>
      </div>
    </div>
  );
};
