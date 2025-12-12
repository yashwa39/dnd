'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface DiceRollProps {
  result: number | null;
  onRollComplete?: () => void;
}

export default function DiceRoll({ result, onRollComplete }: DiceRollProps) {
  const [rolling, setRolling] = useState(false);
  const [displayResult, setDisplayResult] = useState<number | null>(null);

  useEffect(() => {
    if (result !== null) {
      setRolling(true);
      // Simulate rolling animation
      const interval = setInterval(() => {
        setDisplayResult(Math.floor(Math.random() * 20) + 1);
      }, 100);

      setTimeout(() => {
        clearInterval(interval);
        setDisplayResult(result);
        setRolling(false);
        onRollComplete?.();
      }, 1500);
    }
  }, [result, onRollComplete]);

  if (result === null && !rolling) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0, rotate: 0 }}
        animate={{ 
          scale: rolling ? [1, 1.2, 1] : 1,
          rotate: rolling ? [0, 360, 720] : 0,
        }}
        exit={{ scale: 0, rotate: 0 }}
        transition={{ duration: rolling ? 1.5 : 0.3 }}
        className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
      >
        <div className="relative">
          <motion.div
            animate={rolling ? {
              rotateY: [0, 360],
              rotateX: [0, 180],
            } : {}}
            transition={{ duration: 0.3, repeat: rolling ? Infinity : 0 }}
            className="w-32 h-32 bg-gradient-to-br from-ether-gold to-mana-blue rounded-lg shadow-2xl flex items-center justify-center border-2 border-ether-gold glow"
          >
            <span className="text-6xl font-bold text-obsidian">
              {displayResult || '?'}
            </span>
          </motion.div>
          {rolling && (
            <motion.div
              animate={{ opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.5, repeat: Infinity }}
              className="absolute -inset-4 border-4 border-mana-blue rounded-lg"
            />
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

