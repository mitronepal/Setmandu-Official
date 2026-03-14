'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useFirebase } from '@/components/FirebaseProvider';
import { RegistrationForm } from '@/components/RegistrationForm';
import { ActivationSystem } from '@/components/ActivationSystem';
import { UserDashboard } from '@/components/UserDashboard';
import { AdminPanel } from '@/components/AdminPanel';
import { auth } from '@/lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut } from 'firebase/auth';
import { LogIn, LogOut, UserPlus, Key, Shield, Heart, Loader2 } from 'lucide-react';

export default function HomePage() {
  const { user, profile, loading, isAdmin } = useFirebase();
  const [view, setView] = useState<'home' | 'form' | 'activate' | 'admin'>('home');

  const handleGoogleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error('Login error:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="w-24 h-24 bg-emerald-100 dark:bg-emerald-900/30 rounded-3xl flex items-center justify-center mx-auto mb-6 animate-float">
            <Heart className="text-emerald-600" size={48} fill="currentColor" />
          </div>
          <h1 className="text-6xl font-black tracking-tighter font-serif">Setmandu</h1>
          <p className="text-xl text-zinc-500 max-w-md mx-auto">नेपालको आधुनिक र भरपर्दो वैवाहिक जोडी खोज्ने प्लेटफर्म।</p>
        </motion.div>

        <button
          onClick={handleGoogleLogin}
          className="flex items-center gap-3 px-10 py-5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-2xl font-bold shadow-2xl hover:scale-105 transition-all active:scale-95"
        >
          <LogIn size={20} /> Google बाट लगइन गर्नुहोस्
        </button>
      </div>
    );
  }

  // Admin View
  if (isAdmin && view === 'admin') {
    return (
      <div className="min-h-screen">
        <nav className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-white dark:bg-zinc-950 sticky top-0 z-10">
          <h1 className="font-bold text-xl">Setmandu Admin</h1>
          <div className="flex gap-2">
            <button onClick={() => setView('home')} className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg text-sm font-bold">Back to App</button>
            <button onClick={() => signOut(auth)} className="px-4 py-2 bg-red-100 text-red-600 dark:bg-red-900/30 rounded-lg text-sm font-bold flex items-center gap-2"><LogOut size={16} /> Logout</button>
          </div>
        </nav>
        <AdminPanel />
      </div>
    );
  }

  // Main Logic
  return (
    <div className="min-h-screen pb-20">
      <nav className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center glass sticky top-0 z-50">
        <div className="flex items-center gap-2">
          <Heart className="text-emerald-600 animate-pulse" fill="currentColor" />
          <h1 className="font-black text-2xl tracking-tight font-serif hidden sm:block">Setmandu</h1>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <button onClick={() => setView('admin')} className="p-2 bg-zinc-100 dark:bg-zinc-800 rounded-lg text-zinc-600 dark:text-zinc-400"><Shield size={20} /></button>
          )}
          <span className="text-sm font-medium hidden md:block">{user.displayName}</span>
          <button onClick={() => signOut(auth)} className="p-2 bg-red-50 dark:bg-red-900/20 text-red-600 rounded-lg"><LogOut size={20} /></button>
        </div>
      </nav>

      <main className="p-6">
        <AnimatePresence mode="wait">
          {/* If no profile, show options */}
          {!profile && view === 'home' && (
            <motion.div
              key="no-profile"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 py-12"
            >
              <button
                onClick={() => setView('form')}
                className="p-12 card text-center space-y-4 group"
              >
                <div className="w-20 h-20 bg-emerald-100 dark:bg-emerald-900/30 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform shadow-inner">
                  <UserPlus className="text-emerald-600" size={40} />
                </div>
                <h2 className="text-2xl font-bold font-serif">नयाँ फारम भर्नुहोस्</h2>
                <p className="text-zinc-500">तपाईंको विवरणहरू भर्नुहोस् र जोडी खोज्न सुरु गर्नुहोस्।</p>
                <div className="pt-4 text-emerald-600 font-bold group-hover:translate-x-2 transition-transform">Fill New Form →</div>
              </button>

              <button
                onClick={() => setView('activate')}
                className="p-12 card text-center space-y-4 group"
              >
                <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-2xl flex items-center justify-center mx-auto group-hover:scale-110 transition-transform shadow-inner">
                  <Key className="text-blue-600" size={40} />
                </div>
                <h2 className="text-2xl font-bold font-serif">एक्टिभेसन कोड हाल्नुहोस्</h2>
                <p className="text-zinc-500">यदि तपाईंले पहिले नै फारम भरिसक्नुभएको छ भने यहाँ कोड हाल्नुहोस्।</p>
                <div className="pt-4 text-blue-600 font-bold group-hover:translate-x-2 transition-transform">Enter Activation Code →</div>
              </button>
            </motion.div>
          )}

          {/* Registration Form */}
          {!profile && view === 'form' && (
            <motion.div key="form" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="mb-8 flex items-center gap-4 max-w-2xl mx-auto">
                <button onClick={() => setView('home')} className="p-2 bg-zinc-200 dark:bg-zinc-800 rounded-full">←</button>
                <h2 className="text-2xl font-bold">नयाँ दर्ता (New Registration)</h2>
              </div>
              <RegistrationForm onSuccess={() => setView('home')} />
            </motion.div>
          )}

          {/* Activation System */}
          {!profile && view === 'activate' && (
            <motion.div key="activate" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="mb-8 flex items-center gap-4 max-w-md mx-auto">
                <button onClick={() => setView('home')} className="p-2 bg-zinc-200 dark:bg-zinc-800 rounded-full">←</button>
                <h2 className="text-2xl font-bold">एक्टिभेसन (Activation)</h2>
              </div>
              <ActivationSystem userId={user.uid} onSuccess={() => setView('home')} />
            </motion.div>
          )}

          {/* Profile Pending Verification */}
          {profile && profile.status === 'pending' && (
            <motion.div key="pending" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="max-w-md mx-auto py-20 text-center space-y-6">
              <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/30 rounded-full flex items-center justify-center mx-auto">
                <Loader2 className="text-amber-600 animate-spin" size={40} />
              </div>
              <h2 className="text-3xl font-bold">प्रतीक्षा गर्नुहोस् (Please Wait)</h2>
              <p className="text-zinc-500">तपाईंको फारम एडमिनद्वारा प्रमाणीकरण हुँदैछ। प्रमाणीकरण पछि तपाईंले ह्वाट्सएप वा इमेलमा कोड प्राप्त गर्नुहुनेछ।</p>
              <div className="p-4 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-900/30 rounded-2xl text-amber-700 dark:text-amber-400 text-sm">
                प्रमाणीकरण हुन २४-४८ घण्टा लाग्न सक्छ।
              </div>
            </motion.div>
          )}

          {/* Profile Verified but not Activated */}
          {profile && profile.status === 'verified' && !profile.isActivated && (
            <motion.div key="activate-verified" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <ActivationSystem userId={user.uid} onSuccess={() => setView('home')} />
            </motion.div>
          )}

          {/* Dashboard (Activated) */}
          {profile && profile.isActivated && (
            <motion.div key="dashboard" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              <UserDashboard currentUser={profile} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
