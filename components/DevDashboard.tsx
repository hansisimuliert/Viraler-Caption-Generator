import React, { useState, useEffect } from 'react';
import { Feedback, TrackingEvent } from '../types';
import { getFeedback, clearFeedback } from '../services/feedbackService';
import { getEvents, clearEvents } from '../services/trackingService';

interface DevDashboardProps {
  onClose: () => void;
}

export const DevDashboard: React.FC<DevDashboardProps> = ({ onClose }) => {
  const [feedback, setFeedback] = useState<Feedback[]>([]);
  const [events, setEvents] = useState<TrackingEvent[]>([]);

  useEffect(() => {
    setFeedback(getFeedback());
    setEvents(getEvents());
  }, []);

  const handleClearFeedback = () => {
    clearFeedback();
    setFeedback([]);
  };

  const handleClearEvents = () => {
    clearEvents();
    setEvents([]);
  };
  
  const handleClearAll = () => {
    handleClearFeedback();
    handleClearEvents();
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-base-200 rounded-2xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto relative border-2 border-brand-secondary" onClick={e => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl leading-none">&times;</button>
        <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-brand-secondary">Entwickler-Dashboard</h2>
            <button onClick={handleClearAll} className="bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-sm">
                Alles löschen
            </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Feedback Section */}
          <section>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-semibold">Entwickler-Feedback</h3>
              <button onClick={handleClearFeedback} className="border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1 px-2 text-xs rounded">Feedback löschen</button>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto bg-base-100 p-3 rounded-lg">
              {feedback.length > 0 ? (
                feedback.slice().reverse().map(item => (
                  <div key={item.id} className="bg-base-300 p-3 rounded">
                    <p className="text-sm text-gray-300">{item.comment}</p>
                    <p className="text-xs text-gray-500 text-right mt-1">{item.timestamp}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm p-4 text-center">Kein Feedback vorhanden.</p>
              )}
            </div>
          </section>

          {/* Tracking Events Section */}
          <section>
            <div className="flex justify-between items-center mb-2">
              <h3 className="text-lg font-semibold">Tracking-Events</h3>
              <button onClick={handleClearEvents} className="border border-red-600 text-red-600 hover:bg-red-600 hover:text-white py-1 px-2 text-xs rounded">Events löschen</button>
            </div>
            <div className="space-y-2 max-h-96 overflow-y-auto bg-base-100 p-3 rounded-lg">
              {events.length > 0 ? (
                events.slice().reverse().map(event => (
                  <div key={event.id} className="bg-base-300 p-3 rounded">
                    <p className="text-sm font-semibold text-brand-light">{event.event}</p>
                    {Object.keys(event.details).length > 0 && (
                        <pre className="text-xs text-gray-400 whitespace-pre-wrap break-all bg-black/20 p-2 rounded mt-1">{JSON.stringify(event.details, null, 2)}</pre>
                    )}
                    <p className="text-xs text-gray-500 text-right mt-1">{event.timestamp}</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm p-4 text-center">Keine Events vorhanden.</p>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};
