'use client';

import { useState, FormEvent } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Character } from '@/lib/api';
import { generateCharacters } from '@/lib/api';
import { Sparkles, User } from 'lucide-react';

interface CharacterSelectionProps {
  characters: Character[];
  onSelect: (character: Character) => void;
  onGenerate: (prompt: string) => Promise<void>;
  isLoading: boolean;
}

export default function CharacterSelection({
  characters,
  onSelect,
  onGenerate,
  isLoading,
}: CharacterSelectionProps) {
  const [prompt, setPrompt] = useState('');
  const [showPrompt, setShowPrompt] = useState(characters.length === 0);

  const handleGenerate = async (e: FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      await onGenerate(prompt.trim());
      setShowPrompt(false);
    }
  };

  if (characters.length === 0 && !showPrompt) {
    return null;
  }

  return (
    <div className="fixed inset-0 bg-obsidian/95 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="glass rounded-lg p-8 max-w-4xl w-full border-2 border-ether-gold"
      >
        <h2 className="text-3xl font-bold text-ether-gold mb-2 text-center">
          Choose Your Hero
        </h2>
        <p className="text-foreground/70 text-center mb-6">
          Select a character to begin your adventure
        </p>

        <AnimatePresence>
          {showPrompt ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <label className="block text-foreground mb-2">
                    Describe your character concept:
                  </label>
                  <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="e.g., A mysterious rogue with a tragic past who seeks redemption..."
                    className="w-full px-4 py-3 bg-obsidian/50 border border-ether-gold/30 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-mana-blue min-h-[100px]"
                  />
                </div>
                <motion.button
                  type="submit"
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  disabled={!prompt.trim() || isLoading}
                  className="w-full px-6 py-3 bg-gradient-to-r from-ether-gold to-mana-blue text-obsidian font-bold rounded-lg hover:glow transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isLoading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                      >
                        <Sparkles className="w-5 h-5" />
                      </motion.div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" />
                      Generate Characters
                    </>
                  )}
                </motion.button>
              </form>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 md:grid-cols-3 gap-4"
            >
              {characters.map((character, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.05, y: -5 }}
                  className="glass rounded-lg p-6 border border-ether-gold/30 cursor-pointer hover:border-mana-blue transition-all"
                  onClick={() => onSelect(character)}
                >
                  <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-ether-gold to-mana-blue rounded-full mb-4 mx-auto">
                    <User className="w-8 h-8 text-obsidian" />
                  </div>
                  <h3 className="text-xl font-bold text-ether-gold text-center mb-2">
                    {character.name}
                  </h3>
                  <p className="text-sm text-mana-blue text-center mb-2">
                    {character.race} • {character.class_type}
                  </p>
                  <p className="text-xs text-foreground/70 text-center mb-4 line-clamp-3">
                    {character.background}
                  </p>
                  <p className="text-xs text-foreground/50 italic text-center">
                    {character.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

