import { TrackingEvent } from '../types';

const TRACKING_STORAGE_KEY = 'user_activity_tracking';

export const getEvents = (): TrackingEvent[] => {
    try {
        const eventsJson = localStorage.getItem(TRACKING_STORAGE_KEY);
        return eventsJson ? JSON.parse(eventsJson) : [];
    } catch (error) {
        console.error("Error retrieving events from localStorage:", error);
        return [];
    }
};

export const trackEvent = (event: string, details: Record<string, any> = {}): void => {
    try {
        const existingEvents = getEvents();
        const newEvent: TrackingEvent = {
            id: new Date().toISOString() + Math.random().toString(36).substr(2, 9),
            event,
            details,
            timestamp: new Date().toLocaleString('de-DE'),
        };
        const updatedEvents = [...existingEvents, newEvent];
        localStorage.setItem(TRACKING_STORAGE_KEY, JSON.stringify(updatedEvents));
    } catch (error) {
        console.error("Error saving event to localStorage:", error);
    }
};

export const clearEvents = (): void => {
    try {
        localStorage.removeItem(TRACKING_STORAGE_KEY);
    } catch (error) {
        console.error("Error clearing events from localStorage:", error);
    }
};
