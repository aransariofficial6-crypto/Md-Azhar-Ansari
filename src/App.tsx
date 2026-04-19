import React, { useState, useEffect, useRef } from 'react';
import { 
  Heart, 
  Baby,
  Stethoscope, 
  Activity, 
  Phone, 
  MapPin, 
  Upload, 
  MessageSquare, 
  X, 
  Send,
  Image as ImageIcon,
  Video as VideoIcon,
  Trash2,
  Lock,
  Menu,
  ChevronRight,
  LogOut,
  Sparkles,
  Microscope,
  FlaskConical,
  Syringe,
  Bed,
  Clock,
  Instagram,
  User as UserIcon,
  ShieldAlert,
  ArrowRight,
  Star,
  Quote
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  db, 
  auth, 
  storage,
  googleProvider, 
  signInWithPopup, 
  collection, 
  addDoc, 
  query, 
  orderBy, 
  onSnapshot, 
  deleteDoc, 
  doc, 
  serverTimestamp,
  ref,
  uploadBytes,
  getDownloadURL
} from './lib/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { cn } from './lib/utils';
import { GoogleGenAI } from "@google/genai";
import Markdown from 'react-markdown';

// --- Constants & Types ---
const ADMIN_EMAIL = 'ar.ansariofficial6@gmail.com';

interface MediaItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  description?: string;
  title?: string;
  uploadedAt: any;
}

interface Review {
  id: string;
  name: string;
  rating: number;
  comment: string;
  createdAt: any;
  userPhoto?: string;
}

interface Message {
  role: 'user' | 'model';
  text: string;
}

// --- Components ---

  const Logo = ({ branding, className = "", size = "md" }: { branding: { logoUrl?: string }; className?: string; size?: "sm" | "md" | "lg" }) => {
    const pixelSize = size === "sm" ? 44 : size === "md" ? 80 : 160;
    
    return (
      <div className={cn("flex items-center gap-5", className)}>
        <div className="relative group shrink-0" style={{ width: pixelSize, height: pixelSize }}>
          {branding.logoUrl ? (
            <img 
              src={branding.logoUrl} 
              alt="Hospital Logo" 
              className="w-full h-full object-contain rounded-2xl shadow-xl border-2 border-natural-border bg-white p-2" 
              referrerPolicy="no-referrer"
            />
          ) : (
            <svg viewBox="0 0 120 120" className="absolute inset-0 w-full h-full drop-shadow-[0_15px_40px_rgba(220,38,38,0.15)] transform transition-all duration-700 group-hover:scale-110">
              <defs>
                <linearGradient id="medGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#059669" />
                  <stop offset="100%" stopColor="#065f46" />
                </linearGradient>
                <filter id="softGlow" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="3" result="blur" />
                  <feComposite in="SourceGraphic" in2="blur" operator="over" />
                </filter>
              </defs>
              {/* Premium Shield Base */}
              <rect x="10" y="10" width="100" height="100" rx="35" fill="white" stroke="#E5E7EB" strokeWidth="1" />
              <circle cx="60" cy="60" r="48" fill="url(#medGrad)" className="opacity-10" />
              
              {/* Professional Medical Cross Surround (Green) */}
              <path 
                d="M60,15 L105,40 L105,80 L60,105 L15,80 L15,40 Z" 
                fill="none" 
                stroke="url(#medGrad)" 
                strokeWidth="2" 
                className="opacity-20"
              />

              {/* Central Iconic Cross (Green) */}
              <rect x="52" y="32" width="16" height="56" rx="4" fill="#059669" />
              <rect x="32" y="52" width="56" height="16" rx="4" fill="#059669" />
              
              {/* The Vitality Pulse (Red) */}
              <path 
                d="M25,60 H42 L48,40 L56,80 L62,60 L66,55 L70,65 L88,60" 
                fill="none" 
                stroke="#DC2626" 
                strokeWidth="5" 
                strokeLinecap="round" 
                strokeLinejoin="round"
                filter="url(#softGlow)"
                className="animate-[pulse_2s_ease-in-out_infinite]"
              />
              
              {/* Premium Accent */}
              <circle cx="60" cy="60" r="56" fill="none" stroke="#DC2626" strokeWidth="1" strokeDasharray="4 8" className="opacity-20" />
            </svg>
          )}
        </div>
        
        <div className="flex flex-col">
          <h1 className={cn(
            "font-black tracking-tighter text-natural-primary leading-[0.8] uppercase",
            size === "sm" ? "text-xl" : size === "md" ? "text-5xl" : "text-7xl"
          )}>
            Max Care
          </h1>
          <div className="flex items-center gap-3 mt-2">
            <span className="h-[2px] w-6 bg-natural-secondary rounded-full" />
            <p className={cn(
              "font-bold uppercase tracking-[0.3em] text-natural-secondary whitespace-nowrap",
              size === "sm" ? "text-[6px]" : size === "md" ? "text-[10px]" : "text-sm"
            )}>
              Diagnostic Center <span className="text-natural-primary/50">&</span> Hospital
            </p>
          </div>
        </div>
      </div>
    );
  };

