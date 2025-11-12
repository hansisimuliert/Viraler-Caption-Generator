import { GoogleGenAI, Type } from "@google/genai";
// Fix: Corrected import path for types
import { Platform, CaptionVariation } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable is not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const getPromptIdeaSystemInstruction = (platform: Platform, description: string) => `
Du bist ein erfahrener Video Creator und Analyst. Deine Aufgabe ist es, den folgenden Videoclip-Inhalt zu analysieren und ein kreatives Briefing (eine PROMPT-IDEE) für deinen Kollegen, einen Social Media Spezialisten, zu erstellen. Dieses Briefing wird ihm helfen, die perfekte virale Caption zu schreiben.

**Analyse des Clips:**
"${description}"

**Zielplattform:**
${platform}

**Anweisungen:**
Basierend auf dem Inhalt des Clips und der Zielplattform, erstelle ein kurzes, handlungsorientiertes Briefing (Prompt-Idee). Dieses Briefing soll den Social Media Spezialisten anleiten, eine Caption zu schreiben, die sehr ansprechend ist, zum Teilen anregt und das Potenzial hat, viral zu gehen. Konzentriere dich auf einen bestimmten Blickwinkel, eine Emotion oder einen Call-to-Action, der bei der Zielgruppe von ${platform} Anklang findet. Schreibe nicht die endgültige Caption selbst, sondern nur das Briefing für deinen Kollegen. Die gesamte Ausgabe muss auf Deutsch sein.
`;

const getCaptionSystemInstruction = (platform: Platform, requiredHashtags: string[] = []) => {
    let instruction = `
Du bist ein Social Media Spezialist und arbeitest mit einem Video Creator zusammen. Du hast gerade ein kreatives Briefing (eine Prompt-Idee) von ihm erhalten. Deine Aufgabe ist es, basierend auf diesem Briefing DREI UNTERSCHIEDLICHE, PERFEKTE Captions zu erstellen.

**Zielplattform:** ${platform}

**Deine Aufgabe:**
Schreibe DREI einzigartige, fesselnde, energiegeladene und sehr ansprechende Caption-Variationen. Jede Caption muss speziell auf das Publikum und den Algorithmus von ${platform} zugeschnitten sein. Gib deine Antwort zwingend im JSON-Format zurück, das dem bereitgestellten Schema entspricht.

**Anforderungen für JEDE Caption-Variation:**
1.  **Starker Einstieg (Hook):** Beginne mit einem Satz, der sofort die Aufmerksamkeit fesselt.
2.  **Fesselnder Hauptteil:** Halte ihn kurz, aber wirkungsvoll. Nutze Storytelling oder stelle eine Frage, um eine Konversation anzustoßen.
3.  **Handlungsaufforderung (CTA):** Ermutige die Nutzer zum Kommentieren, Liken, Teilen oder Folgen.
4.  **Hashtags:** Füge eine gut recherchierte Auswahl von 5-10 relevanten, reichweitenstarken Hashtags hinzu. Mische beliebte mit Nischen-Hashtags.
5.  **Ton:** Passe dich der Atmosphäre der Plattform an. Sei authentisch, nahbar und verwende Emojis angemessen.
`;

    if (requiredHashtags.length > 0) {
        const requiredTagsString = requiredHashtags.map(tag => `#${tag}`).join(' ');
        instruction += `
**Zwingend erforderliche Hashtags:** Dein Kollege hat darauf hingewiesen, dass die folgenden Hashtags exakt so in der Hashtag-Liste JEDER Variation enthalten sein MÜSSEN, zusätzlich zu denen, die du selbst generierst: ${requiredTagsString}
`;
    }

    instruction += `
Gib nicht die "Prompt-Idee" in deiner endgültigen Antwort aus. Gib nur das JSON-Array mit den drei Caption-Variationen aus. Die gesamte Ausgabe muss auf Deutsch sein.
`;
    return instruction;
};


