import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Languages, Loader2 } from 'lucide-react';
import { useVoiceToText } from 'react-speakup';
import { socket } from './lib/socket';
import VoiceVisualizer from './components/VoiceVisualizer';

function App() {
  const { startListening, stopListening, transcript, reset } = useVoiceToText();

  // Ref to keep track of the latest transcript without triggering re-renders in callbacks
  const transcriptRef = useRef(transcript);

  // Update ref whenever transcript changes
  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [conversation, setConversation] = useState<{ original: string, translated: string }[]>([]);
  const [isConnected, setIsConnected] = useState(socket.connected);

  useEffect(() => {
    function onConnect() {
      setIsConnected(true);
    }

    function onDisconnect() {
      setIsConnected(false);
    }

    function onTranslation(data: { original: string, translated: string }) {
      // Add the completed translation to the conversation
      setConversation((prev: { original: string, translated: string }[]) => [...prev, data]);
      // Reset the local transcript for the next sentence
      reset();
      setIsProcessing(false);
    }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('translation_result', onTranslation);

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('translation_result', onTranslation);
    };
  }, [reset]);

  const handleBtn = async (recording: boolean) => {
    if (recording) {
      setIsRecording(true);
      startListening();
    } else {
      setIsRecording(false);
      stopListening();
      setIsProcessing(true);

      // Give the speech-to-text engine a moment to finalize the transcript
      setTimeout(() => {
        const currentTranscript = transcriptRef.current;

        if (currentTranscript && currentTranscript.trim()) {
          console.log("Sending translation request:", currentTranscript);
          socket.emit('translate_request', { text: currentTranscript });
        } else {
          console.log("No transcript to send.");
          setIsProcessing(false);
        }
      }, 1500); // Wait 1.5 seconds for finalization
    }
  };
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversation, transcript]);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 md:p-8 relative overflow-hidden">
      {/* Background Decorative Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-violet-600/20 rounded-full blur-[120px] animate-float" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-600/20 rounded-full blur-[120px] animate-float" style={{ animationDelay: '-3s' }} />

      <div className="w-full max-w-4xl glass-card rounded-[2rem] flex flex-col h-[85vh] relative z-10 overflow-hidden">

        {/* Header */}
        <div className="p-6 md:p-8 flex items-center justify-between border-b border-white/10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl accent-gradient flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Languages className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-gradient">Lumina Voice</h1>
              <p className="text-xs text-slate-400 font-medium uppercase tracking-widest flex items-center gap-1.5">
                <span className={`w-1.5 h-1.5 rounded-full ${isConnected ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                {isConnected ? 'Neural Engine Active' : 'Connecting to Core...'}
              </p>
            </div>
          </div>

          <div className="hidden md:flex items-center gap-3 px-4 py-2 rounded-xl bg-white/5 border border-white/5">
            <span className="text-xs font-semibold text-slate-300">Qwen 2.5 NLP</span>
          </div>
        </div>

        {/* Conversation Area */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6 custom-scrollbar">
          {conversation.length === 0 && !transcript && (
            <div className="h-full flex flex-col items-center justify-center text-center space-y-4 opacity-50">
              <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center">
                <Mic className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-slate-400 max-w-xs">
                Your silent translations start here. Tap the button below to capture your voice.
              </p>
            </div>
          )}

          {/* History */}
          {conversation.map((item: { original: string, translated: string }, idx: number) => (
            <div key={idx} className="flex flex-col space-y-3 animate-fade-up">
              {/* Original Text - Align Right */}
              <div className="flex justify-end">
                <div className="max-w-[80%] p-4 rounded-2xl rounded-tr-none bg-white/5 border border-white/10">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-tighter mb-1">Speaker</p>
                  <p className="text-slate-200 leading-relaxed">{item.original}</p>
                </div>
              </div>

              {/* Translated Text - Align Left */}
              <div className="flex justify-start">
                <div className="max-w-[80%] p-5 rounded-2xl rounded-tl-none accent-gradient shadow-xl shadow-violet-500/10">
                  <p className="text-xs font-bold text-white/50 uppercase tracking-tighter mb-1">Translation</p>
                  <p className="text-white font-medium leading-relaxed">{item.translated}</p>
                </div>
              </div>
            </div>
          ))}

          {/* Current Real-time Transcript */}
          {transcript && (
            <div className="flex justify-end animate-fade-up">
              <div className="max-w-[80%] p-4 rounded-2xl rounded-tr-none bg-violet-500/10 border border-violet-500/20 border-dashed">
                <p className="text-xs font-bold text-violet-400 uppercase tracking-tighter mb-1 flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
                  Capturing...
                </p>
                <p className="text-violet-200 italic leading-relaxed">{transcript}</p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Controls */}
        <div className="p-8 md:p-10 border-t border-white/10 bg-black/20 flex flex-col items-center">
          <div className="relative group">
            <VoiceVisualizer isRecording={isRecording} />

            <button
              onClick={() => !isProcessing && handleBtn(!isRecording)}
              disabled={isProcessing}
              className={`
                relative z-10 w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 shadow-2xl
                ${isProcessing
                  ? 'bg-slate-700 cursor-not-allowed scale-90'
                  : isRecording
                    ? 'bg-red-500 hover:bg-red-600 rotate-12 scale-110'
                    : 'accent-gradient hover:shadow-violet-500/40 hover:scale-110'
                }
              `}
            >
              {isProcessing ? (
                <Loader2 className="w-8 h-8 text-white animate-spin" />
              ) : isRecording ? (
                <MicOff className="w-8 h-8 text-white" />
              ) : (
                <Mic className="w-8 h-8 text-white" />
              )}
            </button>
          </div>

          <div className="mt-6 text-center">
            <p className={`text-sm font-semibold transition-all duration-300 ${isRecording ? 'text-red-400' : isProcessing ? 'text-violet-400' : 'text-slate-400'}`}>
              {isProcessing ? 'Synthesizing Translation...' : isRecording ? 'Listening to your voice...' : 'Ready to translate'}
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

export default App;
