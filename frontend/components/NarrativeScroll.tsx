'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Typed from 'typed.js';

interface NarrativeScrollProps {
  text: string;
  location?: string;
}

export default function NarrativeScroll({ text, location }: NarrativeScrollProps) {
  const textRef = useRef<HTMLDivElement>(null);
  const typedRef = useRef<Typed | null>(null);

  useEffect(() => {
    if (textRef.current && text) {
      // Clear previous typing
      if (typedRef.current) {
        typedRef.current.destroy();
      }

      textRef.current.textContent = '';

      typedRef.current = new Typed(textRef.current, {
        strings: [text],
        typeSpeed: 30,
        showCursor: true,
        cursorChar: '|',
        fadeOut: false,
      });

      return () => {
        if (typedRef.current) {
          typedRef.current.destroy();
        }
      };
    }
  }, [text]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="h-full flex flex-col parchment rounded-lg p-6 shadow-2xl overflow-hidden"
    >
      {location && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-4 text-ether-gold text-xl font-bold border-b border-ether-gold/30 pb-2"
        >
          📍 {location}
        </motion.div>
      )}
      
      <div className="flex-1 overflow-y-auto">
        <div
          ref={textRef}
          className="text-foreground text-lg leading-relaxed font-serif"
        />
      </div>
    </motion.div>
  );
}

