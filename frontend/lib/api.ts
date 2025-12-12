/**
 * API client for backend communication
 */
import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export interface Character {
  name: string;
  background: string;
  race: string;
  class_type: string;
  description: string;
}

export interface GameState {
  hp: number;
  max_hp: number;
  xp: number;
  level: number;
  inventory: Array<{
    name: string;
    description: string;
    quantity: number;
  }>;
  current_location: string;
  character: Character | null;
  game_started: boolean;
}

export interface GeminiResponse {
  narration: string;
  hp_change: number;
  new_items: Array<{
    name: string;
    description: string;
    quantity: number;
  }>;
  options: string[];
  location_update: string | null;
  xp_gain: number;
  game_over: boolean;
}

export const generateCharacters = async (prompt: string): Promise<Character[]> => {
  const response = await api.post('/api/generate-characters', {
    player_prompt: prompt,
  });
  return response.data.characters;
};

export const startGame = async (sessionId: string, character: Character): Promise<{
  response: GeminiResponse;
  state: GameState;
}> => {
  const response = await api.post(`/api/start-game/${sessionId}`, character);
  return response.data;
};

export const processAction = async (
  sessionId: string,
  action: string,
  rollResult?: number
): Promise<{
  response: GeminiResponse;
  state: GameState;
}> => {
  const response = await api.post(`/api/action/${sessionId}`, {
    action,
    roll_result: rollResult,
  });
  return response.data;
};

export const getGameState = async (sessionId: string): Promise<GameState> => {
  const response = await api.get(`/api/state/${sessionId}`);
  return response.data;
};

export const resetGame = async (sessionId: string): Promise<void> => {
  await api.post(`/api/reset/${sessionId}`);
};

