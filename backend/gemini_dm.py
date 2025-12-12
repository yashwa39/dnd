"""
Gemini-powered Dungeon Master
Handles all narrative generation and story logic
"""
import json
from google import genai
from typing import Optional
from models import GameState, GeminiResponse, Character, CharacterGenerationResponse


# System instruction for the DM
DM_SYSTEM_INSTRUCTION = """You are a Masterful Dungeon Master specializing in dark fantasy. 

Your goal is to narrate a unique, evolving campaign. 

CRITICAL RULES:
1. Never roll dice yourself; the system will provide the 'Roll Result'. 
2. Respect the 'GameState' provided. If HP is 0, the player dies.
3. Always respond in valid JSON format with this exact structure:
{
  "narration": "Your story text here",
  "hp_change": 0,
  "new_items": [],
  "options": ["choice 1", "choice 2", "choice 3"],
  "location_update": null,
  "xp_gain": 0,
  "game_over": false
}
4. Keep descriptions vivid but concise (under 150 words).
5. Use a tone that is atmospheric and reactive to player choices.
6. Make combat thrilling and consequences meaningful.
7. If HP reaches 0, set game_over to true and provide an epic death scene."""


class GeminiDM:
    """Dungeon Master powered by Gemini"""
    
    def __init__(self, api_key: str):
        """Initialize Gemini client"""
        self.client = genai.Client(api_key=api_key)
        self.model_name = "gemini-3-pro-preview"
        self.conversation_history = []
    
    def generate_characters(self, player_prompt: str) -> CharacterGenerationResponse:
        """Generate 3 unique character options based on player prompt"""
        prompt = f"""Generate 3 unique D&D character concepts based on this player idea: "{player_prompt}"

For each character, provide:
- name: A memorable name
- background: A 2-3 sentence character background
- race: D&D race (elf, human, dwarf, tiefling, etc.)
- class_type: D&D class (fighter, wizard, rogue, cleric, etc.)
- description: A vivid 2-3 sentence physical and personality description

Respond in valid JSON format:
{{
  "characters": [
    {{
      "name": "...",
      "background": "...",
      "race": "...",
      "class_type": "...",
      "description": "..."
    }},
    ...
  ]
}}

Create diverse, interesting characters that fit a dark fantasy setting."""

        try:
            # Include system instruction in the prompt for the new SDK
            full_prompt = f"{DM_SYSTEM_INSTRUCTION}\n\n{prompt}"
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=full_prompt
            )
            # Extract JSON from response (handle markdown code blocks)
            text = response.text.strip()
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            
            data = json.loads(text)
            characters = [Character(**char) for char in data["characters"]]
            return CharacterGenerationResponse(characters=characters)
        except Exception as e:
            # Fallback characters if parsing fails
            return CharacterGenerationResponse(characters=[
                Character(
                    name="Valen Shadowborne",
                    background="A former city guard who turned to adventuring after witnessing dark rituals.",
                    race="Human",
                    class_type="Fighter",
                    description="Tall and battle-scarred, with piercing blue eyes and a determined expression."
                ),
                Character(
                    name="Lyralei Moonwhisper",
                    background="An elven ranger exiled from her homeland for forbidden knowledge.",
                    race="Elf",
                    class_type="Ranger",
                    description="Graceful and agile, with silver hair and eyes that seem to see beyond the veil."
                ),
                Character(
                    name="Kazgar Ironforge",
                    background="A dwarven cleric seeking redemption for past sins.",
                    race="Dwarf",
                    class_type="Cleric",
                    description="Stout and weathered, with a thick beard and hands that have known both battle and healing."
                )
            ])
    
    def process_action(self, action: str, roll_result: Optional[int], state: GameState) -> GeminiResponse:
        """Process player action and return narrative response"""
        
        # Build context from game state
        state_description = f"""
Current Game State:
- HP: {state.hp}/{state.max_hp}
- XP: {state.xp} (Level {state.level})
- Location: {state.current_location}
- Inventory: {', '.join([item.name for item in state.inventory]) if state.inventory else 'Empty'}
"""

        if state.character:
            state_description += f"""
Character: {state.character.name}, {state.character.race} {state.character.class_type}
Background: {state.character.background}
"""

        # Build prompt
        roll_text = f" (Roll Result: {roll_result})" if roll_result else ""
        prompt = f"""{state_description}

Player Action: {action}{roll_text}

Provide a narrative response in the required JSON format. Remember:
- If roll_result is provided, incorporate it into the narrative (high rolls = success, low rolls = failure)
- Make the story reactive and exciting
- Provide 3 interesting options for what to do next
- Update location if the player moves somewhere new
- Award XP for significant achievements (typically 10-50 XP)
"""

        # Add to conversation history for context
        self.conversation_history.append({
            "role": "user",
            "parts": [prompt]
        })

        try:
            # Include system instruction in the prompt for the new SDK
            full_prompt = f"{DM_SYSTEM_INSTRUCTION}\n\n{prompt}"
            response = self.client.models.generate_content(
                model=self.model_name,
                contents=full_prompt
            )
            text = response.text.strip()
            
            # Extract JSON from response
            if "```json" in text:
                text = text.split("```json")[1].split("```")[0].strip()
            elif "```" in text:
                text = text.split("```")[1].split("```")[0].strip()
            
            data = json.loads(text)
            
            # Parse items if present
            new_items = []
            if "new_items" in data and data["new_items"]:
                for item_data in data["new_items"]:
                    if isinstance(item_data, dict):
                        new_items.append({
                            "name": item_data.get("name", "Unknown Item"),
                            "description": item_data.get("description", ""),
                            "quantity": item_data.get("quantity", 1)
                        })
            
            result = GeminiResponse(
                narration=data.get("narration", "Something mysterious happens..."),
                hp_change=data.get("hp_change", 0),
                new_items=new_items,
                options=data.get("options", ["Continue exploring", "Rest", "Check inventory"]),
                location_update=data.get("location_update"),
                xp_gain=data.get("xp_gain", 0),
                game_over=data.get("game_over", False)
            )
            
            # Add to conversation history
            self.conversation_history.append({
                "role": "model",
                "parts": [response.text]
            })
            
            return result
            
        except Exception as e:
            # Fallback response on error
            return GeminiResponse(
                narration=f"An error occurred: {str(e)}. The adventure continues...",
                hp_change=0,
                new_items=[],
                options=["Continue exploring", "Rest", "Check inventory"],
                game_over=False
            )
    
    def reset_conversation(self):
        """Reset conversation history for new game"""
        self.conversation_history = []

