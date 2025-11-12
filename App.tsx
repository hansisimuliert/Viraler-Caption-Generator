import React, { useState, useCallback, useEffect, useRef } from 'react';

// Component Imports
import { Header } from './components/Header';
import { InputModeSelector } from './components/InputModeSelector';
import { VideoUploader } from './components/VideoUploader';
import { VideoDescriptionInput } from './components/VideoDescriptionInput';
import { PlatformSelector } from './components/PlatformSelector';
import { HashtagInput } from './components/HashtagInput';
import { ResultCard } from './components/ResultCard';
import { EditableResultCard } from './components/EditableResultCard';
import { FeedbackForm } from './components/FeedbackForm';
import { DevDashboard } from './components/DevDashboard';
import { Loader } from './components/Loader';
import { PasswordPrompt } from './components/PasswordPrompt';


// Service Imports
import * as geminiService from './services/geminiService';
import { saveFeedback } from './services/feedbackService';
import { trackEvent } from './services/trackingService';

// Type Imports
import { Platform, CaptionVariation } from './types';

type InputMode = 'upload' | 'manual';

const App: React.FC = () => {
    // === STATE MANAGEMENT ===
    // Input State
    const [inputMode, setInputMode] = useState<InputMode>('upload');
    const [videoFile, setVideoFile] = useState<File | null>(null);
    const videoFileRef = useRef<File | null>(null);
    const [videoDescription, setVideoDescription] = useState('');
    const [platform, setPlatform] = useState<Platform>(Platform.TikTok);
    const [requiredHashtags, setRequiredHashtags] = useState<string[]>([]);
    
    // UI/Flow State
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [isGenerating, setIsGenerating] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [showDevDashboard, setShowDevDashboard] = useState(false);
    const [showPasswordPrompt, setShowPasswordPrompt] = useState(false);


    // Results State
    const [promptIdea, setPromptIdea] = useState('');
    const [captionVariations, setCaptionVariations] = useState<CaptionVariation[]>([]);

    // === EFFECTS ===
    useEffect(() => {
        videoFileRef.current = videoFile;
    }, [videoFile]);

    useEffect(() => {
        trackEvent('app_loaded');
    }, []);

    // === HANDLERS ===
    const handleVideoSelect = useCallback((file: File) => {
        trackEvent('video_selected', { name: file.name, size: file.size, type: file.type });
        setVideoFile(file);
        setVideoDescription('');
        setPromptIdea('');
        setCaptionVariations([]);
        setError(null);
        
        setIsAnalyzing(true);
        geminiService.analyzeVideo(file)
            .then(description => {
                setVideoDescription(description);
                trackEvent('video_analysis_success');
            })
            .catch(err => {
                console.error(err);
                setError(err.message || 'Die Videoanalyse ist fehlgeschlagen.');
                trackEvent('video_analysis_failed', { error: err.message });
            })
            .finally(() => {
                setIsAnalyzing(false);
            });
    }, []);

    const handleDescriptionEdit = (newDescription: string) => {
        setVideoDescription(newDescription);
        // Clear subsequent results if description changes
        if(promptIdea) setPromptIdea('');
        if(captionVariations.length > 0) setCaptionVariations([]);
    };

    const handleGenerate = async () => {
        if (!videoDescription.trim()) {
            setError('Bitte geben Sie eine Beschreibung ein oder laden Sie ein Video hoch.');
            return;
        }
        setError(null);
        setIsGenerating(true);
        setPromptIdea('');
        setCaptionVariations([]);

        try {
            // Step 1: Generate Prompt Idea
            trackEvent('generation_started', { platform, num_hashtags: requiredHashtags.length });
            const idea = await geminiService.generatePromptIdea(videoDescription, platform);
            setPromptIdea(idea);
            trackEvent('prompt_idea_generated');

            // Step 2: Generate Captions
            const captions = await geminiService.generateCaption(idea, platform, requiredHashtags);
            setCaptionVariations(captions);
            trackEvent('captions_generated', { count: captions.length });

        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Ein Fehler ist aufgetreten. Bitte versuchen Sie es erneut.');
            trackEvent('generation_failed', { error: err.message });
        } finally {
            setIsGenerating(false);
        }
    };
    
    const handlePromptIdeaEdit = (newIdea: string) => {
        setPromptIdea(newIdea);
        // Clear subsequent results if idea changes
        if(captionVariations.length > 0) setCaptionVariations([]);
    };

    const handleRegenerateCaptions = async () => {
        if (!promptIdea.trim()) {
            setError('Die Prompt-Idee darf nicht leer sein, um Captions neu zu generieren.');
            return;
        }
        setError(null);
        setIsGenerating(true);
        setCaptionVariations([]);
        
        try {
            trackEvent('captions_regenerated', { platform });
            const captions = await geminiService.generateCaption(promptIdea, platform, requiredHashtags);
            setCaptionVariations(captions);
            trackEvent('captions_generated', { count: captions.length });
        } catch (err: any)
        {
            console.error(err);
            setError(err.message || 'Die Neugenerierung der Captions ist fehlgeschlagen.');
            trackEvent('generation_failed', { error: err.message, step: 'regenerate_captions' });
        } finally {
            setIsGenerating(false);
        }
    };

    const handleFeedbackSubmit = (comment: string) => {
        saveFeedback(comment);
        trackEvent('developer_feedback_submitted');
    };
    
    const handleCaptionCopy = (copiedCaption: CaptionVariation) => {
        trackEvent('caption_copied', { caption_length: copiedCaption.caption.length, hashtags: copiedCaption.hashtags });
        // Send feedback in background
        geminiService.sendCaptionFeedback(promptIdea, platform, requiredHashtags, copiedCaption);
    };

    // Send feedback if description was manually corrected
    const handleDescriptionBlur = () => {
      if (inputMode === 'upload' && videoFileRef.current) {
        geminiService.sendVideoAnalysisFeedback(videoFileRef.current, videoDescription);
        trackEvent('video_description_corrected');
      }
    };

    const handleCreatorAccessRequest = () => {
        setShowPasswordPrompt(true);
    };

    const handlePasswordSubmit = (password: string) => {
        if (password === "Hansisimuliert") {
            setShowDevDashboard(true);
            trackEvent('dev_dashboard_accessed');
        } else {
            alert("Falsches Passwort.");
            trackEvent('dev_dashboard_access_failed');
        }
        setShowPasswordPrompt(false);
    };

    const isGenerateDisabled = isAnalyzing || isGenerating || (inputMode === 'manual' && !videoDescription.trim());

    return (
        <div className="bg-base-300 min-h-screen text-base-content font-sans flex flex-col">
            <Header onIconClick={handleCreatorAccessRequest} />
            
            <main className="container mx-auto px-4 md:px-8 pb-16 flex-grow">
                <div className="max-w-3xl mx-auto space-y-8">
                
                    {/* Step 1: Input */}
                    <section className="p-6 md:p-8 bg-base-200 rounded-2xl shadow-lg space-y-6">
                        <InputModeSelector mode={inputMode} onModeChange={setInputMode} disabled={isAnalyzing || isGenerating} />
                        
                        {inputMode === 'upload' && <VideoUploader onVideoSelect={handleVideoSelect} disabled={isAnalyzing || isGenerating} />}
                        
                        <div onBlur={handleDescriptionBlur}>
                           <VideoDescriptionInput value={videoDescription} onChange={handleDescriptionEdit} disabled={isGenerating} isAnalyzing={isAnalyzing} />
                        </div>
                    </section>
                    
                    {/* Step 2: Configuration */}
                    <section className="p-6 md:p-8 bg-base-200 rounded-2xl shadow-lg space-y-6">
                        <div>
                           <label className="block text-lg font-semibold mb-2">Zielplattform</label>
                           <PlatformSelector value={platform} onChange={setPlatform} disabled={isGenerating} />
                        </div>
                        <div>
                           <label className="block text-lg font-semibold mb-2">
                                Erforderliche Hashtags <span className="text-sm font-normal text-gray-400">(optional)</span>
                           </label>
                           <HashtagInput hashtags={requiredHashtags} setHashtags={setRequiredHashtags} disabled={isGenerating} />
                        </div>
                    </section>
                    
                    {/* Step 3: Generate Button & Error Display */}
                    <section>
                       <button onClick={handleGenerate} disabled={isGenerateDisabled} className="w-full bg-brand-primary hover:bg-brand-dark disabled:bg-base-300 disabled:cursor-not-allowed text-white font-bold py-4 px-6 rounded-lg text-lg transition-all duration-300 ease-in-out transform hover:scale-105 disabled:scale-100 flex items-center justify-center shadow-lg">
                           {isGenerating ? <><Loader /> <span className="ml-3">Generiere...</span></> : 'Virale Caption erstellen'}
                       </button>
                       {error && <p className="text-red-400 text-center mt-4 bg-red-500/10 p-3 rounded-lg">{error}</p>}
                    </section>
                    
                    {/* Results */}
                    {isGenerating && !promptIdea && (
                        <div className="flex justify-center items-center p-8 bg-base-200 rounded-2xl shadow-lg">
                            <Loader className="text-brand-primary h-8 w-8" />
                            <p className="ml-4 text-lg">Erstelle eine kreative Strategie...</p>
                        </div>
                    )}
                    
                    {promptIdea && (
                        <section className="space-y-6">
                            <EditableResultCard 
                                step="A"
                                title="Kreatives Briefing (Prompt-Idee)"
                                content={promptIdea}
                                onChange={handlePromptIdeaEdit}
                                disabled={isGenerating}
                            />
                            
                            {isGenerating && captionVariations.length === 0 && (
                                <div className="flex justify-center items-center p-8 bg-base-200 rounded-2xl shadow-lg">
                                    <Loader className="text-brand-primary h-8 w-8" />
                                    <p className="ml-4 text-lg">Schreibe die perfekten Captions...</p>
                                </div>
                            )}

                            {captionVariations.length > 0 && (
                                <div className="space-y-4">
                                  <div className="flex justify-between items-center">
                                      <h2 className="text-2xl font-bold">Deine viralen Captions</h2>
                                      <button onClick={handleRegenerateCaptions} disabled={isGenerating} className="bg-brand-secondary hover:bg-brand-dark text-white font-bold py-1 px-3 rounded text-sm disabled:cursor-not-allowed flex items-center">
                                        {isGenerating ? <Loader/> : 'Neu generieren'}
                                      </button>
                                  </div>
                                  {captionVariations.map((variation, index) => (
                                      <ResultCard
                                          key={index}
                                          step={`${index + 1}`}
                                          title={`Caption-Variation ${index + 1}`}
                                          content={`${variation.caption}\n\n${variation.hashtags}`}
                                          isFinal={true}
                                          onCopy={(editedContent) => {
                                            const parts = editedContent.split('\n\n');
                                            const caption = parts[0];
                                            const hashtags = parts.length > 1 ? parts.slice(1).join('\n\n') : '';
                                            handleCaptionCopy({ caption, hashtags });
                                          }}
                                      />
                                  ))}
                                </div>
                            )}
                        </section>
                    )}
                    
                    {/* Feedback Form */}
                    {captionVariations.length > 0 && (
                        <section className="p-6 md:p-8 bg-base-200 rounded-2xl shadow-lg">
                            <FeedbackForm onFeedbackSubmit={handleFeedbackSubmit} />
                        </section>
                    )}
                </div>
            </main>
            
            <footer className="text-center py-6 px-4">
                <button
                    onClick={handleCreatorAccessRequest}
                    className="text-sm text-gray-500 hover:text-brand-light transition-colors duration-200"
                >
                    Creator
                </button>
            </footer>

            {showPasswordPrompt && (
                <PasswordPrompt
                    onClose={() => setShowPasswordPrompt(false)}
                    onSubmit={handlePasswordSubmit}
                />
            )}
            {showDevDashboard && <DevDashboard onClose={() => setShowDevDashboard(false)} />}
        </div>
    );
};

export default App;