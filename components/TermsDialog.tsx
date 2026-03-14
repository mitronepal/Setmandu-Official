'use client';

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

export const TermsDialog: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('termsAccepted');
    if (!accepted) {
      const timer = setTimeout(() => setIsOpen(true), 0);
      return () => clearTimeout(timer);
    }
  }, []);

  const handleAccept = () => {
    localStorage.setItem('termsAccepted', 'true');
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center bg-zinc-950/40 backdrop-blur-xl p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-2xl max-w-lg w-full overflow-hidden border border-white/20 dark:border-zinc-800/50"
        >
          <div className="p-10">
            <h2 className="text-3xl font-black mb-6 text-zinc-900 dark:text-zinc-100 font-serif leading-tight">सेवाका सर्त र नियमहरू</h2>
            <div className="space-y-4 max-h-64 overflow-y-auto mb-10 text-zinc-600 dark:text-zinc-400 pr-2 custom-scrollbar">
              <p className="flex gap-3"><span className="font-bold text-emerald-600">१.</span> यो वेबसाइट केवल वैवाहिक उद्देश्यका लागि मात्र हो।</p>
              <p className="flex gap-3"><span className="font-bold text-emerald-600">२.</span> प्रयोगकर्ताले उपलब्ध गराएको सबै जानकारी सत्य र तथ्य हुनुपर्दछ।</p>
              <p className="flex gap-3"><span className="font-bold text-emerald-600">३.</span> नागरिकता र भुक्तानीको स्क्रिनसट गोप्य राखिनेछ।</p>
              <p className="flex gap-3"><span className="font-bold text-emerald-600">४.</span> फारम शुल्क २,००० रुपैयाँ फिर्ता हुने छैन।</p>
              <p className="flex gap-3"><span className="font-bold text-emerald-600">५.</span> कुनै पनि गलत जानकारी दिएमा प्रोफाइल खारेज गरिनेछ।</p>
              <p className="flex gap-3"><span className="font-bold text-emerald-600">६.</span> हामी तपाईंको गोपनीयताको सम्मान गर्छौं।</p>
            </div>
            <button
              onClick={handleAccept}
              className="w-full btn-primary text-lg py-4"
            >
              म स्वीकार गर्दछु (I Accept)
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
