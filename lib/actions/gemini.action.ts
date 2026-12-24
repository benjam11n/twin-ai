'use server';

import { GoogleGenerativeAI } from '@google/generative-ai';
import { GoogleGenerativeAIEmbeddings } from '@langchain/google-genai';

import { LIVE_MODEL } from '@/constants';

// Everything that needs the Gemini key runs here, so the key never reaches the browser.
function getApiKey() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('Set GEMINI_API_KEY in .env.local');
  return apiKey;
}

/** Creates a short-lived token that can start one live session. */
export async function createLiveToken(): Promise<string> {
  const response = await fetch('https://generativelanguage.googleapis.com/v1beta/auth_tokens', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': getApiKey() },
    body: JSON.stringify({
      uses: 1,
      bidiGenerateContentSetup: { model: LIVE_MODEL },
      fieldMask: 'model',
    }),
    cache: 'no-store',
  });
  if (!response.ok) throw new Error(`Could not create a live token (${response.status})`);

  const { name } = await response.json();
  return name;
}

export async function transcribeAudio(audioBase64: string, mimeType: string): Promise<string> {
  const model = new GoogleGenerativeAI(getApiKey()).getGenerativeModel({
    model: 'gemini-flash-lite-latest',
  });
  const result = await model.generateContent([
    { inlineData: { mimeType, data: audioBase64 } },
    {
      text: `Please transcribe the spoken language in this audio accurately. 
          If there is no clear speech or only background noise, respond with EMPTY_AUDIO.
          Ignore any background noise, non-speech sounds, or unclear mumbling.
          Only transcribe actual speech that you can confidently understand.`,
    },
  ]);

  const transcription = result.response.text();
  return transcription.includes('EMPTY_AUDIO') ? '' : transcription.trim();
}

const getEmbeddings = () =>
  new GoogleGenerativeAIEmbeddings({ apiKey: getApiKey(), modelName: 'gemini-embedding-001' });

export async function embedDocuments(texts: string[]): Promise<number[][]> {
  return getEmbeddings().embedDocuments(texts);
}

export async function embedQuery(text: string): Promise<number[]> {
  return getEmbeddings().embedQuery(text);
}
