import dotenv from 'dotenv';

dotenv.config();

export const CONFIG = {
    PORT: process.env.PORT || 3000,
    OLLAMA_URL: process.env.OLLAMA_URL || 'http://127.0.0.1:11434',
    OLLAMA_MODEL: process.env.OLLAMA_MODEL || 'qwen2.5-coder:1.5b'
};
