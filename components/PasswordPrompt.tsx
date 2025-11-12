import React, { useState } from 'react';

interface PasswordPromptProps {
  onClose: () => void;
  onSubmit: (password: string) => void;
}

export const PasswordPrompt: React.FC<PasswordPromptProps> = ({ onClose, onSubmit }) => {
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) return;
    onSubmit(password);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-base-200 rounded-2xl p-6 md:p-8 w-full max-w-sm relative border-2 border-brand-secondary shadow-2xl" onClick={e => e.stopPropagation()}>
        <h2 className="text-2xl font-bold text-center mb-4 text-brand-light">Dashboard-Zugang</h2>
        <p className="text-center text-gray-400 mb-6">Bitte gib das Entwickler-Passwort ein.</p>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-base-100 border-2 border-base-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary transition-colors duration-200 p-3 text-base-content placeholder-gray-500"
              placeholder="Passwort"
              autoFocus
            />
            <button
              type="submit"
              disabled={!password.trim()}
              className="w-full bg-brand-primary hover:bg-brand-dark disabled:bg-base-300 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg text-md transition-all duration-300 ease-in-out transform hover:scale-105"
            >
              Bestätigen
            </button>
            <button
              type="button"
              onClick={onClose}
              className="w-full bg-transparent hover:bg-base-300/50 text-gray-400 font-bold py-2 px-6 rounded-lg text-md transition-colors duration-200"
            >
              Abbrechen
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};