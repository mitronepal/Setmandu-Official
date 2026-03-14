'use client';

import React, { useState } from 'react';
import { db } from '@/lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Loader2, Key } from 'lucide-react';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';

interface ActivationSystemProps {
  userId: string;
  onSuccess: () => void;
}

export const ActivationSystem: React.FC<ActivationSystemProps> = ({ userId, onSuccess }) => {
  const [code, setCode] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);
  const [error, setError] = useState('');

  const handleActivate = async () => {
    if (!code) return;
    setIsVerifying(true);
    setError('');

    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();
        if (userData.activationCode === code) {
          await updateDoc(userRef, {
            isActivated: true,
          });
          localStorage.setItem('activationCode', code);
          onSuccess();
        } else {
          setError('गलत एक्टिभेसन कोड। कृपया फेरि प्रयास गर्नुहोस्।');
        }
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${userId}`);
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-md mx-auto card p-10 text-center">
      <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-[2rem] flex items-center justify-center mx-auto mb-8 shadow-inner">
        <Key className="text-emerald-600" size={32} />
      </div>
      <h3 className="text-3xl font-black font-serif mb-3">एक्टिभेसन कोड</h3>
      <p className="text-zinc-500 text-sm mb-10">तपाईंको प्रोफाइल एक्टिभेट गर्न एडमिनबाट प्राप्त कोड यहाँ हाल्नुहोस्।</p>
      
      <div className="space-y-6">
        <input
          type="text"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="ENTER CODE"
          className="w-full p-6 text-center text-4xl font-black font-mono tracking-[0.5em] rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all outline-none"
        />
        {error && <p className="text-red-500 text-sm font-bold">{error}</p>}
        <button
          onClick={handleActivate}
          disabled={isVerifying || !code}
          className="w-full btn-primary py-5 text-lg"
        >
          {isVerifying ? <Loader2 className="animate-spin" /> : 'एक्टिभेट गर्नुहोस्'}
        </button>
      </div>
    </div>
  );
};
