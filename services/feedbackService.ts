import { Feedback } from '../types';

const FEEDBACK_STORAGE_KEY = 'developer_feedback';

export const getFeedback = (): Feedback[] => {
    try {
        const feedbackJson = localStorage.getItem(FEEDBACK_STORAGE_KEY);
        return feedbackJson ? JSON.parse(feedbackJson) : [];
    } catch (error) {
        console.error("Fehler beim Abrufen des Feedbacks aus dem localStorage:", error);
        return [];
    }
};

export const saveFeedback = (comment: string): void => {
    try {
        const existingFeedback = getFeedback();
        const newFeedback: Feedback = {
            id: new Date().toISOString() + Math.random().toString(36).substr(2, 9),
            comment,
            timestamp: new Date().toLocaleString('de-DE'),
        };
        const updatedFeedback = [...existingFeedback, newFeedback];
        localStorage.setItem(FEEDBACK_STORAGE_KEY, JSON.stringify(updatedFeedback));
    } catch (error) {
        console.error("Fehler beim Speichern des Feedbacks im localStorage:", error);
    }
};

export const clearFeedback = (): void => {
    try {
        localStorage.removeItem(FEEDBACK_STORAGE_KEY);
    } catch (error) {
        console.error("Fehler beim Löschen des Feedbacks aus dem localStorage:", error);
    }
};
