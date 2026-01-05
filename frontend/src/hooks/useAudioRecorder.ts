import { useState, useRef, useCallback } from 'react';
import { socket } from '../lib/socket';

export const useAudioRecorder = () => {
    const [isRecording, setIsRecording] = useState(false);
    const mediaRecorder = useRef<MediaRecorder | null>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const startRecording = useCallback(async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const recorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
            mediaRecorder.current = recorder;

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0 && socket.connected) {
                    // Send audio chunk to server
                    socket.emit('audio_chunk', event.data);
                }
            };

            recorder.start(100); // Send chunks every 100ms
            setIsRecording(true);

            // Notify server recording started
            socket.emit('start_recording');

        } catch (err) {
            console.error("Error accessing microphone:", err);
        }
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorder.current && isRecording) {
            mediaRecorder.current.stop();
            setIsRecording(false);
            socket.emit('stop_recording');

            // Stop all tracks
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
                streamRef.current = null;
            }
        }
    }, [isRecording]);

    return { isRecording, startRecording, stopRecording };
};