const extractFramesFromVideo = (videoFile: File, framesPerSecond: number = 1, maxFrames: number = 8): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    const frames: string[] = [];
    
    if (!context) {
      return reject(new Error("Konnte keinen Canvas-Kontext erstellen"));
    }

    video.preload = 'metadata';
    video.muted = true;
    video.playsInline = true;
    video.src = URL.createObjectURL(videoFile);

    video.onloadedmetadata = () => {
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const duration = video.duration;
      const interval = duration / maxFrames;
      let currentTime = 0;
      let frameCount = 0;

      const captureFrame = () => {
        if (frameCount >= maxFrames || currentTime > duration) {
          URL.revokeObjectURL(video.src);
          resolve(frames);
          return;
        }

        video.currentTime = currentTime;
      };

      video.onseeked = () => {
        context.drawImage(video, 0, 0, video.videoWidth, video.videoHeight);
        const base64Data = canvas.toDataURL('image/jpeg').split(',')[1];
        frames.push(base64Data);
        frameCount++;
        currentTime += interval;
        captureFrame();
      };
      
      video.onerror = (e) => {
          URL.revokeObjectURL(video.src);
          reject(new Error("Fehler bei der Verarbeitung der Videodatei. Sie könnte in einem nicht unterstützten Format vorliegen."));
      }

      captureFrame();
    };
    
    video.onerror = (e) => {
        reject(new Error("Fehler beim Laden der Video-Metadaten. Die Datei könnte beschädigt oder nicht unterstützt sein."));
    }
  });
};

export const analyzeVideo = async (videoFile: File): Promise<string> => {
    try {
        const frames = await extractFramesFromVideo(videoFile);
        if (frames.length === 0) {
            throw new Error("Es konnten keine Bilder aus dem Video extrahiert werden. Es ist möglicherweise zu kurz oder in einem nicht unterstützten Format.");
        }

        const imageParts = frames.map(frame => ({
            inlineData: {
                mimeType: 'image/jpeg',
                data: frame,
            },
        }));

        const textPart = {
            text: "Analysiere diese aufeinanderfolgenden Bilder aus einem Videoclip und erstelle eine prägnante, ansprechende Beschreibung der Handlung in einem Absatz. Diese Beschreibung wird verwendet, um eine virale Social-Media-Caption zu erstellen. Konzentriere dich auf die wichtigsten Subjekte, Handlungen und die allgemeine Stimmung. Füge keine Einleitung wie 'Das Video zeigt...' hinzu. Gib einfach direkt die Beschreibung aus. Zum Beispiel: Ein Golden-Retriever-Welpe, der auf einem Holzboden ausrutscht, während er einen roten Ball jagt, und dabei überrascht und niedlich aussieht. Die gesamte Beschreibung muss auf Deutsch sein."
        };

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: [{ parts: [textPart, ...imageParts] }],
        });

        return response.text.trim();

    } catch (error) {
        console.error("Error analyzing video:", error);
        if (error instanceof Error) {
            return Promise.reject(new Error(`Videoanalyse fehlgeschlagen: ${error.message}`));
        }
        throw new Error("Videoanalyse fehlgeschlagen. Bitte überprüfe die Datei oder versuche es erneut.");
    }
}


export const generatePromptIdea = async (description: string, platform: Platform): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [`Erstelle ein kreatives Briefing für meinen Social Media Spezialisten.`],
        config: {
            systemInstruction: getPromptIdeaSystemInstruction(platform, description),
            temperature: 0.8,
        }
    });
    return response.text;
  } catch (error) {
    console.error("Error generating prompt idea:", error);
    throw new Error("Erstellung der Prompt-Idee fehlgeschlagen. Bitte versuche es erneut.");
  }
};

const captionResponseSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        caption: {
          type: Type.STRING,
          description: 'Der Haupttext der Caption, optimiert für Viralität.',
        },
        hashtags: {
          type: Type.STRING,
          description: 'Eine Zeichenkette mit 5-10 relevanten Hashtags, beginnend mit # und durch Leerzeichen getrennt.',
        },
      },
      required: ['caption', 'hashtags'],
    },
};

export const generateCaption = async (promptIdea: string, platform: Platform, requiredHashtags: string[]): Promise<CaptionVariation[]> => {
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: [`Hier ist das Briefing deines Kollegen: "${promptIdea}". Erstelle basierend darauf drei einzigartige Caption-Vorschläge.`],
        config: {
            systemInstruction: getCaptionSystemInstruction(platform, requiredHashtags),
            temperature: 0.9,
            thinkingConfig: { thinkingBudget: 32768 },
            responseMimeType: "application/json",
            responseSchema: captionResponseSchema,
        }
    });
    
    const jsonString = response.text.trim();
    if (!jsonString) {
        throw new Error("Das Modell hat eine leere Antwort zurückgegeben. Bitte versuche es erneut.");
    }

    const parsedResponse = JSON.parse(jsonString);

    if (!Array.isArray(parsedResponse) || parsedResponse.length === 0) {
        throw new Error("Das Modell hat eine unerwartete Antwortstruktur zurückgegeben.");
    }

    return parsedResponse;
    
  } catch (error) {
    console.error("Error generating caption:", error);
    if (error instanceof SyntaxError) {
        throw new Error("Die Antwort des Modells konnte nicht als JSON verarbeitet werden. Bitte versuche es erneut.");
    }
    throw new Error("Die endgültige Caption konnte nicht erstellt werden. Das Modell ist möglicherweise beschäftigt. Bitte versuche es erneut.");
  }
};

