"""
Pydantic models for game state and API responses
"""
from typing import List, Optional
from pydantic import BaseModel, Field


class Character(BaseModel):
    """Character information"""
    name: str
    background: str
    race: str
    class_type: str
    description: str


class InventoryItem(BaseModel):
    """Single inventory item"""
    name: str
    description: str
    quantity: int = 1


class GameState(BaseModel):
    """Current game state"""
    hp: int = Field(default=100, ge=0)
    max_hp: int = Field(default=100, ge=1)
    xp: int = Field(default=0, ge=0)
    level: int = Field(default=1, ge=1)
    inventory: List[InventoryItem] = Field(default_factory=list)
    current_location: str = "Unknown"
    character: Optional[Character] = None
    game_started: bool = False


class GameAction(BaseModel):
    """Player action"""
    action: str
    roll_result: Optional[int] = None


class GeminiResponse(BaseModel):
    """Structured response from Gemini"""
    narration: str = Field(description="The story text describing what happens")
    hp_change: int = Field(default=0, description="Damage taken (negative) or healing (positive)")
    new_items: List[InventoryItem] = Field(default_factory=list, description="Items found")
    options: List[str] = Field(description="3 dynamic choices for what to do next")
    location_update: Optional[str] = Field(default=None, description="New location name if changed")
    xp_gain: int = Field(default=0, description="Experience points gained")
    game_over: bool = Field(default=False, description="Whether the game has ended")


class CharacterGenerationRequest(BaseModel):
    """Request for character generation"""
    player_prompt: str = Field(description="Player's character concept or background idea")


class CharacterGenerationResponse(BaseModel):
    """Response with generated character options"""
    characters: List[Character] = Field(description="3 unique character options")

