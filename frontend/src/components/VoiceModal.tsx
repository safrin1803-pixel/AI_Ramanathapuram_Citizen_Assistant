import React, { useState, useEffect } from 'react';
import { useLanguage, VoiceInputLang } from '../i18n/LanguageContext';
import { speechInput, speechOutput, isSpeechRecognitionSupported } from '../services/speech';
import { Mic, MicOff, Volume2, Square, Play, RotateCcw, Send, X, AlertCircle } from 'lucide-react';

interface VoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendTranscript: (transcript: string, voiceLang: VoiceInputLang) => void;
  initialVoiceLang?: VoiceInputLang;
}

export const VoiceModal: React.FC<VoiceModalProps> = ({
  isOpen,
  onClose,
  onSendTranscript,
  initialVoiceLang = 'ta-IN'
}) => {
  const { t, isTamil, voiceInputLanguage, setVoiceInputLanguage } = useLanguage();
  const [isListening, setIsListening] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  const supported = isSpeechRecognitionSupported();

  useEffect(() => {
    if (isOpen) {
      setTranscript('');
      setErrorMessage(null);
      if (supported) {
        startListening(voiceInputLanguage);
      } else {
        setErrorMessage(
          isTamil
            ? "உங்கள் உலாவியில் குரல் உள்ளீடு வசதி கிடைக்கவில்லை. Chrome அல்லது Edge உலாவியைப் பயன்படுத்தவும்."
            : "Voice recognition is not supported in this browser. Please use Chrome or Edge."
        );
      }
    } else {
      speechInput.stopListening();
      speechOutput.stop();
      setIsListening(false);
      setIsSpeaking(false);
    }
  }, [isOpen]);

  const startListening = (lang: VoiceInputLang) => {
    setErrorMessage(null);
    const ok = speechInput.startListening(lang, {
      onStart: () => {
        setIsListening(true);
      },
      onResult: (text) => {
        setTranscript(text);
      },
      onError: (err) => {
        setIsListening(false);
        setErrorMessage(err);
      },
      onEnd: () => {
        setIsListening(false);
      }
    });
    if (!ok && !errorMessage) {
      setIsListening(false);
    }
  };

  const handleStopListening = () => {
    speechInput.stopListening();
    setIsListening(false);
  };

  const handleSend = () => {
    if (!transcript.trim()) return;
    handleStopListening();
    onSendTranscript(transcript.trim(), voiceInputLanguage);
    onClose();
  };

  const handlePlayPreview = () => {
    if (!transcript.trim()) return;
    setIsSpeaking(true);
    speechOutput.speak(
      transcript,
      voiceInputLanguage,
      1.0,
      () => setIsSpeaking(true),
      () => setIsSpeaking(false),
      () => setIsSpeaking(false)
    );
  };

  const handleStopSpeech = () => {
    speechOutput.stop();
    setIsSpeaking(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-lg w-full p-6 border border-slate-200 relative overflow-hidden">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-700 p-1 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close voice modal"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Header */}
        <div className="text-center mb-6">
          <h3 className="text-xl font-bold text-slate-900 flex items-center justify-center gap-2">
            <Mic className="w-6 h-6 text-blue-600" />
            {isTamil ? "குரல் உரையாடல் / Voice Assistant" : "Voice Assistant / குரல் உரையாடல்"}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {isTamil
              ? "குரல் உள்ளீட்டு மொழி இடைமுக மொழியிலிருந்து தனிப்பட்டது (Tamil / English)"
              : "Voice input language is independent of your UI language"}
          </p>
        </div>

        {/* Voice Input Language Selector (Independent of UI) */}
        <div className="flex justify-center gap-2 mb-6">
          {(['ta-IN', 'en-IN', 'en-US'] as VoiceInputLang[]).map((langCode) => (
            <button
              key={langCode}
              onClick={() => {
                setVoiceInputLanguage(langCode);
                if (isListening) {
                  speechInput.stopListening();
                  startListening(langCode);
                }
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
                voiceInputLanguage === langCode
                  ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {langCode === 'ta-IN' ? 'தமிழ் (India)' : langCode === 'en-IN' ? 'English (India)' : 'English (US)'}
            </button>
          ))}
        </div>

        {/* Visual Pulse / Mic Button */}
        <div className="flex flex-col items-center justify-center my-6">
          <div className="relative flex items-center justify-center">
            {isListening && (
              <div className="absolute w-24 h-24 rounded-full bg-blue-500/20 animate-ping pointer-events-none" />
            )}
            <button
              onClick={() => {
                if (isListening) {
                  handleStopListening();
                } else {
                  startListening(voiceInputLanguage);
                }
              }}
              className={`w-20 h-20 rounded-full flex items-center justify-center shadow-lg transition-all transform active:scale-95 ${
                isListening
                  ? 'bg-red-600 text-white hover:bg-red-700 ring-4 ring-red-200 animate-pulse'
                  : 'bg-blue-700 text-white hover:bg-blue-800 ring-4 ring-blue-100'
              }`}
              aria-label={isListening ? "Stop listening" : "Start listening"}
            >
              {isListening ? <MicOff className="w-8 h-8" /> : <Mic className="w-8 h-8" />}
            </button>
          </div>

          <span className="text-sm font-semibold mt-3 text-slate-700">
            {isListening ? (
              <span className="text-red-600 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                {t.aiListening}
              </span>
            ) : (
              <span>{isTamil ? "பேச மைக் பட்டனை அழுத்தவும்" : "Click mic to speak"}</span>
            )}
          </span>
        </div>

        {/* Error notification */}
        {errorMessage && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-lg text-xs flex items-start gap-2">
            <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
            <div>
              <p className="font-medium">{errorMessage}</p>
              <p className="mt-1 text-slate-600">
                {isTamil ? "நீங்கள் கீழேயுள்ள கட்டத்தில் நேரடியாக தட்டச்சு செய்து அனுப்பலாம்." : "You can type your query directly in the box below."}
              </p>
            </div>
          </div>
        )}

        {/* Editable Transcript Area */}
        <div className="mb-5">
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            {isTamil ? "உரையாடல் உரை (சரிபார்த்து திருத்தலாம்):" : "Recognized Transcript (Editable):"}
          </label>
          <textarea
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={
              isTamil
                ? "நீங்கள் பேசியது இங்கே தோன்றும்... தேவைப்பட்டால் திருத்தி அனுப்புங்கள்."
                : "Spoken words appear here... you can edit before sending."
            }
            rows={3}
            className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none bg-slate-50 text-slate-900"
          />
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-1.5">
            {transcript && (
              <>
                <button
                  type="button"
                  onClick={() => setTranscript('')}
                  className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {t.btnClear}
                </button>
                {isSpeaking ? (
                  <button
                    type="button"
                    onClick={handleStopSpeech}
                    className="px-2.5 py-1.5 text-xs text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-1 font-medium"
                  >
                    <Square className="w-3.5 h-3.5" />
                    Stop
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handlePlayPreview}
                    className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg flex items-center gap-1 font-medium"
                  >
                    <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                    {isTamil ? "கேட்க" : "Listen"}
                  </button>
                )}
              </>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-xl"
            >
              {t.btnCancel}
            </button>
            <button
              type="button"
              onClick={handleSend}
              disabled={!transcript.trim()}
              className="px-5 py-2 text-xs font-bold bg-blue-700 text-white rounded-xl hover:bg-blue-800 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 shadow-md shadow-blue-500/20"
            >
              <Send className="w-3.5 h-3.5" />
              {t.btnSend}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
