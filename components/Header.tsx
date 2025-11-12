import React from 'react';

const NetworkIntelligenceIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 text-brand-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 21.75c-3.21 0-6.14-.86-8.5-2.3" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.5 19.45c-2.34-2.36-3.5-5.29-3.5-8.5" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2.25c3.21 0 6.14.86 8.5 2.3" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M20.5 19.45c2.34-2.36 3.5-5.29 3.5-8.5" />
    </svg>
);

interface HeaderProps {
    onIconClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onIconClick }) => (
    <header className="py-6">
      <div className="container mx-auto px-4 md:px-8 text-center">
        <div 
            onClick={onIconClick} 
            className="inline-flex justify-center items-center gap-4 mb-2 cursor-pointer"
            title="Klicken Sie hier für Entwickleroptionen"
        >
            <NetworkIntelligenceIcon />
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-brand-light via-white to-brand-secondary">
              Viraler Caption Generator
            </h1>
        </div>
        <p className="text-lg text-gray-400 max-w-2xl mx-auto">
          Verwandle deine Videoclips in virale Sensationen. Lade ein Video für eine KI-generierte Beschreibung hoch oder schreibe deine eigene. Lass dann unsere KI die perfekte Caption erstellen.
        </p>
      </div>
    </header>
);
