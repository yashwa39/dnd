'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { GameState, Character, GeminiResponse, generateCharacters, startGame, processAction } from '@/lib/api';
import { generateSessionId } from '@/lib/utils';
import NarrativeScroll from '@/components/NarrativeScroll';
import CharacterHUD from '@/components/CharacterHUD';
import ActionBar from '@/components/ActionBar';
import DiceRoll from '@/components/DiceRoll';
import CharacterSelection from '@/components/CharacterSelection';
import confetti from 'canvas-confetti';

export default function Home() {
  const [sessionId] = useState(() => generateSessionId());
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [currentNarrative, setCurrentNarrative] = useState('');
  const [characters, setCharacters] = useState<Character[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingChars, setIsGeneratingChars] = useState(false);
  const [diceResult, setDiceResult] = useState<number | null>(null);
  const [lastResponse, setLastResponse] = useState<GeminiResponse | null>(null);
  const [previousLevel, setPreviousLevel] = useState(1);

  // Handle character generation
  const handleGenerateCharacters = async (prompt: string) => {
    setIsGeneratingChars(true);
    try {
      const chars = await generateCharacters(prompt);
      setCharacters(chars);
    } catch (error) {
      console.error('Error generating characters:', error);
      alert('Failed to generate characters. Please try again.');
    } finally {
      setIsGeneratingChars(false);
    }
  };

  // Handle character selection and game start
  const handleCharacterSelect = async (character: Character) => {
    setIsLoading(true);
    try {
      const result = await startGame(sessionId, character);
      setGameState(result.state);
      setCurrentNarrative(result.response.narration);
      setLastResponse(result.response);
      
      // Celebration animation
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.5 },
        colors: ['#D4AF37', '#00F2FF'],
      });
    } catch (error) {
      console.error('Error starting game:', error);
      alert('Failed to start game. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle player action
  const handleAction = async (action: string) => {
    if (!gameState || isLoading) return;

    setIsLoading(true);
    setDiceResult(null);

    try {
      const result = await processAction(sessionId, action);
      
      // Check for level up
      if (result.state.level > previousLevel) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#00F2FF', '#FFFFFF'],
        });
      }
      setPreviousLevel(result.state.level);
      
      setGameState(result.state);
      setCurrentNarrative(result.response.narration);
      setLastResponse(result.response);

      // Show dice roll animation if needed
      // (The backend handles dice rolling, but we can simulate it for visual effect)
      const simulatedRoll = Math.floor(Math.random() * 20) + 1;
      setDiceResult(simulatedRoll);

      // Handle damage/healing visual feedback
      if (result.response.hp_change !== 0) {
        // Flash effect could be added here
      }

      // Handle game over
      if (result.response.game_over) {
        setTimeout(() => {
          alert('Game Over! Your adventure has come to an end.');
        }, 2000);
      }
    } catch (error) {
      console.error('Error processing action:', error);
      alert('Failed to process action. Please try again.');
    } finally {
      setIsLoading(false);
      setTimeout(() => setDiceResult(null), 2000);
    }
  };

  // Show character selection if game hasn't started
  const showCharacterSelection = !gameState?.game_started || characters.length === 0;

  return (
    <div className="min-h-screen bg-obsidian text-foreground overflow-hidden">
      {/* Header */}
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className="border-b border-ether-gold/30 bg-obsidian/80 backdrop-blur-sm z-10"
      >
        <div className="container mx-auto px-4 py-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-ether-gold to-mana-blue bg-clip-text text-transparent text-center">
            Chronicles of Gemini
          </h1>
          <p className="text-center text-foreground/60 text-sm mt-1">
            AI-Powered Dungeons & Dragons
          </p>
        </div>
      </motion.header>

      {/* Main Game Area */}
      <div className="container mx-auto px-4 py-6 h-[calc(100vh-120px)]">
        {showCharacterSelection ? (
          <CharacterSelection
            characters={characters}
            onSelect={handleCharacterSelect}
            onGenerate={handleGenerateCharacters}
            isLoading={isGeneratingChars || isLoading}
          />
        ) : gameState ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="h-full flex flex-col lg:flex-row gap-4"
          >
            {/* Left Side - Narrative (60%) */}
            <div className="flex-1 lg:w-[60%] flex flex-col">
              <NarrativeScroll
                text={currentNarrative}
                location={gameState.current_location}
              />
              
              {/* Action Bar */}
              <div className="mt-4">
                <ActionBar
                  onSubmit={handleAction}
                  options={lastResponse?.options || []}
                  isLoading={isLoading}
                />
              </div>
            </div>

            {/* Right Side - HUD (40%) */}
            <div className="lg:w-[40%]">
              <CharacterHUD state={gameState} />
            </div>
          </motion.div>
        ) : (
          <div className="flex items-center justify-center h-full">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
              className="w-16 h-16 border-4 border-ether-gold border-t-transparent rounded-full"
            />
          </div>
        )}
      </div>

      {/* Dice Roll Animation */}
      <DiceRoll result={diceResult} />

      {/* Loading Overlay */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-obsidian/50 backdrop-blur-sm z-40 flex items-center justify-center pointer-events-none"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              className="text-center"
            >
              <div className="text-6xl mb-4">✨</div>
              <p className="text-ether-gold text-xl font-bold">Casting Spell...</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