const Navbar = ({ branding, user, onLogin, onLogout }: { branding: { logoUrl?: string }; user: User | null; onLogin: () => void; onLogout: () => void }) => {
  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-natural-surface/80 backdrop-blur-md border-b border-natural-border">
      <div className="max-w-7xl mx-auto px-4 h-24 flex items-center justify-between">
        <Logo branding={branding} size="md" />

        <div className="hidden md:flex items-center gap-8 text-[11px] font-black uppercase tracking-widest text-natural-text/50">
          <a href="#home" className="hover:text-natural-primary transition-colors">Home</a>
          <a href="#services" className="hover:text-natural-primary transition-colors">Services</a>
          <a href="#doctors" className="hover:text-natural-primary transition-colors">Doctors</a>
          <a href="#gallery" className="hover:text-natural-primary transition-colors">Gallery</a>
          <a href="#reviews" className="hover:text-natural-primary transition-colors">Reviews</a>
          <a href="#contact" className="hover:text-natural-primary transition-colors">Contact</a>
        </div>

        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 bg-natural-muted p-1 pr-3 rounded-full border border-natural-border">
              <img src={user.photoURL || ""} alt="Avatar" className="w-8 h-8 rounded-full border border-natural-border shadow-sm" />
              {user.email === ADMIN_EMAIL && (
                <span className="text-[9px] bg-natural-primary text-white px-2 py-0.5 rounded-full font-black uppercase tracking-widest">Admin</span>
              )}
              <button 
                onClick={onLogout}
                className="p-1.5 text-natural-text/40 hover:text-red-500 transition-colors"
                title="Logout"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <button 
              onClick={onLogin}
              className="px-5 py-2.5 bg-natural-primary text-white rounded-full text-xs font-black uppercase tracking-widest hover:bg-natural-primary/90 transition-all flex items-center gap-2 shadow-md shadow-natural-primary/20"
            >
              <Lock size={14} />
              Staff Access
            </button>
          )}
        </div>
      </div>
    </nav>
  );
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', text: 'Namaste! Welcome to Max Care Hospital. How can I assist you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setIsLoading(true);

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: `You are the AI assistant for "Max Care Hospital & Diagnostic Centre". 
          Location: Karkat More, Bijupara, Ranchi, Jharkhand - 835214.
          Core Services: 
          - OPD (Outpatient Dept): General & Specialist Consultations
          - Pathology Lab: Full-Range Blood & Fluid Tests
          - ICU Critical Care: 24/7 Monitored Critical Support
          - Pharmacy: In-House Prescription Services
          - X-Ray Services: Digital Imaging & Diagnostics
          - Ultra Sound: High-Resolution Sonography
          - Doctor Consultation: Expert Diagnoses and Plans
          - Emergency & Trauma Centre: Immediate Emergency Response
          - Deluxe Cabin: Premium Patient Comfort
          - Modular Operation Theatre: Advanced, Sterile Surgical Suites
          - General Wards: Affordable In-Patient Care
          
          Medical Specialists:
          - DR. V. KUMAR (MS.FIAGS SURGEON)
          - DR. SHERAN ALI (MS.ORTHO)
          - DR. TAREEQUE ANWAR (MBBS)
          - DR. NIRAJ ANAND (MS.SURGEON)
          - DR. SUSHUL KUMAR (MS.SURGEON)
          - DR. CHANDAN JHA (ANESTHESIA)
          - DR. SMRITI RAJ (MS.OBS, GYN)
          - DR. ABUTALHA
          - DR. HANIF
          
          Phone Numbers: 9608663479 (Emergency), 6201224322 (Logistics).
          Opening Hours: 24/7 for emergencies.
          Aesthetic: Dynamic Medical Green (Trust) & Vitality Red (Life). Set against a warm premium cream background.
          Tone: Professional, helpful, empathetic, and knowledgeable.
          Instagram: @max_care_diagnostics`
        },
        contents: [...messages.map(m => ({ role: m.role, parts: [{ text: m.text }] })), { role: 'user', parts: [{ text: userMessage }] }]
      });

      setMessages(prev => [...prev, { role: 'model', text: response.text || "Pardon? Main samajh nahi paaya. Kripya fir se puche." }]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { role: 'model', text: "Server se connect karne me dikkat ho rahi hai. Kripya thodi der baad koshish karein." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-natural-primary text-white rounded-full flex items-center justify-center shadow-xl hover:scale-105 transition-transform z-40 group"
      >
        <MessageSquare size={32} />
        <span className="absolute right-full mr-4 bg-natural-text text-white text-[10px] font-black uppercase tracking-widest px-3 py-2 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-lg">Chat with us</span>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed bottom-28 right-8 w-[400px] max-w-[calc(100vw-64px)] h-[550px] bg-natural-surface rounded-[24px] shadow-2xl z-50 flex flex-col border border-natural-border overflow-hidden"
          >
            {/* Header */}
            <div className="bg-natural-primary p-5 flex items-center justify-between text-white">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Sparkles size={20} />
                </div>
                <div>
                  <h3 className="font-bold text-base leading-none">MaxHealth AI</h3>
                  <p className="text-[10px] font-bold uppercase tracking-widest opacity-60 mt-1">Ready to help</p>
                </div>
              </div>
              <button onClick={() => setIsOpen(false)} className="p-2 hover:bg-white/10 rounded-xl transition-colors">
                <X size={20} />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-5 space-y-5 bg-natural-muted/30">
              {messages.map((m, i) => (
                <div key={i} className={cn("flex", m.role === 'user' ? "justify-end" : "justify-start")}>
                  <div className={cn(
                    "max-w-[85%] px-5 py-3 rounded-2xl text-[13px] shadow-sm leading-relaxed",
                    m.role === 'user' ? "bg-natural-primary text-white" : "bg-natural-muted text-natural-text border border-natural-border"
                  )}>
                    <div className={cn("markdown-body prose prose-sm max-w-none", m.role === 'user' ? "prose-invert" : "")}>
                      <Markdown>
                        {m.text}
                      </Markdown>
                    </div>
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-natural-muted border border-natural-border px-5 py-3.5 rounded-2xl shadow-sm flex gap-1.5">
                    <span className="w-2 h-2 bg-natural-primary/40 rounded-full animate-bounce [animation-delay:-0.3s]" />
                    <span className="w-2 h-2 bg-natural-primary/40 rounded-full animate-bounce [animation-delay:-0.15s]" />
                    <span className="w-2 h-2 bg-natural-primary/40 rounded-full animate-bounce" />
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="p-5 border-t border-natural-border bg-natural-surface">
              <div className="relative">
                <input 
                  type="text" 
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Type your question..."
                  className="w-full pl-5 pr-14 py-4 bg-natural-muted/50 border border-natural-border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-natural-primary/10 focus:border-natural-primary transition-all shadow-inner"
                />
                <button 
                  onClick={handleSend}
                  disabled={isLoading || !input.trim()}
                  className="absolute right-2 top-2 p-2.5 text-natural-primary hover:bg-natural-accent rounded-full disabled:text-gray-300 disabled:hover:bg-transparent transition-colors"
                >
                  <Send size={20} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [media, setMedia] = useState<MediaItem[]>([]);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [uploadData, setUploadData] = useState({ url: '', type: 'image' as const, title: '', description: '' });
  const [reviewInput, setReviewInput] = useState({ rating: 5, comment: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [notification, setNotification] = useState<{ type: 'success' | 'error', text: string } | null>(null);
  const [branding, setBranding] = useState<{ logoUrl?: string }>({});
  const [logoInput, setLogoInput] = useState('');
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);

  useEffect(() => {
    if (notification) {
      const timer = setTimeout(() => setNotification(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [notification]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => setUser(u));
    
    // Use serverTimestamps: 'estimate' to show immediate client updates
    const qMedia = collection(db, 'media');
    const unsubMedia = onSnapshot(qMedia, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data({ serverTimestamps: 'estimate' }) 
      } as MediaItem));
      
      docs.sort((a, b) => {
        const timeA = a.uploadedAt?.toMillis?.() || Date.now();
        const timeB = b.uploadedAt?.toMillis?.() || Date.now();
        return timeB - timeA;
      });
      setMedia(docs);
    });

    const qReviews = collection(db, 'reviews');
    const unsubReviews = onSnapshot(qReviews, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({ 
        id: doc.id, 
        ...doc.data({ serverTimestamps: 'estimate' }) 
      } as Review));
      
      docs.sort((a, b) => {
        const timeA = a.createdAt?.toMillis?.() || Date.now();
        const timeB = b.createdAt?.toMillis?.() || Date.now();
        return timeB - timeA;
      });
      setReviews(docs);
    }, (err) => {
      console.error("Reviews Snapshot Error:", err);
    });

    const unsubBranding = onSnapshot(doc(db, 'config', 'branding'), (snapshot) => {
      if (snapshot.exists()) {
        setBranding(snapshot.data());
        setLogoInput(snapshot.data().logoUrl || '');
      }
    });

    return () => { unsub(); unsubMedia(); unsubReviews(); unsubBranding(); };
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      if (err.code === 'auth/popup-closed-by-user') {
        return;
      }
      console.error(err);
    }
  };

  const handleLogout = () => signOut(auth);

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setNotification({ type: 'error', text: 'Kripya Login karein (Admin account se).' });
      return;
    }
    if (user.email !== ADMIN_EMAIL) {
      setNotification({ type: 'error', text: 'Authorization Failed: Management access blocked for public.' });
      return;
    }
    if ((!uploadData.url && !mediaFile) || isSubmitting) {
      setNotification({ type: 'error', text: 'Kripya koi File select karein ya URL dalein.' });
      return;
    }

    setIsSubmitting(true);
    setNotification({ type: 'success', text: 'Processing your upload... please wait.' });
    
    try {
      let finalUrl = uploadData.url;

      if (mediaFile) {
        setNotification({ type: 'success', text: `Uploading ${mediaFile.name} to storage...` });
        const filePath = `gallery/${Date.now()}_${mediaFile.name.replace(/\s+/g, '_')}`;
        const fileRef = ref(storage, filePath);
        
        const uploadResult = await uploadBytes(fileRef, mediaFile);
        finalUrl = await getDownloadURL(uploadResult.ref);
        console.log("File uploaded successfully, URL:", finalUrl);
      }

      if (!finalUrl) {
        throw new Error('Url generation failed. Kripya URL ya File check karein.');
      }

      const payload = {
        url: finalUrl,
        type: uploadData.type,
        title: uploadData.title || (uploadData.type === 'image' ? 'Facility Photo' : 'Facility Video'),
        description: uploadData.description || '',
        uploadedAt: serverTimestamp()
      };

      console.log("Saving to Firestore:", payload);
      const docRef = await addDoc(collection(db, 'media'), payload);
      console.log("Saved metadata with ID:", docRef.id);
      
      setUploadData({ url: '', type: 'image', title: '', description: '' });
      setMediaFile(null);
      setNotification({ type: 'success', text: 'Boom! Media is now live in the journal.' });
    } catch (err: any) {
      console.error("Upload Error Details:", err);
      setNotification({ 
        type: 'error', 
        text: err.message.includes('permission-denied') 
          ? 'Permission Denied! Management and Storage is locked for admin only.' 
          : 'Upload failed! Kripya internet ya file size check karein.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBrandingUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || user.email !== ADMIN_EMAIL || isSubmitting) return;

    setIsSubmitting(true);
    try {
      let finalLogoUrl = logoInput;

      if (logoFile) {
        const logoRef = ref(storage, `branding/logo_${Date.now()}_${logoFile.name}`);
        const uploadResult = await uploadBytes(logoRef, logoFile);
        finalLogoUrl = await getDownloadURL(uploadResult.ref);
      }

      const { setDoc } = await import('firebase/firestore');
      await setDoc(doc(db, 'config', 'branding'), {
        logoUrl: finalLogoUrl || ''
      });
      setLogoInput(finalLogoUrl || '');
      setLogoFile(null);
      setNotification({ type: 'success', text: 'Hospital branding updated!' });
    } catch (err) {
      console.error(err);
      setNotification({ type: 'error', text: 'Could not update branding.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !reviewInput.comment.trim()) {
      setNotification({ type: 'error', text: 'Kripya Login karein aur comment likhein.' });
      return;
    }
    if (isSubmitting) return;

    setIsSubmitting(true);
    try {
      const reviewData = {
        name: user.displayName || 'Verified Patient',
        rating: Number(reviewInput.rating),
        comment: reviewInput.comment.trim(),
        userPhoto: user.photoURL || '',
        createdAt: serverTimestamp()
      };

      await addDoc(collection(db, 'reviews'), reviewData);
      
      setReviewInput({ rating: 5, comment: '' });
      setNotification({ type: 'success', text: 'Shukriya! Aapka review safalta purvak jud chuka hai.' });
    } catch (err: any) {
      console.error("Review Submit Error:", err);
      let errorMsg = 'Review submit karne me dikkat hui.';
      if (err.message.includes('permission-denied')) {
        errorMsg = 'Permission error: Kripya login verify karein.';
      }
      setNotification({ type: 'error', text: errorMsg });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string, coll: 'media' | 'reviews') => {
    if (!user || user.email !== ADMIN_EMAIL) return;
    try {
      await deleteDoc(doc(db, coll, id));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-natural-bg text-natural-text font-sans selection:bg-natural-accent selection:text-natural-primary whitespace-pre-wrap">
      <Navbar branding={branding} user={user} onLogin={handleLogin} onLogout={handleLogout} />

      {/* Notifications */}
      <AnimatePresence>
        {notification && (
          <motion.div 
            initial={{ opacity: 0, y: -100, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -100, x: '-50%' }}
            className={cn(
              "fixed top-32 left-1/2 z-[100] px-8 py-4 rounded-2xl shadow-2xl font-bold flex items-center gap-4 text-sm whitespace-nowrap border",
              notification.type === 'success' ? "bg-natural-primary text-white border-white/20" : "bg-natural-secondary text-white border-white/20"
            )}
          >
            {notification.type === 'success' ? <Sparkles size={18} className="animate-spin" /> : <ShieldAlert size={18} />}
            {notification.text}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Hero Section */}
      <section id="home" className="pt-40 pb-20 px-6">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <motion.div 
            initial={{ opacity: 0, y: 20 }} 
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8"
          >
            <div className="inline-flex items-center gap-3 bg-natural-accent text-natural-primary px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm border border-natural-border">
              <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse" />
              24/7 Premium Diagnostics
            </div>
            <h1 className="text-7xl md:text-9xl font-heading font-black text-natural-text leading-none tracking-tighter">
              Exceptional <br/><span className="text-natural-primary italic font-serif">Healthcare.</span>
            </h1>
            <p className="text-xl text-natural-text/50 max-w-lg leading-relaxed font-medium border-l-4 border-natural-secondary pl-6">
              Expert doctors and advanced diagnostic services at <span className="text-natural-primary font-bold">Max Care Diagnostic Centre & Hospital</span>.
            </p>
            <div className="flex flex-wrap gap-5 pt-4">
              <a href="#contact" className="px-10 py-5 bg-natural-primary text-white rounded-full font-black text-sm uppercase tracking-widest hover:bg-natural-primary/90 transition-all shadow-xl shadow-natural-primary/20 flex items-center gap-3 group">
                Contact Us
                <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </a>
              <div className="flex items-center gap-5 bg-natural-surface p-2.5 pr-8 rounded-full border border-natural-border shadow-sm">
                <div className="w-14 h-14 bg-natural-accent text-natural-primary rounded-full flex items-center justify-center">
                  <Phone size={26} />
                </div>
                <div>
                  <p className="text-[9px] text-natural-text/40 font-black uppercase tracking-widest mb-1">Emergency Service</p>
                  <p className="font-bold text-natural-text text-xl">96086 63479</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative"
          >
            <div className="relative z-10 rounded-[40px] overflow-hidden shadow-2xl border-[12px] border-white ring-1 ring-natural-border">
              <img 
                src="https://picsum.photos/seed/medical-green/800/1000" 
                alt="Hospital Facility" 
                className="w-full h-[600px] object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-natural-primary/90 to-transparent p-10 pt-20">
                <div className="text-white space-y-3">
            <div className="flex gap-3">
              <span className="px-4 py-1.5 bg-white/20 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest border border-white/30">Hormone Lab</span>
              <span className="px-4 py-1.5 bg-natural-secondary/80 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest border border-white/30">24/7 Pharmacy</span>
            </div>
                  <p className="text-2xl font-bold tracking-tight">World-Class Diagnostic Equipment</p>
                </div>
              </div>
            </div>
            {/* Background decorative elements */}
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-natural-primary/10 rounded-full blur-3xl animate-pulse" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-natural-secondary/10 rounded-full blur-3xl scale-125" />
          </motion.div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services" className="bg-natural-surface py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8 mb-20">
            <div className="text-left space-y-6 max-w-2xl">
              <div className="inline-block px-4 py-1.5 bg-natural-accent rounded-full text-[9px] font-black uppercase tracking-widest text-natural-primary border border-natural-border">
                Our Facilities
              </div>
              <h2 className="text-5xl font-bold text-natural-text tracking-tighter">Your Complete <br/>Healthcare Destination</h2>
              <p className="text-natural-text/50 font-medium text-lg">All services under one roof, focusing on accuracy, speed, and patient comfort.</p>
            </div>
            <a href="#contact" className="group flex items-center gap-3 text-xs font-black uppercase tracking-widest text-natural-primary">
              Book Appointment <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </a>
          </div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { title: "OPD Services", desc: "General & Specialist Consultations", icon: <UserIcon size={24} /> },
              { title: "Pathology Lab", desc: "Full-Range Blood & Fluid Tests", icon: <FlaskConical size={24} /> },
              { title: "ICU Critical Care", desc: "24/7 Monitored Critical Support", icon: <Activity size={24} /> },
              { title: "Pharmacy", desc: "In-House Prescription Services", icon: <Syringe size={24} /> },
              { title: "X-Ray Services", desc: "Digital Imaging & Diagnostics", icon: <Stethoscope size={24} /> },
              { title: "Ultra Sound", desc: "High-Resolution Sonography", icon: <Activity size={24} /> },
              { icon: <UserIcon size={24} />, title: "Doctor Consultation", desc: "Expert Diagnoses and Plans" },
              { icon: <ShieldAlert size={24} />, title: "Emergency & Trauma", desc: "Immediate Response 24/7" },
              { icon: <Bed size={24} />, title: "Deluxe Cabin", desc: "Premium Patient Comfort" },
              { icon: <Activity size={24} />, title: "Modular OT", desc: "Advanced Surgical Suites" },
              { icon: <Bed size={24} />, title: "General Wards", desc: "Affordable In-Patient Care" },
            ].map((s, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="p-8 rounded-[24px] bg-natural-bg/50 border border-natural-border hover:shadow-lg hover:border-natural-primary/20 transition-all group"
              >
                <div className="w-12 h-12 bg-natural-accent rounded-xl flex items-center justify-center mb-6 text-natural-primary shadow-sm group-hover:scale-110 transition-transform">
                  {s.icon}
                </div>
                <h3 className="text-lg font-bold mb-2 tracking-tight group-hover:text-natural-primary transition-colors">{s.title}</h3>
                <p className="text-natural-text/40 text-xs leading-relaxed font-medium">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Medical Specialists Section */}
      <section id="doctors" className="py-32 px-6 border-t border-natural-border/30">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-12 mb-20">
            <div className="space-y-6 max-w-2xl">
              <div className="inline-flex items-center gap-3 bg-natural-accent text-natural-primary px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] shadow-sm border border-natural-border">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                Expert Medical Team
              </div>
              <h2 className="text-5xl font-bold tracking-tighter">Our Medical <br/><span className="text-natural-primary italic font-serif">Specialists</span></h2>
              <p className="text-natural-text/40 font-medium text-lg">A dedicated team of senior consultants and surgeons providing world-class care.</p>
            </div>
            <div className="hidden lg:flex items-center gap-6">
              <div className="text-right">
                <p className="text-[10px] font-black uppercase tracking-widest text-natural-text/20 mb-1">Total Expertise</p>
                <p className="text-2xl font-black text-natural-primary">9+ Specialists</p>
              </div>
              <div className="w-12 h-12 rounded-full border-2 border-natural-border flex items-center justify-center text-natural-text/20">
                <Heart size={20} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
            {[
              { name: "DR. V. KUMAR", spec: "MS.FIAGS SURGEON", icon: <Stethoscope size={24} /> },
              { name: "DR. SHERAN ALI", spec: "MS.ORTHO", icon: <Activity size={24} /> },
              { name: "DR. TAREEQUE ANWAR", spec: "MBBS", icon: <UserIcon size={24} /> },
              { name: "DR. NIRAJ ANAND", spec: "MS.SURGEON", icon: <Heart size={24} /> },
              { name: "DR. SUSHUL KUMAR", spec: "MS.SURGEON", icon: <Activity size={24} /> },
              { name: "DR. CHANDAN JHA", spec: "ANESTHESIA", icon: <ShieldAlert size={24} /> },
              { name: "DR. SMRITI RAJ", spec: "MS.OBS, GYN", icon: <Baby size={24} /> },
              { name: "DR. ABUTALHA", spec: "", icon: <UserIcon size={24} /> },
              { name: "DR. HANIF", spec: "", icon: <UserIcon size={24} /> },
            ].map((dr, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group bg-natural-surface p-8 rounded-[38px] border border-natural-border hover:border-natural-primary hover:shadow-2xl hover:shadow-natural-primary/5 transition-all duration-500 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-10 transition-opacity">
                  {dr.icon}
                </div>
                <div className="w-16 h-16 bg-natural-muted rounded-2xl flex items-center justify-center text-natural-primary mb-8 group-hover:bg-natural-primary group-hover:text-white transition-all duration-500">
                  {dr.icon}
                </div>
                <div className="space-y-4">
                  <div>
                    <p className="text-[10px] font-black uppercase tracking-[0.25em] text-natural-text/30 mb-1">Consultant</p>
                    <h3 className="text-xl font-bold tracking-tight text-natural-text leading-tight">{dr.name}</h3>
                  </div>
                  {dr.spec && (
                    <div className="inline-block px-3 py-1 bg-natural-accent rounded-lg text-[9px] font-black uppercase tracking-widest text-natural-primary border border-natural-primary/10">
                      {dr.spec}
                    </div>
                  )}
                </div>
                <div className="mt-8 pt-6 border-t border-natural-border/50 flex items-center justify-between opacity-0 group-hover:opacity-100 transition-opacity">
                   <span className="text-[10px] font-bold text-natural-text/40 uppercase tracking-widest">Available Now</span>
                   <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Admin Panel */}
      {user?.email === ADMIN_EMAIL && (
        <section className="py-32 px-6 bg-natural-muted/50 border-y border-natural-border">
          <div className="max-w-7xl mx-auto space-y-20">
            {/* Logo Management */}
            <div>
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-natural-accent text-natural-primary rounded-2xl flex items-center justify-center shadow-lg">
                  <ImageIcon size={24} />
                </div>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">Logo Branding</h2>
                  <p className="text-natural-text/40 text-sm font-medium">Update the website logo here</p>
                </div>
              </div>
              <form onSubmit={handleBrandingUpdate} className="bg-natural-surface p-10 rounded-[40px] shadow-sm border border-natural-border flex flex-col md:flex-row gap-6 max-w-4xl">
                <div className="flex-1 space-y-3">
                  <label className="text-[10px] uppercase font-black text-natural-text/40 tracking-widest pl-1">Logo URL OR Upload from Device</label>
                  <div className="flex flex-col gap-4">
                    <input 
                      type="text" 
                      value={logoInput}
                      onChange={e => {
                        setLogoInput(e.target.value);
                        setLogoFile(null); // Clear file if URL is typed
                      }}
                      placeholder="https://example.com/logo.png"
                      className="w-full px-6 py-4 bg-natural-bg/50 border border-natural-border rounded-2xl focus:ring-2 focus:ring-natural-primary/5 focus:border-natural-primary outline-none transition-all"
                    />
                    <div className="flex items-center gap-3">
                      <div className="h-[1px] flex-1 bg-natural-border"></div>
                      <span className="text-[10px] font-black text-natural-text/20 uppercase tracking-widest">OR</span>
                      <div className="h-[1px] flex-1 bg-natural-border"></div>
                    </div>
                    <label className="flex items-center justify-center gap-3 px-6 py-4 border-2 border-dashed border-natural-border rounded-2xl cursor-pointer hover:bg-natural-muted transition-all">
                      <ImageIcon size={18} className="text-natural-primary" />
                      <span className="text-xs font-bold text-natural-text/60">
                        {logoFile ? logoFile.name : "Choose from Gallery"}
                      </span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/*"
                        onChange={e => {
                          if (e.target.files?.[0]) {
                            setLogoFile(e.target.files[0]);
                            setLogoInput(''); // Clear URL if file is picked
                          }
                        }}
                      />
                    </label>
                  </div>
                </div>
                <div className="flex items-end">
                   <button 
                    disabled={isSubmitting}
                    className="h-14 px-10 bg-natural-secondary text-white rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-black transition-all disabled:opacity-30 shadow-lg shadow-natural-secondary/20"
                  >
                    Change Logo
                  </button>
                </div>
              </form>
            </div>

            {/* Media Upload */}
            <div>
              <div className="flex items-center gap-4 mb-10">
                <div className="w-12 h-12 bg-[#164E33] text-white rounded-2xl flex items-center justify-center shadow-lg">
                  <Upload size={24} />
                </div>
                <div>
                  <h2 className="text-3xl font-bold tracking-tight">Media Management</h2>
                  <p className="text-natural-text/40 text-sm font-medium">Add new gallery photos or videos</p>
                </div>
              </div>
              <form onSubmit={handleUpload} className="bg-natural-surface p-10 rounded-[40px] shadow-sm border border-natural-border grid lg:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-natural-text/40 tracking-widest pl-1">Photo/Video Title</label>
                    <input 
                      type="text" 
                      value={uploadData.title}
                      onChange={e => setUploadData(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g. New Advanced Ward"
                      className="w-full px-6 py-4 bg-natural-bg/50 border border-natural-border rounded-2xl focus:ring-2 focus:ring-natural-primary/5 focus:border-natural-primary outline-none transition-all"
                    />
                  </div>
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-natural-text/40 tracking-widest pl-1">Media URL OR Upload from Device</label>
                    <div className="flex flex-col gap-4">
                      <input 
                        type="text" 
                        value={uploadData.url}
                        onChange={e => {
                          setUploadData(prev => ({ ...prev, url: e.target.value }));
                          setMediaFile(null);
                        }}
                        placeholder="e.g. https://youtube.com/watch?v=..."
                        className="w-full px-6 py-4 bg-natural-bg/50 border border-natural-border rounded-2xl focus:ring-2 focus:ring-natural-primary/5 focus:border-natural-primary outline-none transition-all"
                      />
                      <div className="flex items-center gap-3">
                        <div className="h-[1px] flex-1 bg-natural-border"></div>
                        <span className="text-[10px] font-black text-natural-text/20 uppercase tracking-widest">OR</span>
                        <div className="h-[1px] flex-1 bg-natural-border"></div>
                      </div>
                      <label className="flex items-center justify-center gap-3 px-6 py-5 border-2 border-dashed border-natural-border rounded-2xl cursor-pointer hover:bg-natural-muted transition-all bg-natural-bg/30">
                        {uploadData.type === 'image' ? <ImageIcon size={20} /> : <VideoIcon size={20} />}
                        <span className="text-sm font-bold text-natural-text/60">
                          {mediaFile ? mediaFile.name : `Select ${uploadData.type} from Gallery`}
                        </span>
                        <input 
                          type="file" 
                          className="hidden" 
                          accept={uploadData.type === 'image' ? "image/*" : "video/*"}
                          onChange={e => {
                            if (e.target.files?.[0]) {
                              setMediaFile(e.target.files[0]);
                              setUploadData(prev => ({ ...prev, url: '' }));
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>
                <div className="space-y-8 flex flex-col justify-end">
                  <div className="space-y-3">
                    <label className="text-[10px] uppercase font-black text-natural-text/40 tracking-widest pl-1">Select Media Format</label>
                    <div className="flex gap-4">
                      {['image', 'video'].map(t => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setUploadData(prev => ({ ...prev, type: t as any }))}
                          className={cn(
                            "flex-1 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest border border-natural-border transition-all flex items-center justify-center gap-3",
                            uploadData.type === t ? "bg-natural-primary border-natural-primary text-white shadow-lg" : "bg-natural-surface text-natural-text/40 hover:bg-natural-bg"
                          )}
                        >
                          {t === 'image' ? <ImageIcon size={18} /> : <VideoIcon size={18} />}
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button 
                    type="submit"
                    disabled={(!uploadData.url && !mediaFile) || isSubmitting}
                    className="w-full py-5 bg-natural-primary text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-black transition-all disabled:opacity-30 shadow-xl shadow-natural-primary/20"
                  >
                    {isSubmitting ? 'Uploading to Hospital Server...' : 'Confirm Upload to Gallery'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </section>
      )}

      {/* Gallery Section */}
      <section id="gallery" className="py-32 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-16 px-2">
            <div className="space-y-4">
              <h2 className="text-5xl font-bold tracking-tighter">Hospital Gallery</h2>
              <p className="text-natural-text/40 font-medium text-lg">Inside our world-class facilities and caring environments.</p>
            </div>
            <div className="hidden sm:flex bg-natural-accent text-natural-primary px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest border border-natural-border">
              {media.length} Shared Media
            </div>
          </div>

          {media.length === 0 ? (
            <div className="text-center py-32 bg-natural-muted/30 rounded-[40px] border-2 border-dashed border-natural-border/50">
              <div className="w-20 h-20 bg-natural-surface rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-sm text-natural-primary/10">
                <ImageIcon size={40} />
              </div>
              <p className="text-natural-text/30 font-black uppercase tracking-[0.3em] text-[10px]">Gallery is being curated by manager</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
              {media.map((item) => (
                <motion.div 
                  layout
                  key={item.id} 
                  className="group relative bg-natural-surface rounded-[40px] overflow-hidden border border-natural-border shadow-sm hover:shadow-xl transition-all h-full flex flex-col"
                >
                  <div className="aspect-[4/5] overflow-hidden bg-natural-muted relative">
                    {item.type === 'video' ? (
                      <div className="w-full h-full flex items-center justify-center bg-black">
                        {item.url.includes('youtube.com') || item.url.includes('youtu.be') ? (
                          <iframe 
                            src={item.url.includes('youtube.com') ? item.url.replace('watch?v=', 'embed/') : item.url.replace('youtu.be/', 'youtube.com/embed/')}
                            className="absolute inset-0 w-full h-full border-none"
                            allowFullScreen
                          />
                        ) : (
                          <video 
                            src={item.url} 
                            controls 
                            autoPlay
                            muted
                            loop
                            playsInline
                            className="w-full h-full object-contain"
                          />
                        )}
                      </div>
                    ) : (
                      <img 
                        src={item.url} 
                        alt={item.title} 
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000" 
                        referrerPolicy="no-referrer"
                      />
                    )}
                    {user?.email === ADMIN_EMAIL && (
                      <button 
                        onClick={() => handleDelete(item.id, 'media')}
                        className="absolute top-6 right-6 p-4 bg-red-600 text-white rounded-2xl opacity-0 group-hover:opacity-100 transition-all hover:bg-black"
                      >
                        <Trash2 size={20} />
                      </button>
                    )}
                    <div className="absolute bottom-6 left-6">
                      <span className="px-4 py-1.5 bg-natural-surface/90 backdrop-blur-md rounded-full text-[9px] font-black uppercase tracking-widest shadow-lg text-natural-primary border border-natural-border">
                        {item.type}
                      </span>
                    </div>
                  </div>
                  <div className="p-8 flex-1 flex flex-col">
                    <h3 className="font-bold text-2xl tracking-tight mb-3 group-hover:text-natural-primary transition-colors">{item.title || "Facility Update"}</h3>
                    <div className="flex items-center gap-2 mb-4">
                      <span className="w-6 h-[1px] bg-natural-border" />
                      <p className="text-[10px] text-natural-text/30 uppercase tracking-[0.2em] font-black">
                        {item.uploadedAt?.toDate?.() ? item.uploadedAt.toDate().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Ready'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Patient Reviews Section */}
      <section id="reviews" className="bg-natural-surface py-32 px-6 border-t border-natural-border">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between items-start gap-10 mb-20">
            <div className="space-y-6 max-w-2xl text-center md:text-left">
              <div className="inline-block px-4 py-1.5 bg-natural-primary/5 rounded-full text-[9px] font-black uppercase tracking-widest text-[#164E33]">
                Trusted by Ranchi
              </div>
              <h2 className="text-6xl font-heading font-black tracking-tighter">Patient Voice</h2>
              <p className="text-natural-text/50 font-medium text-xl leading-relaxed">Honest feedback from the families who trust us with their health.</p>
            </div>
            {user ? (
               <div className="bg-white p-10 rounded-[40px] border border-natural-border shadow-2xl w-full md:w-[450px] relative">
                  <div className="absolute -top-6 -right-6 w-20 h-20 bg-natural-secondary rounded-full flex items-center justify-center text-white shadow-xl rotate-12 ring-4 ring-white">
                     <Quote size={32} />
                  </div>
                  <p className="text-[10px] font-black uppercase tracking-[0.2em] text-natural-primary mb-8">Share your journey</p>
                  <form onSubmit={handleReviewSubmit} className="space-y-6">
                    <div className="flex gap-3 justify-center md:justify-start mb-2">
                       {[1, 2, 3, 4, 5].map(star => (
                         <button 
                           key={star} 
                           type="button" 
                           onClick={() => setReviewInput(prev => ({ ...prev, rating: star }))}
                           className={cn("transition-all hover:scale-125", reviewInput.rating >= star ? "text-yellow-500" : "text-gray-200")}
                         >
                           <Star size={32} fill={reviewInput.rating >= star ? "currentColor" : "none"} />
                         </button>
                       ))}
                    </div>
                    <textarea 
                      value={reviewInput.comment}
                      onChange={e => setReviewInput(prev => ({ ...prev, comment: e.target.value }))}
                      required
                      placeholder="Share your experience..."
                      className="w-full h-32 p-6 bg-natural-muted border border-natural-border rounded-3xl text-sm focus:ring-4 focus:ring-natural-primary/5 outline-none resize-none transition-all"
                    />
                    <button 
                      disabled={isSubmitting}
                      className="w-full py-5 bg-natural-primary text-white font-black text-xs uppercase tracking-widest rounded-3xl hover:bg-black transition-all shadow-xl shadow-natural-primary/20 disabled:opacity-50"
                    >
                      {isSubmitting ? 'Posting...' : 'Post Patient Review'}
                    </button>
                  </form>
               </div>
            ) : (
               <div className="text-center md:text-right">
                  <button 
                    onClick={handleLogin}
                    className="px-12 py-6 bg-white border border-natural-border rounded-full font-black text-xs uppercase tracking-widest text-natural-primary hover:shadow-xl transition-all flex items-center gap-4 mx-auto md:ml-auto"
                  >
                    <UserIcon size={20} />
                    Login to post Review
                  </button>
                  <p className="text-[10px] font-bold text-natural-secondary uppercase tracking-widest mt-4">Verified patients only</p>
               </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
             {reviews.length === 0 ? (
                <div className="col-span-full py-20 text-center bg-natural-muted/20 border border-dashed border-natural-border rounded-[40px]">
                   <p className="text-natural-text/20 font-black uppercase tracking-[0.3em] text-[10px]">No reviews yet. Be the first!</p>
                </div>
             ) : (
                reviews.map((r) => (
                  <motion.div 
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    key={r.id} 
                    className="p-10 bg-natural-surface border border-natural-border rounded-[40px] shadow-sm relative group"
                  >
                    <Quote className="absolute top-8 right-8 text-natural-accent opacity-20" size={40} />
                    <div className="flex gap-1 mb-6">
                       {[...Array(5)].map((_, i) => (
                         <Star 
                            key={i} 
                            size={14} 
                            className={cn(i < r.rating ? "text-yellow-500" : "text-gray-200")} 
                            fill={i < r.rating ? "currentColor" : "none"} 
                         />
                       ))}
                    </div>
                    <p className="text-natural-text font-medium text-lg mb-8 leading-relaxed italic">"{r.comment}"</p>
                    <div className="flex items-center gap-4 pt-6 border-t border-natural-border/50">
                       <img src={r.userPhoto || `https://ui-avatars.com/api/?name=${r.name}`} className="w-10 h-10 rounded-full border border-natural-border" alt={r.name} />
                       <div>
                          <p className="font-bold text-sm tracking-tight">{r.name}</p>
                          <p className="text-[10px] font-bold text-natural-text/30 uppercase tracking-widest">{r.createdAt?.toDate?.() ? r.createdAt.toDate().toLocaleDateString() : 'Verify Patient'}</p>
                       </div>
                       {user?.email === ADMIN_EMAIL && (
                         <button onClick={() => handleDelete(r.id, 'reviews')} className="ml-auto opacity-0 group-hover:opacity-100 p-2 text-red-400 hover:text-red-600 transition-all">
                            <Trash2 size={16} />
                         </button>
                       )}
                    </div>
                  </motion.div>
                ))
             )}
          </div>
        </div>
      </section>

      {/* Contact & Map Section */}
      <section id="contact" className="py-32 px-6 bg-natural-muted relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-24 items-center">
            <div className="space-y-16">
              <div className="space-y-6">
                <h2 className="text-6xl font-bold text-natural-text leading-tight tracking-tight">Visit our Center in <span className="text-natural-primary italic font-medium">Ranchi</span></h2>
                <p className="text-natural-text/60 font-medium text-xl leading-relaxed max-w-md">Our team is available round-the-clock for consultations and emergencies.</p>
              </div>

              <div className="space-y-8">
                {[
                  { icon: <MapPin />, label: "Health Center Location", value: "Karkat More, Bijupara, Ranchi (JH) - 835214", link: "https://www.google.com/maps/search/?api=1&query=Max+Care+Hospital+Diagnostic+Centre+Bijupara+Ranchi" },
                  { icon: <Phone />, label: "Emergency Helpline", value: "9608663479", link: "tel:9608663479" },
                  { icon: <Phone />, label: "Operations Tracking", value: "6201224322", link: "tel:6201224322" },
                  { icon: <Instagram />, label: "Follow us on Instagram", value: "@max_care_diagnostics", link: "https://instagram.com/max_care_diagnostics/" },
                ].map((item, i) => (
                  <a href={item.link} target={item.link.startsWith('http') ? "_blank" : undefined} key={i} className="flex items-center gap-8 group cursor-pointer no-underline">
                    <div className="w-16 h-16 bg-natural-surface rounded-[24px] flex items-center justify-center text-natural-primary shadow-sm border border-natural-border group-hover:bg-natural-secondary group-hover:text-white transition-all transform group-hover:rotate-6">
                      {item.icon}
                    </div>
                    <div>
                      <p className="text-[10px] text-natural-text/30 font-black uppercase tracking-[0.2em] mb-2">{item.label}</p>
                      <p className="font-bold text-natural-text text-xl tracking-tight group-hover:text-natural-primary transition-colors">{item.value}</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>

            <div className="h-[600px] w-full rounded-[48px] overflow-hidden border-[12px] border-natural-surface shadow-2xl relative group">
               {/* Map Styling */}
               <div className="w-full h-full bg-natural-accent flex flex-col items-center justify-center p-16 text-center">
                  <motion.div 
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 3 }}
                    className="w-24 h-24 bg-natural-primary rounded-full flex items-center justify-center text-white mb-8 shadow-2xl shadow-natural-primary/40 ring-8 ring-natural-primary/10"
                  >
                    <MapPin size={40} />
                  </motion.div>
                  <h3 className="text-3xl font-bold mb-4 tracking-tight">Max Care Hospital</h3>
                  <p className="text-natural-text/40 font-medium text-lg mb-10 leading-relaxed">Karkat More, Bijupara<br/>Ranchi, Jharkhand - 835214</p>
                  <a 
                    href={`https://www.google.com/maps/search/?api=1&query=Max+Care+Hospital+Diagnostic+Centre+Bijupara+Ranchi`}
                    target="_blank"
                    className="px-12 py-5 bg-natural-text text-white rounded-full font-black text-xs uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl"
                  >
                    Get Directions
                  </a>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-20 px-6 border-t border-natural-border bg-natural-surface">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-12">
          <Logo branding={branding} size="sm" />
          <div className="flex flex-wrap justify-center gap-10 text-[10px] font-black uppercase text-natural-text/30 tracking-[0.1em]">
            <a href="#services" className="hover:text-natural-primary transition-colors">Digital Health</a>
            <a href="#doctors" className="hover:text-natural-primary transition-colors">Specialists</a>
            <a href="#gallery" className="hover:text-natural-primary transition-colors">Facilities</a>
            <a href="#reviews" className="hover:text-natural-primary transition-colors">Patient Stories</a>
            <a href="#contact" className="hover:text-natural-primary transition-colors">Support</a>
          </div>
        </div>
      </footer>

      <ChatBot />
    </div>
  );
}

