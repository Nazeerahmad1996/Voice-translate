import axios from 'axios';
import { CONFIG } from '../config/env';

export async function translateText(text: string): Promise<string> {
    try {
        const response = await axios.post(`${CONFIG.OLLAMA_URL}/api/generate`, {
            model: CONFIG.OLLAMA_MODEL,
            prompt: `Translate the following text into English. Only return the translated text, nothing else.\n\nText: "${text}"`,
            stream: false
        });

        return response.data.response;
    } catch (error) {
        console.error('Error connecting to Ollama:', error);
        throw new Error("Could not connect to Ollama. Is it running?");
    }
}
