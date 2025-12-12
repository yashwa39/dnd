'use client';

import { useState, FormEvent } from 'react';
import { motion } from 'framer-motion';
import { Send, Sparkles, Sword, Eye } from 'lucide-react';

interface ActionBarProps {
  onSubmit: (action: string) => void;
  options?: string[];
  isLoading?: boolean;
}

export default function ActionBar({ onSubmit, options = [], isLoading }: ActionBarProps) {
  const [input, setInput] = useState('');

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isLoading) {
      onSubmit(input.trim());
      setInput('');
    }
  };

  const handleQuickAction = (action: string) => {
    if (!isLoading) {
      onSubmit(action);
    }
  };

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="glass rounded-lg p-4 border border-ether-gold/30"
    >
      {/* Quick Actions */}
      {options.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {options.map((option, index) => (
            <motion.button
              key={index}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => handleQuickAction(option)}
              disabled={isLoading}
              className="px-4 py-2 bg-obsidian/50 border border-mana-blue/30 rounded-lg text-sm text-foreground hover:border-mana-blue hover:bg-mana-blue/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {index === 0 && <Eye className="w-4 h-4" />}
              {index === 1 && <Sword className="w-4 h-4" />}
              {index === 2 && <Sparkles className="w-4 h-4" />}
              {option}
            </motion.button>
          ))}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={isLoading ? "Casting spell..." : "What do you do?"}
          disabled={isLoading}
          className="flex-1 px-4 py-3 bg-obsidian/50 border border-ether-gold/30 rounded-lg text-foreground placeholder:text-foreground/40 focus:outline-none focus:border-mana-blue focus:ring-2 focus:ring-mana-blue/20 disabled:opacity-50"
        />
        <motion.button
          type="submit"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          disabled={!input.trim() || isLoading}
          className="px-6 py-3 bg-gradient-to-r from-ether-gold to-mana-blue text-obsidian font-bold rounded-lg hover:glow transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {isLoading ? (
            <>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              >
                <Sparkles className="w-5 h-5" />
              </motion.div>
              Casting...
            </>
          ) : (
            <>
              <Send className="w-5 h-5" />
              Act
            </>
          )}
        </motion.button>
      </form>
    </motion.div>
  );
}

