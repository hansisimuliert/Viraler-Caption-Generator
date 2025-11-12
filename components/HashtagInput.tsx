import React, { useState } from 'react';

const PlusIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
    </svg>
);

const XIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
);

interface HashtagInputProps {
    hashtags: string[];
    setHashtags: (hashtags: string[]) => void;
    disabled: boolean;
}

export const HashtagInput: React.FC<HashtagInputProps> = ({ hashtags, setHashtags, disabled }) => {
    const [inputValue, setInputValue] = useState('');

    const cleanTag = (tag: string) => tag.replace(/#/g, '').trim();

    const handleAddHashtag = () => {
        const cleanedTag = cleanTag(inputValue);
        if (cleanedTag && !hashtags.includes(cleanedTag)) {
            setHashtags([...hashtags, cleanedTag]);
        }
        setInputValue('');
    };

    const handleRemoveHashtag = (tagToRemove: string) => {
        setHashtags(hashtags.filter(tag => tag !== tagToRemove));
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            handleAddHashtag();
        }
    };

    return (
        <div className="space-y-4">
            <div className="flex gap-2">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={handleKeyDown}
                    disabled={disabled}
                    placeholder="z.B. Nachhaltigkeit"
                    className="flex-grow bg-base-100 border-2 border-base-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors duration-200 p-3 text-base-content placeholder-gray-500 disabled:bg-base-300/50 disabled:cursor-not-allowed"
                />
                <button
                    onClick={handleAddHashtag}
                    disabled={disabled || !inputValue.trim()}
                    className="bg-brand-secondary hover:bg-brand-dark disabled:bg-base-300 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-colors duration-300 flex items-center justify-center"
                    aria-label="Hashtag hinzufügen"
                >
                   <PlusIcon />
                </button>
            </div>
            <div className="flex flex-wrap gap-2 min-h-[2.5rem]">
                {hashtags.map(tag => (
                    <div key={tag} className="flex items-center gap-2 bg-brand-primary/50 text-brand-light text-sm font-medium px-3 py-1 rounded-full">
                        <span>#{tag}</span>
                        <button
                            onClick={() => handleRemoveHashtag(tag)}
                            disabled={disabled}
                            className="text-brand-light hover:text-white disabled:cursor-not-allowed"
                            aria-label={`Hashtag ${tag} entfernen`}
                        >
                            <XIcon />
                        </button>
                    </div>
                ))}
            </div>
        </div>
    );
};