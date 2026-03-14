'use client';

import React, { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, query, getDocs, updateDoc, doc, deleteDoc, where } from 'firebase/firestore';
import { motion } from 'motion/react';
import { Check, X, Trash2, Send, ExternalLink, ShieldCheck } from 'lucide-react';
import { generateActivationCode } from '@/lib/utils';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';

export const AdminPanel: React.FC = () => {
  const [pendingUsers, setPendingUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'users'), where('status', '==', 'pending'));
      const snap = await getDocs(q);
      setPendingUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchPending();
    };
    load();
  }, []);

  const handleVerify = async (userId: string) => {
    const code = generateActivationCode();
    try {
      await updateDoc(doc(db, 'users', userId), {
        status: 'verified',
        activationCode: code,
      });
      alert(`User Verified! Activation Code: ${code}\nPlease send this to the user.`);
      fetchPending();
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    }
  };

  const handleDelete = async (userId: string) => {
    if (confirm('Are you sure you want to delete this user?')) {
      try {
        await deleteDoc(doc(db, 'users', userId));
        fetchPending();
      } catch (error) {
        handleFirestoreError(error, OperationType.DELETE, `users/${userId}`);
      }
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <ShieldCheck className="text-emerald-600" /> Admin Dashboard
        </h2>
        <button onClick={fetchPending} className="text-sm bg-zinc-200 dark:bg-zinc-800 px-4 py-2 rounded-lg">Refresh</button>
      </div>

      {loading ? (
        <p>Loading pending forms...</p>
      ) : pendingUsers.length === 0 ? (
        <p className="text-zinc-500">No pending verification requests.</p>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {pendingUsers.map(u => (
            <motion.div
              key={u.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-zinc-900 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm"
            >
              <div className="flex flex-wrap gap-6">
                <div className="flex-1 space-y-2">
                  <h3 className="text-lg font-bold">{u.fullName} ({u.age}, {u.gender})</h3>
                  <p className="text-sm text-zinc-500">{u.currentCountry} | {u.permanentAddress}</p>
                  <p className="text-sm"><strong>Caste:</strong> {u.caste} | <strong>Profession:</strong> {u.profession}</p>
                  <div className="flex gap-2 pt-2">
                    <a href={u.photos?.citizenshipUrl} target="_blank" rel="noreferrer" className="text-xs bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full flex items-center gap-1">
                      Citizenship <ExternalLink size={12} />
                    </a>
                    <a href={u.photos?.paymentUrl} target="_blank" rel="noreferrer" className="text-xs bg-zinc-100 dark:bg-zinc-800 px-3 py-1 rounded-full flex items-center gap-1">
                      Payment <ExternalLink size={12} />
                    </a>
                  </div>
                </div>
                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => handleVerify(u.id)}
                    className="bg-emerald-600 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
                  >
                    <Check size={16} /> Verify & Generate Code
                  </button>
                  <button
                    onClick={() => handleDelete(u.id)}
                    className="bg-red-100 text-red-600 dark:bg-red-900/30 px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2"
                  >
                    <Trash2 size={16} /> Delete User
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};
