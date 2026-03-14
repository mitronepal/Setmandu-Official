'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs, where } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Heart, MessageCircle, User as UserIcon, Search } from 'lucide-react';
import Image from 'next/image';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';

interface UserDashboardProps {
  currentUser: any;
}

export const UserDashboard: React.FC<UserDashboardProps> = ({ currentUser }) => {
  const [profiles, setProfiles] = useState<any[]>([]);
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<'all' | 'matches'>('all');

  const fetchProfiles = async () => {
    setLoading(true);
    try {
      const q = query(
        collection(db, 'users'),
        where('status', '==', 'verified'),
        where('isActivated', '==', true)
      );
      const snap = await getDocs(q);
      const allProfiles = snap.docs
        .map(d => ({ id: d.id, ...d.data() }))
        .filter(p => p.id !== currentUser.uid);
      setProfiles(allProfiles);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchProfiles();
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const calculateMatch = (p: any) => {
    let score = 0;
    const totalCriteria = 4;

    // Age matching (rough range)
    if (Math.abs(p.age - currentUser.age) <= 5) score++;
    
    // Caste matching
    if (p.caste.toLowerCase() === currentUser.caste.toLowerCase()) score++;
    
    // Gender matching (opposite)
    if (p.gender !== currentUser.gender) score++;

    // Country matching
    if (p.currentCountry === currentUser.currentCountry) score++;

    return (score / totalCriteria) * 100;
  };

  const handleMatchNow = () => {
    const matched = profiles.filter(p => calculateMatch(p) >= 60);
    setMatches(matched);
    setView('matches');
  };

  const handleContact = (p: any) => {
    const message = `Hello, I want to contact this person.

Name: ${p.fullName}
Age: ${p.age}
Country: ${p.currentCountry}
Profile ID: ${p.id}

Please connect us.`;
    
    const whatsappUrl = `https://wa.me/97798XXXXXXXX?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  const displayProfiles = view === 'all' ? profiles : matches;

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h2 className="text-4xl font-black font-serif">नमस्ते, {currentUser.fullName}!</h2>
          <p className="text-zinc-500 mt-1">तपाईंको लागि उपयुक्त जोडी यहाँ खोज्नुहोस्।</p>
        </div>
        <div className="flex p-1 bg-zinc-100 dark:bg-zinc-800 rounded-2xl">
          <button
            onClick={() => setView('all')}
            className={`px-6 py-2 rounded-xl font-bold transition-all ${view === 'all' ? 'bg-white dark:bg-zinc-700 shadow-sm text-emerald-600' : 'text-zinc-500'}`}
          >
            सबै प्रोफाइल
          </button>
          <button
            onClick={handleMatchNow}
            className={`px-6 py-2 rounded-xl font-bold transition-all flex items-center gap-2 ${view === 'matches' ? 'bg-white dark:bg-zinc-700 shadow-sm text-pink-600' : 'text-zinc-500'}`}
          >
            <Heart size={18} fill={view === 'matches' ? 'currentColor' : 'none'} /> म्याच खोज्नुहोस्
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
        </div>
      ) : displayProfiles.length === 0 ? (
        <div className="text-center py-20 bg-white dark:bg-zinc-900 rounded-3xl border border-dashed border-zinc-300 dark:border-zinc-800">
          <Search className="mx-auto mb-4 text-zinc-400" size={48} />
          <p className="text-zinc-500">कुनै प्रोफाइल भेटिएन।</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {displayProfiles.map(p => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 1 }}
              className="card group overflow-hidden"
            >
              <div className="relative h-72 w-full bg-zinc-100 dark:bg-zinc-800">
                {p.privacySettings?.showPhoto ? (
                  <Image
                    src={p.photos?.profileUrl || 'https://picsum.photos/seed/avatar/400/400'}
                    alt={p.fullName}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    referrerPolicy="no-referrer"
                  />
                ) : (
                  <div className="flex items-center justify-center h-full">
                    <UserIcon size={64} className="text-zinc-400" />
                  </div>
                )}
                {view === 'matches' && (
                  <div className="absolute top-4 right-4 bg-pink-600 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg">
                    {Math.round(calculateMatch(p))}% Match
                  </div>
                )}
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <h3 className="text-xl font-bold">{p.fullName}</h3>
                  <p className="text-sm text-zinc-500">{p.age} वर्ष, {p.gender} | {p.caste}</p>
                </div>
                
                <div className="space-y-2 text-sm">
                  <p><strong>देश:</strong> {p.currentCountry}</p>
                  <p><strong>पेशा:</strong> {p.profession}</p>
                  <p><strong>शिक्षा:</strong> {p.education}</p>
                </div>

                <button
                  onClick={() => handleContact(p)}
                  className="w-full btn-primary flex items-center justify-center gap-2"
                >
                  <MessageCircle size={18} /> WhatsApp मा सम्पर्क गर्नुहोस्
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