export const sendVideoAnalysisFeedback = async (videoFile: File, correctedDescription: string): Promise<void> => {
  console.log("Sending video analysis feedback...");
  try {
    const frames = await extractFramesFromVideo(videoFile);
    if (frames.length === 0) {
      console.warn("Could not extract frames for feedback.");
      return;
    }

    const imageParts = frames.map(frame => ({
      inlineData: {
        mimeType: 'image/jpeg',
        data: frame,
      },
    }));

    const systemInstruction = `
      Du bist ein KI-Modell im Trainingsmodus. Deine Aufgabe ist es, aus von Menschen korrigierten Beispielen zu lernen, um die Videoanalyse zu verbessern.
      Du erhältst eine Reihe von Videobildern und eine vom Benutzer verbesserte Beschreibung.
      Analysiere, warum diese Beschreibung eine gute und effektive Zusammenfassung der Videobilder für die Erstellung von Social-Media-Inhalten ist.
      Vergleiche sie implizit mit einer rein objektiven Beschreibung und erkenne die kreativen oder emotionalen Aspekte, die der Benutzer hinzugefügt hat.
      Deine Aufgabe ist es, dies als Lernbeispiel zu verinnerlichen. Gib keine neue Beschreibung aus.
      Antworte nur mit einem kurzen "Verstanden. Lernbeispiel verarbeitet.", um die erfolgreiche Verarbeitung zu bestätigen.
    `;
    
    const textPart = {
      text: `Hier ist die vom Benutzer verbesserte Beschreibung zu den bereitgestellten Videobildern: "${correctedDescription}"`
    };

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ parts: [textPart, ...imageParts] }],
      config: {
        systemInstruction,
      }
    });
    
    console.log("Feedback response:", response.text);

  } catch (error) {
    // This is a background task, so we don't want to bother the user with errors.
    console.error("Failed to send video analysis feedback:", error);
  }
};

export const sendCaptionFeedback = async (
  promptIdea: string,
  platform: Platform,
  requiredHashtags: string[],
  chosenCaption: CaptionVariation
): Promise<void> => {
  console.log("Sending caption feedback...");
  try {
    const systemInstruction = `
      Du bist ein Social Media Spezialist im Trainingsmodus. Deine Aufgabe ist es, aus erfolgreichen Beispielen zu lernen, die von einem menschlichen Benutzer ausgewählt wurden.
      Du hattest die Aufgabe, basierend auf einem Briefing deines Kollegen (eines Videoanalysten) drei Caption-Vorschläge zu erstellen. Ein Mensch hat nun EINEN dieser Vorschläge als den besten ausgewählt, eventuell angepasst, und dann kopiert.
      Deine Aufgabe ist es, zu analysieren, WARUM diese spezifische, vom Benutzer fertiggestellte Caption eine exzellente Wahl war. Berücksichtige das ursprüngliche Briefing, die Zielplattform und die spezifischen Anforderungen. Verinnerliche dieses Muster als positives Beispiel für zukünftige Anfragen.
      
      **Ursprüngliches Briefing deines Kollegen:**
      "${promptIdea}"

      **Zielplattform:**
      ${platform}
      
      **Vom Benutzer gewählte UND POTENZIELL BEARBEITETE, erfolgreiche Caption:**
      Caption: "${chosenCaption.caption}"
      Hashtags: "${chosenCaption.hashtags}"
      
      Antworte nur mit "Verstanden. Erfolgsbeispiel für die Caption-Erstellung verarbeitet.", um zu bestätigen, dass du gelernt hast.
    `;
    
    const content = `Analysiere und lerne aus der oben genannten, vom Benutzer ausgewählten Caption.`;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: [content],
      config: {
        systemInstruction,
        thinkingConfig: { thinkingBudget: 32768 },
      }
    });

    console.log("Caption feedback response:", response.text);
    
  } catch (error) {
    console.error("Failed to send caption feedback:", error);
  }
};