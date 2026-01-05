import { Server, Socket } from 'socket.io';
import { translateText } from '../services/translation';

export function setupSocket(io: Server) {
    io.on('connection', (socket: Socket) => {
        console.log('User connected:', socket.id);

        socket.on('translate_request', async (data: { text: string }) => {
            console.log(`Received text to translate: "${data.text}"`);

            try {
                const translatedText = await translateText(data.text);
                console.log(`Translated: "${translatedText}"`);

                socket.emit('translation_result', {
                    original: data.text,
                    translated: translatedText
                });
            } catch (error: any) {
                socket.emit('translation_result', {
                    original: data.text,
                    translated: `Error: ${error.message}`
                });
            }
        });

        socket.on('disconnect', () => {
            console.log('User disconnected:', socket.id);
        });
    });
}
