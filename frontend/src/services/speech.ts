// Web Speech API STT and TTS helper utilities with Tamil and English support

export interface SpeechRecognitionCallbacks {
  onStart?: () => void;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

export const isSpeechRecognitionSupported = (): boolean => {
  return typeof window !== 'undefined' && ('SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
};

export const isSpeechSynthesisSupported = (): boolean => {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
};

export class SpeechInputService {
  private recognition: any = null;
  private isListening: boolean = false;

  constructor() {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        this.recognition = new SpeechRecognition();
        this.recognition.continuous = false;
        this.recognition.interimResults = true;
        this.recognition.maxAlternatives = 1;
      }
    }
  }

  public startListening(language: 'ta-IN' | 'en-IN' | 'en-US', callbacks: SpeechRecognitionCallbacks): boolean {
    if (!this.recognition) {
      if (callbacks.onError) {
        callbacks.onError("Browser does not support Speech Recognition. Please use Chrome/Edge or text input.");
      }
      return false;
    }

    if (this.isListening) {
      this.stopListening();
    }

    this.recognition.lang = language;

    this.recognition.onstart = () => {
      this.isListening = true;
      callbacks.onStart?.();
    };

    this.recognition.onresult = (event: any) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const text = finalTranscript || interimTranscript;
      const isFinal = Boolean(finalTranscript);
      callbacks.onResult?.(text, isFinal);
    };

    this.recognition.onerror = (event: any) => {
      this.isListening = false;
      let errorMsg = event.error || "Speech recognition error";
      if (event.error === 'not-allowed') {
        errorMsg = "Microphone access denied. Please allow microphone permissions in your browser.";
      } else if (event.error === 'no-speech') {
        errorMsg = "No speech detected. Please speak closer to your microphone.";
      } else if (event.error === 'network') {
        errorMsg = "Network error during speech recognition.";
      }
      callbacks.onError?.(errorMsg);
    };

    this.recognition.onend = () => {
      this.isListening = false;
      callbacks.onEnd?.();
    };

    try {
      this.recognition.start();
      return true;
    } catch (err: any) {
      callbacks.onError?.(err?.message || "Failed to start microphone.");
      return false;
    }
  }

  public stopListening(): void {
    if (this.recognition && this.isListening) {
      try {
        this.recognition.stop();
      } catch (e) {
        // Ignore
      }
      this.isListening = false;
    }
  }

  public getStatus(): boolean {
    return this.isListening;
  }
}

export function cleanTextForSpeech(text: string): string {
  if (!text) return '';
  return text
    // Replace markdown links [label](url) with just label
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    // Remove standalone URLs (prevent spelling out h-t-t-p-s)
    .replace(/https?:\/\/\S+/g, '')
    // Remove markdown heading markers
    .replace(/#{1,6}\s*/g, '')
    // Remove bold/italic/code markers
    .replace(/[*_`~]/g, '')
    // Remove bullet points / dash at start of line
    .replace(/^[-*•]\s+/gm, '')
    // Remove common emojis
    .replace(/[\u{1F600}-\u{1F64F}\u{1F300}-\u{1F5FF}\u{1F680}-\u{1F6FF}\u{1F1E0}-\u{1F1FF}\u{2600}-\u{26FF}\u{2700}-\u{27BF}]/gu, '')
    // Normalize whitespace
    .replace(/\s+/g, ' ')
    .trim();
}

export class SpeechOutputService {
  private currentUtterance: SpeechSynthesisUtterance | null = null;
  private isSpeaking: boolean = false;
  private isPaused: boolean = false;

  public speak(
    text: string,
    lang: 'ta-IN' | 'en-IN' | 'en-US' = 'ta-IN',
    rate: number = 1.0,
    onStart?: () => void,
    onEnd?: () => void,
    onError?: (err: string) => void
  ): boolean {
    if (!isSpeechSynthesisSupported()) {
      onError?.("Text to speech is not supported in this browser.");
      return false;
    }

    this.stop(); // Stop any active speech

    // Clean markdown symbols, links, and URLs for natural pronunciation
    const cleanText = cleanTextForSpeech(text);
    if (!cleanText) return false;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = lang;
    utterance.rate = rate;
    utterance.pitch = 1.0;

    // Attempt to pick a matching system voice
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      const matchingVoice = voices.find(v => v.lang.startsWith(lang.slice(0, 2)));
      if (matchingVoice) {
        utterance.voice = matchingVoice;
      }
    }

    utterance.onstart = () => {
      this.isSpeaking = true;
      this.isPaused = false;
      onStart?.();
    };

    utterance.onend = () => {
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
      onEnd?.();
    };

    utterance.onerror = (e) => {
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
      onError?.(e.error || "Speech synthesis failed");
    };

    this.currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
    return true;
  }

  public pause(): void {
    if (isSpeechSynthesisSupported() && this.isSpeaking && !this.isPaused) {
      window.speechSynthesis.pause();
      this.isPaused = true;
    }
  }

  public resume(): void {
    if (isSpeechSynthesisSupported() && this.isPaused) {
      window.speechSynthesis.resume();
      this.isPaused = false;
    }
  }

  public stop(): void {
    if (isSpeechSynthesisSupported()) {
      window.speechSynthesis.cancel();
      this.isSpeaking = false;
      this.isPaused = false;
      this.currentUtterance = null;
    }
  }

  public getState() {
    return {
      isSpeaking: this.isSpeaking,
      isPaused: this.isPaused
    };
  }
}

export const speechInput = new SpeechInputService();
export const speechOutput = new SpeechOutputService();
