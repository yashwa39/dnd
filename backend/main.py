"""
FastAPI server for the D&D game backend
"""
import os
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from dotenv import load_dotenv
from typing import Dict

from models import (
    GameState, GameAction, GeminiResponse,
    CharacterGenerationRequest, CharacterGenerationResponse,
    Character
)
from gemini_dm import GeminiDM
from game_engine import GameEngine

# Load environment variables
load_dotenv()

app = FastAPI(title="Shadows of the API - D&D Game Backend")

# CORS middleware for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://127.0.0.1:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize Gemini DM
api_key = os.getenv("GEMINI_API_KEY", "AIzaSyBg9p_QcW8krKx3eZU30fGA1nvaa1rbyUo")
dm = GeminiDM(api_key)

# Store game sessions (in production, use a database)
game_sessions: Dict[str, GameEngine] = {}


def get_or_create_session(session_id: str) -> GameEngine:
    """Get existing session or create new one"""
    if session_id not in game_sessions:
        game_sessions[session_id] = GameEngine(dm)
    return game_sessions[session_id]


@app.get("/")
async def root():
    """Health check"""
    return {"message": "Shadows of the API - D&D Game Backend"}


@app.post("/api/generate-characters", response_model=CharacterGenerationResponse)
async def generate_characters(request: CharacterGenerationRequest):
    """Generate character options"""
    try:
        response = dm.generate_characters(request.player_prompt)
        return response
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/start-game/{session_id}")
async def start_game(session_id: str, character: Character):
    """Start a new game with selected character"""
    try:
        engine = GameEngine(dm)
        game_sessions[session_id] = engine
        response = engine.start_game(character)
        return {
            "response": response.model_dump(),
            "state": engine.get_state().model_dump()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/action/{session_id}")
async def process_action(session_id: str, action: GameAction):
    """Process a player action"""
    try:
        engine = get_or_create_session(session_id)
        response = engine.process_action(action.action, action.roll_result is None)
        return {
            "response": response.model_dump(),
            "state": engine.get_state().model_dump()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/api/state/{session_id}", response_model=GameState)
async def get_state(session_id: str):
    """Get current game state"""
    try:
        engine = get_or_create_session(session_id)
        return engine.get_state()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/reset/{session_id}")
async def reset_game(session_id: str):
    """Reset the game"""
    try:
        if session_id in game_sessions:
            game_sessions[session_id].reset()
        return {"message": "Game reset"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

