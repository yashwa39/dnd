'use client';

import { motion } from 'framer-motion';
import { Heart, Sparkles, Package, MapPin } from 'lucide-react';
import { GameState } from '@/lib/api';

interface CharacterHUDProps {
  state: GameState;
  onLevelUp?: () => void;
}

export default function CharacterHUD({ state, onLevelUp }: CharacterHUDProps) {
  const hpPercent = (state.hp / state.max_hp) * 100;
  const xpPercent = ((state.xp % 100) / 100) * 100;

  return (
    <div className="h-full flex flex-col gap-4">
      {/* Character Info */}
      {state.character && (
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="glass rounded-lg p-4 border border-ether-gold/30"
        >
          <h3 className="text-ether-gold text-lg font-bold mb-1">
            {state.character.name}
          </h3>
          <p className="text-sm text-foreground/70">
            {state.character.race} {state.character.class_type}
          </p>
          <p className="text-xs text-foreground/50 mt-1 italic">
            {state.character.background}
          </p>
        </motion.div>
      )}

      {/* Stats */}
      <div className="space-y-4">
        {/* HP Orb */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="glass rounded-lg p-4 border border-ether-gold/30"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-red-400">
              <Heart className="w-5 h-5" />
              <span className="font-bold">HP</span>
            </div>
            <span className="text-foreground font-bold">
              {state.hp} / {state.max_hp}
            </span>
          </div>
          <div className="relative h-4 bg-obsidian rounded-full overflow-hidden border border-ether-gold/20">
            <motion.div
              initial={{ width: '100%' }}
              animate={{ width: `${hpPercent}%` }}
              transition={{ duration: 0.5 }}
              className={`h-full ${
                hpPercent > 50
                  ? 'bg-gradient-to-r from-red-600 to-red-400'
                  : hpPercent > 25
                  ? 'bg-gradient-to-r from-yellow-600 to-yellow-400'
                  : 'bg-gradient-to-r from-red-800 to-red-600'
              }`}
            />
          </div>
        </motion.div>

        {/* XP Orb */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.1 }}
          className="glass rounded-lg p-4 border border-ether-gold/30"
        >
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 text-mana-blue">
              <Sparkles className="w-5 h-5" />
              <span className="font-bold">XP</span>
            </div>
            <span className="text-foreground font-bold">
              Level {state.level}
            </span>
          </div>
          <div className="relative h-4 bg-obsidian rounded-full overflow-hidden border border-mana-blue/20">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${xpPercent}%` }}
              transition={{ duration: 0.5 }}
              className="h-full bg-gradient-to-r from-mana-blue to-ether-gold"
            />
          </div>
          <p className="text-xs text-foreground/50 mt-1">
            {state.xp % 100} / 100 XP to next level
          </p>
        </motion.div>

        {/* Location */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2 }}
          className="glass rounded-lg p-4 border border-ether-gold/30"
        >
          <div className="flex items-center gap-2 text-ether-gold">
            <MapPin className="w-5 h-5" />
            <span className="font-bold">Location</span>
          </div>
          <p className="text-sm text-foreground/70 mt-1">{state.current_location}</p>
        </motion.div>
      </div>

      {/* Inventory */}
      <motion.div
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.3 }}
        className="flex-1 glass rounded-lg p-4 border border-ether-gold/30 overflow-hidden flex flex-col"
      >
        <div className="flex items-center gap-2 text-ether-gold mb-3">
          <Package className="w-5 h-5" />
          <span className="font-bold">Inventory</span>
        </div>
        <div className="flex-1 overflow-y-auto">
          {state.inventory.length === 0 ? (
            <div className="grid grid-cols-3 gap-2">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square border border-ether-gold/10 rounded bg-obsidian/50 flex items-center justify-center opacity-30"
                >
                  <Package className="w-4 h-4 text-foreground/20" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-3 gap-2">
              {state.inventory.map((item, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="aspect-square border border-ether-gold/30 rounded bg-obsidian/70 p-2 flex flex-col items-center justify-center group hover:border-mana-blue transition-colors cursor-pointer"
                  title={`${item.name} (x${item.quantity})`}
                >
                  <Package className="w-6 h-6 text-ether-gold group-hover:text-mana-blue transition-colors" />
                  <span className="text-xs text-foreground/70 mt-1 truncate w-full text-center">
                    {item.name}
                  </span>
                  {item.quantity > 1 && (
                    <span className="text-xs text-mana-blue font-bold">
                      x{item.quantity}
                    </span>
                  )}
                </motion.div>
              ))}
              {Array.from({ length: Math.max(0, 9 - state.inventory.length) }).map((_, i) => (
                <div
                  key={`empty-${i}`}
                  className="aspect-square border border-ether-gold/10 rounded bg-obsidian/50 flex items-center justify-center opacity-30"
                >
                  <Package className="w-4 h-4 text-foreground/20" />
                </div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

