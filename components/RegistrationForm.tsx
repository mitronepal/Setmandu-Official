'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { motion } from 'motion/react';
import { uploadImage } from '@/lib/storage';
import { db, auth } from '@/lib/firebase';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Loader2, Upload, CheckCircle2 } from 'lucide-react';
import { handleFirestoreError, OperationType } from '@/lib/error-handler';

const formSchema = z.object({
  fullName: z.string().min(2, 'पूरा नाम अनिवार्य छ'),
  currentCountry: z.string().min(1, 'हालको देश अनिवार्य छ'),
  permanentAddress: z.string().min(1, 'स्थायी ठेगाना अनिवार्य छ'),
  gender: z.string().min(1, 'लिङ्ग छान्नुहोस्'),
  age: z.number().min(18, 'उमेर १८ भन्दा बढी हुनुपर्छ'),
  maritalStatus: z.string().min(1, 'वैवाहिक स्थिति अनिवार्य छ'),
  caste: z.string().min(1, 'जात/जाति अनिवार्य छ'),
  children: z.string().min(1, 'सन्तानको जानकारी अनिवार्य छ'),
  education: z.string().min(1, 'शैक्षिक योग्यता अनिवार्य छ'),
  profession: z.string().min(1, 'पेशा अनिवार्य छ'),
  preferredAge: z.string().min(1, 'रोजाइको उमेर अनिवार्य छ'),
  preferredCaste: z.string().min(1, 'रोजाइको जात अनिवार्य छ'),
  preferredCountry: z.string().min(1, 'रोजाइको देश अनिवार्य छ'),
  idealPartner: z.string().min(10, 'आदर्श जोडीको बारेमा थोरै लेख्नुहोस्'),
});

type FormData = z.infer<typeof formSchema>;

interface RegistrationFormProps {
  onSuccess: () => void;
}

