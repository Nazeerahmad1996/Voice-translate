import { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Languages, Loader2 } from 'lucide-react';
import { useVoiceToText } from 'react-speakup';
import { socket } from './lib/socket';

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
      setConversation(prev => [...prev, data]);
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

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-xl shadow-lg overflow-hidden">

        {/* Header */}
        <div className="bg-purple-600 p-6 flex items-center justify-between text-white">
          <div className="flex items-center gap-2">
            <Languages className="w-8 h-8" />
            <h1 className="text-2xl font-bold">Local AI Translator</h1>
          </div>
          <div className={`px-3 py-1 rounded-full text-xs font-semibold ${isConnected ? 'bg-green-400 text-green-900' : 'bg-red-400 text-red-900'}`}>
            {isConnected ? 'Ollama Ready' : 'Connecting...'}
          </div>
        </div>

        {/* Conversation Area */}
        <div className="h-96 overflow-y-auto p-6 space-y-4 bg-gray-50">
          {conversation.length === 0 && !transcript && (
            <div className="text-center text-gray-400 mt-32">
              <p>Press the button and speak to translate...</p>
            </div>
          )}

          {/* History */}
          {conversation.map((item, idx) => (
            <div key={idx} className="flex flex-col gap-1 p-3 bg-white rounded-lg shadow-sm border border-gray-100">
              <p className="text-sm text-gray-500 font-medium">Original</p>
              <p className="text-gray-800">{item.original}</p>
              <div className="h-px bg-gray-100 my-1" />
              <p className="text-sm text-purple-500 font-medium">Translation (Qwen 2.5)</p>
              <p className="text-purple-900 font-semibold">{item.translated}</p>
            </div>
          ))}

          {/* Current Real-time Transcript */}
          {transcript && (
            <div className="p-3 bg-purple-50 rounded-lg border border-purple-100 animate-pulse">
              <p className="text-sm text-purple-400 font-medium">Listening...</p>
              <p className="text-gray-800 italic">{transcript}</p>
            </div>
          )}
        </div>

        {/* Controls */}
        <div className="p-6 border-t border-gray-100 flex justify-center">
          <button
            onClick={() => !isProcessing && handleBtn(!isRecording)}
            disabled={isProcessing}
            className={`
              flex items-center justify-center gap-3 px-8 py-4 rounded-full text-lg font-bold transition-all transform hover:scale-105
              ${isProcessing
                ? 'bg-gray-400 cursor-not-allowed text-white'
                : isRecording
                  ? 'bg-red-500 hover:bg-red-600 text-white shadow-red-200'
                  : 'bg-purple-600 hover:bg-purple-700 text-white shadow-purple-200'
              } shadow-lg
            `}
          >
            {isProcessing ? (
              <>
                <Loader2 className="w-6 h-6 animate-spin" />
                Finishing...
              </>
            ) : isRecording ? (
              <>
                <MicOff className="w-6 h-6" />
                Stop & Translate
              </>
            ) : (
              <>
                <Mic className="w-6 h-6" />
                Start Speaking
              </>
            )}
          </button>
        </div>

      </div>
    </div>
  );
}

export default App;
