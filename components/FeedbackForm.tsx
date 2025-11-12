import React, { useState } from 'react';
import { Loader } from './Loader';

interface FeedbackFormProps {
  onFeedbackSubmit: (comment: string) => void;
}

export const FeedbackForm: React.FC<FeedbackFormProps> = ({ onFeedbackSubmit }) => {
  const [comment, setComment] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!comment.trim()) return;
    onFeedbackSubmit(comment);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="text-center p-6 bg-base-300/50 rounded-2xl">
        <p className="text-lg font-semibold text-green-400">Vielen Dank für dein Feedback!</p>
        <p className="text-gray-400">Deine Meinung hilft, diese App zu verbessern.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
        <h3 className="text-xl font-bold text-brand-secondary">Feedback für den Entwickler</h3>
        <p className="text-sm text-gray-400">
            Ist dir etwas aufgefallen? Hast du eine Idee für eine neue Funktion? Dein Feedback ist wertvoll!
        </p>
        <form onSubmit={handleSubmit} className="space-y-4">
            <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Deine Meinung ist uns wichtig! Was können wir verbessern?"
            className="w-full h-28 p-4 bg-base-100 border-2 border-base-300 rounded-lg focus:ring-2 focus:ring-brand-secondary focus:border-brand-secondary transition-colors duration-200 resize-y text-base-content placeholder-gray-500"
            />
            <button
            type="submit"
            disabled={!comment.trim()}
            className="w-full bg-brand-secondary hover:bg-brand-dark disabled:bg-base-300 disabled:cursor-not-allowed text-white font-bold py-3 px-6 rounded-lg text-md transition-colors duration-300 ease-in-out"
            >
            Feedback senden
            </button>
        </form>
    </div>
  );
};
