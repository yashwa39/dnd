"""
Game engine that manages state and processes actions
"""
from models import GameState, GameAction, GeminiResponse, InventoryItem, Character
from gemini_dm import GeminiDM
from dice import roll_d20
from typing import Optional


class GameEngine:
    """Main game engine"""
    
    def __init__(self, gemini_dm: GeminiDM):
        self.dm = gemini_dm
        self.state = GameState()
    
    def start_game(self, character: Character):
        """Initialize game with selected character"""
        self.state.character = character
        self.state.game_started = True
        self.state.hp = 100
        self.state.max_hp = 100
        self.state.xp = 0
        self.state.level = 1
        self.state.inventory = []
        self.state.current_location = "The Dark Forest"
        self.dm.reset_conversation()
        
        # Generate opening narrative
        opening_action = "I begin my adventure"
        response = self.dm.process_action(opening_action, None, self.state)
        self._apply_response(response)
        return response
    
    def process_action(self, action: str, should_roll: bool = True) -> GeminiResponse:
        """Process a player action"""
        roll_result = None
        if should_roll:
            roll_result = roll_d20()
        
        response = self.dm.process_action(action, roll_result, self.state)
        self._apply_response(response)
        return response
    
    def _apply_response(self, response: GeminiResponse):
        """Apply the changes from Gemini's response to game state"""
        # Update HP
        self.state.hp = max(0, min(self.state.max_hp, self.state.hp + response.hp_change))
        
        # Update XP and level
        if response.xp_gain > 0:
            self.state.xp += response.xp_gain
            # Simple leveling: every 100 XP = 1 level
            new_level = (self.state.xp // 100) + 1
            if new_level > self.state.level:
                self.state.level = new_level
                # Heal on level up
                self.state.max_hp += 10
                self.state.hp = self.state.max_hp
        
        # Add new items
        if response.new_items:
            for new_item in response.new_items:
                # Check if item already exists
                found = False
                for existing_item in self.state.inventory:
                    if existing_item.name == new_item.name:
                        existing_item.quantity += new_item.quantity
                        found = True
                        break
                
                if not found:
                    self.state.inventory.append(
                        InventoryItem(
                            name=new_item.name,
                            description=new_item.description,
                            quantity=new_item.quantity
                        )
                    )
        
        # Update location
        if response.location_update:
            self.state.current_location = response.location_update
    
    def get_state(self) -> GameState:
        """Get current game state"""
        return self.state
    
    def reset(self):
        """Reset game to initial state"""
        self.state = GameState()
        self.dm.reset_conversation()