export const RegistrationForm: React.FC<RegistrationFormProps> = ({ onSuccess }) => {
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photos, setPhotos] = useState<{ profile?: File; citizenship?: File; payment?: File }>({});
  const [paymentMethod, setPaymentMethod] = useState<string | null>(null);

  const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
    resolver: zodResolver(formSchema),
  });

  const inputClasses = "w-full p-4 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-950 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all outline-none";
  const labelClasses = "block text-sm font-bold mb-2 text-zinc-700 dark:text-zinc-300 ml-1";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: 'profile' | 'citizenship' | 'payment') => {
    if (e.target.files?.[0]) {
      setPhotos(prev => ({ ...prev, [type]: e.target.files![0] }));
    }
  };

  const onSubmit = async (data: FormData) => {
    if (!photos.profile || !photos.citizenship || !photos.payment) {
      alert('कृपया सबै आवश्यक फोटोहरू अपलोड गर्नुहोस्');
      return;
    }

    setIsSubmitting(true);
    try {
      const user = auth.currentUser;
      if (!user) throw new Error('User not authenticated');

      const profileUrl = await uploadImage(photos.profile, `users/${user.uid}/profile.jpg`);
      const citizenshipUrl = await uploadImage(photos.citizenship, `users/${user.uid}/citizenship.jpg`);
      const paymentUrl = await uploadImage(photos.payment, `users/${user.uid}/payment.jpg`);

      await setDoc(doc(db, 'users', user.uid), {
        ...data,
        uid: user.uid,
        photos: {
          profileUrl,
          citizenshipUrl,
          paymentUrl,
        },
        status: 'pending',
        isActivated: false,
        role: 'user',
        privacySettings: {
          showPhoto: true,
          showDetails: true,
          showPreferences: true,
        },
        createdAt: serverTimestamp(),
      });

      onSuccess();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `users/${auth.currentUser?.uid}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto card p-10">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
        {step === 1 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h3 className="text-2xl font-black font-serif text-emerald-600 mb-6">व्यक्तिगत विवरण</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClasses}>पूर्ण नाम</label>
                <input {...register('fullName')} className={inputClasses} placeholder="John Doe" />
                {errors.fullName && <p className="text-red-500 text-xs mt-2 ml-1">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className={labelClasses}>हालको देश</label>
                <input {...register('currentCountry')} className={inputClasses} placeholder="Nepal" />
              </div>
              <div>
                <label className={labelClasses}>स्थायी ठेगाना</label>
                <input {...register('permanentAddress')} className={inputClasses} placeholder="Kathmandu" />
              </div>
              <div>
                <label className={labelClasses}>लिङ्ग</label>
                <select {...register('gender')} className={inputClasses}>
                  <option value="">छान्नुहोस्</option>
                  <option value="Male">पुरुष (Male)</option>
                  <option value="Female">महिला (Female)</option>
                  <option value="Other">अन्य (Other)</option>
                </select>
              </div>
              <div>
                <label className={labelClasses}>उमेर</label>
                <input type="number" {...register('age', { valueAsNumber: true })} className={inputClasses} />
              </div>
              <div>
                <label className={labelClasses}>वैवाहिक स्थिति</label>
                <select {...register('maritalStatus')} className={inputClasses}>
                  <option value="">छान्नुहोस्</option>
                  <option value="Single">अविवाहित (Single)</option>
                  <option value="Divorced">सम्बन्ध विच्छेद भएको (Divorced)</option>
                  <option value="Widowed">विधवा/विदुर (Widowed)</option>
                </select>
              </div>
              <div>
                <label className={labelClasses}>जात/जाति</label>
                <input {...register('caste')} className={inputClasses} />
              </div>
              <div>
                <label className={labelClasses}>सन्तान</label>
                <input {...register('children')} className={inputClasses} placeholder="छैन वा संख्या लेख्नुहोस्" />
              </div>
              <div>
                <label className={labelClasses}>शैक्षिक योग्यता</label>
                <input {...register('education')} className={inputClasses} />
              </div>
              <div>
                <label className={labelClasses}>पेशा</label>
                <input {...register('profession')} className={inputClasses} />
              </div>
            </div>
            <button type="button" onClick={() => setStep(2)} className="w-full btn-primary mt-6">अर्को (Next)</button>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <h3 className="text-2xl font-black font-serif text-emerald-600 mb-6">जोडीको प्राथमिकता</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className={labelClasses}>रोजाइको उमेर</label>
                <input {...register('preferredAge')} className={inputClasses} />
              </div>
              <div>
                <label className={labelClasses}>रोजाइको जात</label>
                <input {...register('preferredCaste')} className={inputClasses} />
              </div>
              <div>
                <label className={labelClasses}>रोजाइको देश</label>
                <input {...register('preferredCountry')} className={inputClasses} />
              </div>
            </div>
            <div>
              <label className={labelClasses}>आदर्श जोडी</label>
              <textarea {...register('idealPartner')} rows={4} className={inputClasses} placeholder="तपाईं कस्तो जोडी चाहनुहुन्छ? विस्तारमा लेख्नुहोस्..." />
            </div>
            <div className="flex gap-4">
              <button type="button" onClick={() => setStep(1)} className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 rounded-2xl font-bold">पछाडि</button>
              <button type="button" onClick={() => setStep(3)} className="flex-1 btn-primary">अर्को</button>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
            <h3 className="text-2xl font-black font-serif text-emerald-600 mb-6">फोटो र भुक्तानी</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2rem] p-8 text-center hover:border-emerald-500/50 transition-colors bg-zinc-50/50 dark:bg-zinc-950/50">
                <label className="cursor-pointer block">
                  <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Upload className="text-emerald-600" size={24} />
                  </div>
                  <span className="text-sm font-bold block mb-1">प्रोफाइल फोटो</span>
                  <p className="text-xs text-zinc-500">तपाईंको स्पष्ट फोटो</p>
                  <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'profile')} accept="image/*" />
                  {photos.profile && <p className="text-xs text-emerald-500 mt-3 font-bold flex items-center justify-center gap-1"><CheckCircle2 size={14} /> {photos.profile.name}</p>}
                </label>
              </div>

              <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2rem] p-8 text-center hover:border-emerald-500/50 transition-colors bg-zinc-50/50 dark:bg-zinc-950/50">
                <label className="cursor-pointer block">
                  <div className="w-12 h-12 bg-zinc-100 dark:bg-zinc-800 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Upload className="text-zinc-600" size={24} />
                  </div>
                  <span className="text-sm font-bold block mb-1">नागरिकताको फोटो</span>
                  <p className="text-xs text-zinc-500">प्रमाणीकरणको लागि (गोप्य रहनेछ)</p>
                  <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'citizenship')} accept="image/*" />
                  {photos.citizenship && <p className="text-xs text-emerald-500 mt-3 font-bold flex items-center justify-center gap-1"><CheckCircle2 size={14} /> {photos.citizenship.name}</p>}
                </label>
              </div>
            </div>

            <div className="bg-zinc-100 dark:bg-zinc-800/50 p-8 rounded-[2.5rem] space-y-6">
              <h4 className="text-lg font-black font-serif">भुक्तानी विकल्प (रु २,०००)</h4>
              <div className="flex gap-3">
                {['eSewa', 'Khalti', 'Banking'].map(m => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`flex-1 py-3 rounded-xl text-sm font-bold transition-all ${paymentMethod === m ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-600/20' : 'bg-white dark:bg-zinc-800 text-zinc-500'}`}
                  >
                    {m}
                  </button>
                ))}
              </div>

              {paymentMethod && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-6 bg-white dark:bg-zinc-900 rounded-2xl border border-zinc-200 dark:border-zinc-800 text-center space-y-4">
                  <p className="text-sm font-bold">QR Code स्क्यान गर्नुहोस्:</p>
                  <div className="w-40 h-40 bg-zinc-100 dark:bg-zinc-800 mx-auto rounded-2xl flex items-center justify-center text-xs text-zinc-400 border border-dashed border-zinc-300 dark:border-zinc-700">
                    [QR CODE HERE]
                  </div>
                  <div className="text-xs space-y-1 text-zinc-500">
                    <p>फोन नम्बर: <span className="font-bold text-zinc-900 dark:text-zinc-100">98XXXXXXXX</span></p>
                    <p>खाता नम्बर: <span className="font-bold text-zinc-900 dark:text-zinc-100">XXXXXXXXXXXXXX</span></p>
                  </div>
                </motion.div>
              )}

              <div className="border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[2rem] p-8 text-center bg-white dark:bg-zinc-900 hover:border-emerald-500/50 transition-colors">
                <label className="cursor-pointer block">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <Upload className="text-blue-600" size={24} />
                  </div>
                  <span className="text-sm font-bold block mb-1">भुक्तानीको स्क्रिनसट</span>
                  <input type="file" className="hidden" onChange={(e) => handleFileChange(e, 'payment')} accept="image/*" />
                  {photos.payment && <p className="text-xs text-emerald-500 mt-3 font-bold flex items-center justify-center gap-1"><CheckCircle2 size={14} /> {photos.payment.name}</p>}
                </label>
              </div>
            </div>

            <div className="flex gap-4">
              <button type="button" onClick={() => setStep(2)} className="flex-1 py-4 bg-zinc-100 dark:bg-zinc-800 rounded-2xl font-bold">पछाडि</button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex-1 btn-primary flex items-center justify-center gap-2 py-4"
              >
                {isSubmitting ? <Loader2 className="animate-spin" /> : 'फारम बुझाउनुहोस्'}
              </button>
            </div>
          </motion.div>
        )}
      </form>
    </div>
  );
};
