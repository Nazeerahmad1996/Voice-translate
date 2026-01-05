import React, { useEffect, useRef } from 'react';

interface VoiceVisualizerProps {
    isRecording: boolean;
}

const VoiceVisualizer: React.FC<VoiceVisualizerProps> = ({ isRecording }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const analyserRef = useRef<AnalyserNode | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const animationFrameRef = useRef<number | null>(null);

    useEffect(() => {
        if (isRecording) {
            startVisualization();
        } else {
            stopVisualization();
        }

        return () => stopVisualization();
    }, [isRecording]);

    const startVisualization = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
            audioContextRef.current = audioContext;

            const analyser = audioContext.createAnalyser();
            analyser.fftSize = 256;
            analyserRef.current = analyser;

            const source = audioContext.createMediaStreamSource(stream);
            source.connect(analyser);

            draw();
        } catch (err) {
            console.error('Error accessing microphone:', err);
        }
    };

    const stopVisualization = () => {
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
        }
        if (audioContextRef.current) {
            audioContextRef.current.close();
        }

        // Clear canvas
        const canvas = canvasRef.current;
        if (canvas) {
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.clearRect(0, 0, canvas.width, canvas.height);
            }
        }
    };

    const draw = () => {
        const canvas = canvasRef.current;
        const analyser = analyserRef.current;
        if (!canvas || !analyser) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const bufferLength = analyser.frequencyBinCount;
        const dataArray = new Uint8Array(bufferLength);

        const renderFrame = () => {
            animationFrameRef.current = requestAnimationFrame(renderFrame);
            analyser.getByteFrequencyData(dataArray);

            ctx.clearRect(0, 0, canvas.width, canvas.height);

            const centerX = canvas.width / 2;
            const centerY = canvas.height / 2;
            const baseRadius = 60;
            const barCount = 80; // More bars for smoother look

            // Add a subtle "pulse" to the base radius for resting state
            const time = Date.now() / 1000;
            const pulse = Math.sin(time * 2) * 2;
            const radius = baseRadius + pulse;

            for (let i = 0; i < barCount; i++) {
                const dataIndex = Math.floor((i / barCount) * bufferLength);
                const value = dataArray[dataIndex];

                // Enhance sensitivity for quiet voices
                const sensitivity = 1.5;
                const barHeight = Math.max(2, (value / 255) * 50 * sensitivity);

                const angle = (i / barCount) * Math.PI * 2;

                // Add a tiny bit of rotation over time
                const rotationAngle = angle + (time * 0.1);

                const x1 = centerX + Math.cos(rotationAngle) * radius;
                const y1 = centerY + Math.sin(rotationAngle) * radius;

                const x2 = centerX + Math.cos(rotationAngle) * (radius + barHeight);
                const y2 = centerY + Math.sin(rotationAngle) * (radius + barHeight);

                // Styling the bars
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);

                // Gradient color for Siri feel
                const gradient = ctx.createLinearGradient(x1, y1, x2, y2);
                gradient.addColorStop(0, '#3b82f6'); // Blue
                gradient.addColorStop(1, '#60a5fa'); // Light Blue / Cyan

                ctx.strokeStyle = gradient;
                ctx.lineWidth = 2.5;
                ctx.lineCap = 'round';
                ctx.stroke();

                // Add a second, thinner glow line for extra "shimmer"
                ctx.beginPath();
                ctx.moveTo(x1, y1);
                ctx.lineTo(x2, y2);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
                ctx.lineWidth = 0.5;
                ctx.stroke();
            }

            // Add a subtle outer glow
            ctx.shadowBlur = 20;
            ctx.shadowColor = 'rgba(59, 130, 246, 0.6)';
        };

        renderFrame();
    };

    return (
        <canvas
            ref={canvasRef}
            width={200}
            height={200}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-0"
        />
    );
};

export default VoiceVisualizer;
