# Local Voice Translator

A real-time voice translation application that captures speech, converts it to text, and translates it using a local AI model.

## Description

This project provides a seamless voice-to-voice (voice-to-text-to-translated-text) experience. It leverages:
- **Frontend**: React + TypeScript with Tailwind CSS for a premium UI. Uses `react-speakup` for browsers' Web Speech API integration.
- **Backend**: Node.js + Express with Socket.io for real-time communication.
- **AI Engine**: Ollama running locally, utilizing the `qwen2.5-coder:3b` model for high-quality translations.

## Requirements

Before running the application, ensure you have the following installed:

1.  **Node.js**: v18.0.0 or higher.
2.  **npm**: v9.0.0 or higher.
3.  **Ollama**: Download and install from [ollama.com](https://ollama.com/).
4.  **AI Model**: Pull the required model by running:
    ```bash
    ollama pull qwen2.5-coder:3b
    ```

## How to Run

Follow these steps to get the project up and running:

1.  **Install Dependencies**:
    Run the following command in the root directory to install dependencies for both the frontend and backend:
    ```bash
    npm install
    ```

2.  **Start the Application**:
    Run the development command to start both the frontend and backend servers concurrently:
    ```bash
    npm run dev
    ```

3.  **Access the App**:
    - Frontend: [http://localhost:5173](http://localhost:5173)
    - Backend: [http://localhost:3000](http://localhost:3000)

4.  **Usage**:
    - Click the **"Start Speaking"** button.
    - Speak clearly into your microphone.
    - Click **"Stop & Translate"**.
    - Wait a brief moment for the AI to process and display the translation.
