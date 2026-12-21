import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useLanguage, ResponseLangMode, VoiceInputLang } from '../i18n/LanguageContext';
import { useDistrict } from '../context/DistrictContext';
import { api } from '../services/api';
import { speechOutput, isSpeechSynthesisSupported, cleanTextForSpeech } from '../services/speech';
import { ChatMessage, ChatSource } from '../types';
import { VoiceModal } from '../components/VoiceModal';
import { MarkdownMessageRenderer } from '../components/MarkdownMessageRenderer';
import {
  Sparkles,
  Send,
  Mic,
  Volume2,
  VolumeX,
  Square,
  Play,
  RotateCcw,
  ShieldCheck,
  ExternalLink,
  Bot,
  User as UserIcon,
  HelpCircle,
  Settings2,
  Clock,
  ArrowRight
} from 'lucide-react';

export const AIChatPage: React.FC = () => {
  const {
    t,
    isTamil,
    responseLanguageMode,
    setResponseLanguageMode,
    voiceInputLanguage,
    setVoiceInputLanguage,
    autoReadAloud,
    setAutoReadAloud,
    interfaceLanguage
  } = useLanguage();
  const { currentDistrict, selectedDistrict } = useDistrict();

  const [searchParams] = useSearchParams();
  const initialPrompt = searchParams.get('prompt');
  const initialVoiceLang = searchParams.get('voice_lang') as VoiceInputLang | null;

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);
  const [speakingMessageId, setSpeakingMessageId] = useState<number | string | null>(null);
  const [showSettings, setShowSettings] = useState<boolean>(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  // Initial greeting based on selected district
  useEffect(() => {
    const isNagapattinam = selectedDistrict === 'nagapattinam';
    const greeting: ChatMessage = {
      id: 'init-greeting-' + selectedDistrict,
      role: 'assistant',
      content: isTamil
        ? (isNagapattinam
            ? "வணக்கம்! நான் நாகை 360 (Nagai 360) AI குடிமக்கள் உதவியாளர். அரசு நலத்திட்டங்கள் (கலைஞர் மகளிர் உரிமைத் திட்டம், PM-KISAN, காவிரி கடைமடை பயறு திட்டம், வேதாரண்யம் உப்பளத் தொழிலாளர் நிவாரணம் ₹5000, மீனவர் தடைக்கால நிவாரணம், ஆழ்கடல் படகு மானியம்), இ-சேவை சான்றிதழ்கள், முதல்வரின் முகவரி (1100) அல்லது நாகப்பட்டினம் அவசர உதவி (1077 / 04365-251992) குறித்து எந்த கேள்வியையும் கேட்கலாம்."
            : "வணக்கம்! நான் முகவை 360 (Mugavai 360) AI குடிமக்கள் உதவியாளர். அரசு நலத்திட்டங்கள் (கலைஞர் மகளிர் உரிமைத் திட்டம், PM-KISAN, மீனவர் தடைக்கால நிவாரணம், முதியோர் ஓய்வூதியம், மாணவிகளுக்கான புதுமைப் பெண்), இ-சேவை சான்றிதழ்கள், முதல்வரின் முகவரி (1100) அல்லது அவசர உதவி (1077) குறித்து நீங்கள் எந்த கேள்வியையும் தமிழில் அல்லது ஆங்கிலத்தில் கேட்கலாம்.")
        : (isNagapattinam
            ? "Vanakkam! I am the Nagai 360 AI Citizen Assistant for Nagapattinam District. You can ask me any question about welfare schemes (Kalaignar Magalir Urimai Thittam, PM-KISAN, Cauvery Delta Pulse package, Vedaranyam Salt Pan Relief, Deep-Sea Tuna Conversion subsidy), e-Sevai certificates, grievance redressal (1100), or Nagapattinam DEOC (1077) in Tamil or English."
            : "Vanakkam! I am the Mugavai 360 AI Citizen Assistant. You can ask me any question about welfare schemes (Kalaignar Magalir Urimai Thittam, PM-KISAN, Fishermen Ban Relief, Pudhumai Penn, Old Age Pension), e-Sevai certificates, grievance redressal (1100), or disaster helplines (1077) in Tamil or English."),
      language_detected: isTamil ? 'ta' : 'en',
      suggested_questions: isTamil
        ? (isNagapattinam
            ? [
                "வேதாரண்யம் உப்பளத் தொழிலாளர் நிவாரணம் ₹5,000 பெறுவது எப்படி?",
                "காவிரி கடைமடை பயறு உற்பத்தி தொகுப்பு தகுதி என்ன?",
                "நாகப்பட்டினம் ஆழ்கடல் படகு மாற்று மானியம் விபரம்",
                "நாகப்பட்டினம் மாவட்ட அவசர கட்டுப்பாட்டு அறை எண் என்ன?"
              ]
            : [
                "மகளிர் உரிமைத் திட்டத்திற்கு என்னென்ன ஆவணங்கள் தேவை?",
                "மீனவர் தடைக்கால நிவாரணம் பெற தகுதி என்ன?",
                "முண்டு மிளகாய் சொட்டுநீர் பாசன மானியம் விபரம்",
                "ராமநாதபுரம் மாவட்ட அவசர கட்டுப்பாட்டு அறை எண் என்ன?"
              ])
        : (isNagapattinam
            ? [
                "How to apply for Vedaranyam Salt Pan Workers Relief ₹5,000?",
                "Cauvery Tail-end Delta Pulse Scheme seed subsidy details",
                "Nagapattinam Deep-Sea Tuna Long-liner conversion subsidy",
                "What is the emergency helpline for Nagapattinam disaster management?"
              ]
            : [
                "What documents are needed for Kalaignar Magalir Urimai Thittam?",
                "Who is eligible for Marine Fishermen Fishing Ban Relief?",
                "How to apply for Ramnad Mundu Chilli micro-irrigation subsidy?",
                "What is the emergency helpline for Ramanathapuram disaster management?"
              ])
    };
    setMessages([greeting]);
  }, [isTamil, selectedDistrict]);

  // If redirected with prompt parameter from voice shortcut
  useEffect(() => {
    if (initialPrompt && messages.length <= 1) {
      handleSendMessage(initialPrompt, initialVoiceLang || voiceInputLanguage);
    }
  }, [initialPrompt]);

  const handleSendMessage = async (textToSend?: string, voiceLangUsed?: VoiceInputLang) => {
    const query = (textToSend || inputMessage).trim();
    if (!query || isLoading) return;

    setInputMessage('');

    // Append user message
    const userMsg: ChatMessage = {
      id: Date.now(),
      role: 'user',
      content: query,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await api.sendChatMessage({
        message: query,
        session_id: sessionId || undefined,
        language_mode: responseLanguageMode,
        interface_language: interfaceLanguage,
        voice_input_lang: voiceLangUsed || voiceInputLanguage,
        district: selectedDistrict
      });

      if (response.session_id) {
        setSessionId(response.session_id);
      }

      const asstMsg: ChatMessage = {
        ...response,
        id: Date.now() + 1,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setMessages((prev) => [...prev, asstMsg]);

      // Handle Auto-Read Aloud if enabled
      if (autoReadAloud && response.speech_text) {
        handlePlaySpeech(asstMsg.id!, response.speech_text, (response.response_language === 'en' ? 'en-IN' : 'ta-IN'));
      }
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: Date.now() + 2,
        role: 'assistant',
        content: isTamil
          ? "மன்னிக்கவும், தகவலைப் பெறுவதில் தொழில்நுட்பச் சிக்கல் ஏற்பட்டது. தயவுசெய்து மீண்டும் முயற்சிக்கவும்."
          : "Sorry, an error occurred while connecting to the knowledge base. Please try again.",
        language_detected: isTamil ? 'ta' : 'en'
      };
      setMessages((prev) => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePlaySpeech = (msgId: string | number, text: string, lang: 'ta-IN' | 'en-IN' = 'ta-IN') => {
    if (speakingMessageId === msgId) {
      speechOutput.stop();
      setSpeakingMessageId(null);
      return;
    }

    const cleanSpokenText = cleanTextForSpeech(text);
    if (!cleanSpokenText) return;

    setSpeakingMessageId(msgId);
    speechOutput.speak(
      cleanSpokenText,
      lang,
      1.0,
      () => setSpeakingMessageId(msgId),
      () => setSpeakingMessageId(null),
      () => setSpeakingMessageId(null)
    );
  };

  const handleStopSpeech = () => {
    speechOutput.stop();
    setSpeakingMessageId(null);
  };

  return (
    <div className="min-h-[calc(100vh-64px)] bg-slate-100 flex flex-col justify-between">
      {/* Top Banner / Controls */}
      <div className="bg-white border-b border-slate-200 px-4 py-3 shadow-xs sticky top-16 z-30">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900 leading-tight">
                {isTamil ? "AI குடிமக்கள் உரையாடல் உதவியாளர்" : "AI Citizen Assistant"}
              </h2>
              <p className="text-[11px] text-slate-500">
                {isTamil ? "சரிபார்க்கப்பட்ட அரசுத் தரவு அடிப்படையிலான தகவல்" : "Grounded on verified Ramanathapuram government records"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Auto Read Aloud Toggle */}
            <button
              onClick={() => setAutoReadAloud(!autoReadAloud)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-colors ${
                autoReadAloud
                  ? 'bg-blue-50 text-blue-700 border-blue-200'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
              title="Automatically read aloud replies"
            >
              {autoReadAloud ? <Volume2 className="w-3.5 h-3.5 text-blue-600" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{isTamil ? "தானியங்கு ஒலி" : "Auto-Voice"}</span>
            </button>

            {/* Language Settings Drawer Toggle */}
            <button
              onClick={() => setShowSettings(!showSettings)}
              className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-slate-50 text-slate-700 border border-slate-200 hover:bg-slate-100 flex items-center gap-1"
            >
              <Settings2 className="w-3.5 h-3.5" />
              <span>{isTamil ? "மொழி அமைப்புகள்" : "Preferences"}</span>
            </button>

            {/* Clear Chat */}
            <button
              onClick={() => {
                setSessionId(null);
                setMessages([]);
                speechOutput.stop();
              }}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              title={t.btnClear}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Expandable Preferences Settings Bar */}
        {showSettings && (
          <div className="max-w-5xl mx-auto mt-3 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs flex flex-wrap items-center justify-between gap-4 animate-fade-in">
            {/* Response Language Preference */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
              <span className="font-bold text-slate-700">{t.aiResponseMode}:</span>
              <div className="flex flex-wrap gap-1">
                {(['match_input', 'ta', 'en', 'interface'] as ResponseLangMode[]).map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setResponseLanguageMode(mode)}
                    className={`px-2 py-1 rounded text-[11px] font-medium border ${
                      responseLanguageMode === mode
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {mode === 'match_input'
                      ? t.aiModeMatch
                      : mode === 'ta'
                      ? t.aiModeTamil
                      : mode === 'en'
                      ? t.aiModeEnglish
                      : t.aiModeInterface}
                  </button>
                ))}
              </div>
            </div>

            {/* Voice Input Language (Independent of UI) */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
              <span className="font-bold text-slate-700">{isTamil ? "குரல் உள்ளீட்டு மொழி:" : "Voice Input Lang:"}</span>
              <div className="flex gap-1">
                {(['ta-IN', 'en-IN'] as VoiceInputLang[]).map((vLang) => (
                  <button
                    key={vLang}
                    onClick={() => setVoiceInputLanguage(vLang)}
                    className={`px-2 py-1 rounded text-[11px] font-medium border ${
                      voiceInputLanguage === vLang
                        ? 'bg-teal-600 text-white border-teal-600'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {vLang === 'ta-IN' ? 'தமிழ் (ta-IN)' : 'English (en-IN)'}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Messages Container */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6 max-w-5xl w-full mx-auto space-y-6">
        {messages.map((msg, index) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id || index}
              className={`flex gap-3 sm:gap-4 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 sm:p-5 shadow-xs ${
                  isUser
                    ? 'bg-blue-700 text-white rounded-tr-none'
                    : 'bg-white text-slate-900 border border-slate-200 rounded-tl-none'
                }`}
              >
                {/* Message Header */}
                <div className="flex items-center justify-between gap-3 mb-2 text-xs opacity-75">
                  <span className="font-semibold">
                    {isUser
                      ? (isTamil ? "நீங்கள்" : "You")
                      : (isTamil ? "AI ராமநாதபுரம் உதவியாளர்" : "Ramanathapuram AI Assistant")}
                  </span>
                  {msg.timestamp && (
                    <span className="text-[10px] flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {msg.timestamp}
                    </span>
                  )}
                </div>

                {/* Message Body with Markdown styling */}
                <MarkdownMessageRenderer content={msg.content} isUser={isUser} />

                {/* Grounded Source Citations */}
                {!isUser && msg.sources && msg.sources.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-2">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {t.aiVerifiedSource}:
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {msg.sources.map((src, sIdx) => (
                        <a
                          key={sIdx}
                          href={src.source_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-blue-700 text-[11px] font-medium transition-colors"
                        >
                          <span className="truncate max-w-[200px]">
                            {isTamil ? src.title_ta : src.title_en}
                          </span>
                          <span className="text-slate-400">({src.last_verified_date})</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Matched Scheme Direct Link Pill */}
                {!isUser && msg.matched_scheme_slugs && msg.matched_scheme_slugs.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {msg.matched_scheme_slugs.map((slug) => (
                      <Link
                        key={slug}
                        to={`/schemes/${slug}`}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 border border-teal-200 px-2.5 py-1 rounded-lg"
                      >
                        <span>{isTamil ? "திட்டத்தின் முழு விபரம் காண்க" : "View Full Scheme Details"}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                    ))}
                  </div>
                )}

                {/* Follow-up Suggested Questions */}
                {!isUser && msg.suggested_questions && msg.suggested_questions.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-slate-100">
                    <span className="text-[11px] font-semibold text-slate-500 block mb-2">
                      {isTamil ? "தொடர்புடைய கூடுதல் கேள்விகள்:" : "Suggested Questions:"}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {msg.suggested_questions.map((q, qIdx) => (
                        <button
                          key={qIdx}
                          onClick={() => handleSendMessage(q)}
                          className="text-left px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-800 text-xs font-medium border border-blue-100 transition-colors"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* Assistant Speech Playback Control */}
                {!isUser && (msg.speech_text || msg.content) && (
                  <div className="mt-3 pt-2 flex items-center justify-end gap-2 text-slate-400">
                    {speakingMessageId === msg.id ? (
                      <button
                        onClick={handleStopSpeech}
                        className="flex items-center gap-1 text-xs font-semibold text-red-600 hover:text-red-700"
                        title="Stop speaking"
                      >
                        <Square className="w-3.5 h-3.5 fill-red-600" />
                        <span>Stop</span>
                      </button>
                    ) : (
                      <button
                        onClick={() =>
                          handlePlaySpeech(
                            msg.id!,
                            msg.speech_text || msg.content,
                            msg.response_language === 'en' ? 'en-IN' : 'ta-IN'
                          )
                        }
                        className="flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700"
                        title="Listen to response"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-blue-600" />
                        <span>{isTamil ? "வாசிக்க" : "Read aloud"}</span>
                      </button>
                    )}
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-xl bg-slate-800 text-white flex items-center justify-center shrink-0 shadow-sm mt-0.5">
                  <UserIcon className="w-4 h-4" />
                </div>
              )}
            </div>
          );
        })}

        {/* Loading Indicator */}
        {isLoading && (
          <div className="flex gap-3 justify-start items-center text-slate-500 text-xs animate-pulse">
            <div className="w-8 h-8 rounded-xl bg-blue-700 text-white flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white p-3 rounded-2xl border border-slate-200 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
              <span>{t.aiProcessing}</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="bg-white border-t border-slate-200 p-4 sticky bottom-0 z-30 shadow-lg">
        <div className="max-w-5xl mx-auto">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="flex items-center gap-2"
          >
            {/* Voice Input Trigger */}
            <button
              type="button"
              onClick={() => setIsVoiceModalOpen(true)}
              className="p-3 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 hover:text-blue-900 border border-blue-200 transition-colors shrink-0"
              title={t.btnVoiceInput}
              aria-label="Voice Input"
            >
              <Mic className="w-5 h-5 text-blue-700" />
            </button>

            {/* Text Input */}
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder={t.aiChatPlaceholder}
              disabled={isLoading}
              className="flex-1 p-3 text-xs sm:text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none bg-slate-50 text-slate-900"
            />

            {/* Send Button */}
            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="px-5 py-3 rounded-xl bg-blue-700 hover:bg-blue-800 disabled:opacity-50 text-white text-xs font-bold flex items-center gap-1.5 shadow-md shadow-blue-500/20 shrink-0 transition-all active:scale-95"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">{t.btnSend}</span>
            </button>
          </form>

          {/* Quick Guidance Tag */}
          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-400">
            <span>
              💡 {isTamil ? "கேள்விகளை தமிழ் அல்லது ஆங்கிலத்தில் நேரடியாகக் கேட்கலாம்" : "You can ask queries in Tamil, English, or Tanglish"}
            </span>
            <span className="hidden sm:inline">
              🔒 {isTamil ? "தனியுரிமை பாதுகாப்பானது • ஆதார் எண்களை உள்ளிட வேண்டாம்" : "Privacy protected • Do not enter Aadhaar/OTP"}
            </span>
          </div>
        </div>
      </div>

      {/* Voice Assistant Modal */}
      <VoiceModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        onSendTranscript={(transcript, voiceLang) => {
          handleSendMessage(transcript, voiceLang);
        }}
      />
    </div>
  );
};
