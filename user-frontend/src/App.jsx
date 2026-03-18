import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useNavigate, useParams } from 'react-router-dom';
import io from 'socket.io-client';
import axios from 'axios';
import { 
  Printer, 
  MapPin, 
  Clock, 
  CheckCircle, 
  Upload, 
  CreditCard,
  ChevronRight,
  ChevronDown,
  ShieldCheck,
  FileText,
  UserCircle,
  MessageCircle,
  Clock3,
  ArrowLeft,
  X,
  Trash2,
  Settings,
  LogOut
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const socket = io(API_URL);
// ⚠️ IMPORTANT: PASTE YOUR GOOGLE OAUTH CLIENT ID HERE ⚠️
const GOOGLE_CLIENT_ID = '218364625993-n5c1vtuqurvf1f2l7tn66psbd1ot6mne.apps.googleusercontent.com';

// --- Components ---

const GlassCard = ({ children, className = "" }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className={`glass rounded-2xl p-6 shadow-xl ${className}`}
  >
    {children}
  </motion.div>
);

const Logo = ({ large = false }) => (
  <div className="flex flex-col items-start justify-center">
    <h1 
      style={{ fontFamily: "'Orbitron', sans-serif" }} 
      className={`font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] via-[#7B2CFF] to-[#7B2CFF] ${large ? 'text-7xl mb-2' : 'text-4xl'}`}
    >
      SPE<span 
          style={{ 
            textShadow: "0 0 20px #00F0FF, 0 0 40px #7B2CFF", 
            WebkitTextFillColor: "white", 
            color: "white" 
          }}
        >X</span>
    </h1>
    <p 
      style={{ fontFamily: "'Poppins', sans-serif" }} 
      className={`text-gray-200 font-semibold uppercase ${large ? 'text-sm tracking-[0.3em] mt-2' : 'text-[9px] tracking-[0.15em] mt-0.5'}`}
    >
      Secure Printing &bull; Encrypted Exchange
    </p>
  </div>
);

const ProfileAvatar = ({ user, size = 'sm' }) => {
  const sizes = { sm: 'w-8 h-8 text-xs', md: 'w-10 h-10 text-sm', lg: 'w-16 h-16 text-xl' };
  const avatarUrl = user?.avatar || '';
  
  return avatarUrl ? (
    <img 
      src={avatarUrl.startsWith('http') ? avatarUrl : `${API_URL}${avatarUrl}`} 
      alt={user.name} 
      className={`${sizes[size]} rounded-full object-cover ring-2 ring-[#00F0FF]/30 border-2 border-slate-900`} 
      referrerPolicy="no-referrer"
      onError={(e) => e.target.style.display = 'none'} 
    />
  ) : (
    <div className={`${sizes[size]} rounded-full bg-gradient-to-r from-[#00F0FF] to-[#7B2CFF] flex items-center justify-center font-bold text-white shadow-inner`}>
      {user?.name?.charAt(0)?.toUpperCase() || 'U'}
    </div>
  );
};

const Navbar = () => {
  const user = JSON.parse(localStorage.getItem('spex_user_data') || '{"name": "Guest"}');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  
  const handleLogout = () => {
    localStorage.removeItem('spex_auth');
    localStorage.removeItem('spex_user_data');
    window.location.reload();
  };

  return (
    <>
      <nav className="p-4 md:p-6 flex justify-between items-center max-w-6xl mx-auto w-full z-20 relative">
        <div className="flex items-center gap-3 cursor-pointer group hover:scale-105 transition-transform" onClick={() => window.location.href = '/'}>
          <Logo large={false} />
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-sm text-gray-400 bg-white/5 px-4 py-2 rounded-full border border-white/10 shadow-[0_0_15px_rgba(0,240,255,0.1)]">
            <ShieldCheck size={18} className="text-[#00F0FF]" />
            <span className="font-['Poppins'] font-medium text-[#00F0FF]">Secured</span>
          </div>
          <div className="flex items-center gap-2 cursor-pointer hover:bg-white/5 p-2 rounded-full transition-colors group" onClick={() => window.location.href = '/history'}>
             <Clock3 className="text-gray-300 group-hover:text-white" size={28} />
          </div>
          <div className="relative">
            <div 
              onClick={() => setProfileOpen(!profileOpen)}
              className="flex bg-white/10 hover:bg-white/20 items-center gap-2 p-1.5 pr-4 rounded-full transition-all border border-[#00F0FF]/30 hover:border-[#00F0FF] shadow-[0_0_15px_rgba(0,240,255,0.1)] cursor-pointer"
            >
               <ProfileAvatar user={user} size="sm" />
               <span className="font-bold text-sm tracking-wide text-white">{user.name}</span>
            </div>
            {profileOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-slate-900 border border-white/10 rounded-xl shadow-2xl py-2 z-50 animate-in">
                <div className="px-4 py-3 border-b border-white/10 flex items-center gap-3">
                  <ProfileAvatar user={user} size="md" />
                  <div>
                    <p className="font-bold text-sm">{user.name}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>
                  </div>
                </div>
                <a href="/history" className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 text-gray-300 text-sm transition-colors">
                  <Clock3 size={16} /> Print History
                </a>
                <a href="/settings" className="flex items-center gap-3 px-4 py-2.5 hover:bg-white/5 text-gray-300 text-sm transition-colors">
                  <Settings size={16} /> Settings
                </a>
                <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-4 py-2.5 hover:bg-red-500/20 text-red-400 text-sm font-bold transition-colors">
                  <LogOut size={16} /> Sign Out
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Hamburger */}
        <button className="md:hidden text-white bg-white/5 p-2 rounded-lg border border-white/10" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
          {mobileMenuOpen ? <X size={24} /> : <div className="space-y-1.5"><div className="w-5 h-0.5 bg-white"></div><div className="w-5 h-0.5 bg-white"></div><div className="w-5 h-0.5 bg-white"></div></div>}
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 z-40 backdrop-blur-sm" 
              onClick={() => setMobileMenuOpen(false)} 
            />
            <motion.div 
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-72 bg-[#0a0f1e] border-l border-white/10 z-50 flex flex-col p-6"
            >
              <div className="flex items-center justify-between mb-8">
                <h3 className="font-bold text-lg">Menu</h3>
                <button onClick={() => setMobileMenuOpen(false)} className="text-white bg-white/5 p-2 rounded-lg"><X size={20} /></button>
              </div>

              <div className="flex items-center gap-3 p-4 bg-white/5 rounded-xl mb-6">
                <ProfileAvatar user={user} size="md" />
                <div>
                  <p className="font-bold text-sm">{user.name}</p>
                  <p className="text-xs text-gray-500">{user.email}</p>
                </div>
              </div>

              <nav className="flex-1 space-y-2">
                <a href="/" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 p-3 rounded-xl text-gray-300 hover:bg-white/5 hover:text-white transition-colors font-medium">
                  <ShieldCheck size={20} className="text-[#00F0FF]" /> Home
                </a>
                <a href="/history" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 p-3 rounded-xl text-gray-300 hover:bg-white/5 hover:text-white transition-colors font-medium">
                  <Clock3 size={20} className="text-[#00F0FF]" /> Print History
                </a>
                <a href="/settings" onClick={() => setMobileMenuOpen(false)} className="flex items-center gap-3 p-3 rounded-xl text-gray-300 hover:bg-white/5 hover:text-white transition-colors font-medium">
                  <Settings size={20} className="text-[#00F0FF]" /> Settings
                </a>
              </nav>

              <div className="mt-auto pt-6 border-t border-white/5">
                <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl cursor-pointer transition-colors font-bold w-full text-left">
                  <LogOut size={20} /> Sign Out
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Close profile dropdown when clicking outside */}
      {profileOpen && <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />}
    </>
  );
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([{ text: "Hi! I am the SPEX Support Bot. How can I help you today?", isBot: true }]);
  const [input, setInput] = useState("");

  const handleSend = () => {
    if(!input.trim()) return;
    setMessages(prev => [...prev, { text: input, isBot: false }]);
    const userText = input.toLowerCase();
    setInput("");

    setTimeout(() => {
      let reply = "I'm sorry, I don't understand. Please email spextakshit@gmail.com for advanced help.";
      if (userText.includes("how to use") || userText.includes("help") || userText.includes("upload")) reply = "To use SPEX, simply select a Nearby Print Hub on the home dashboard, select your customized printing options, and upload your file securely!";
      else if (userText.includes("payment") || userText.includes("pay") || userText.includes("money")) reply = "You can pay via UPI on our secure payment gateway after uploading your document.";
      else if (userText.includes("secure") || userText.includes("safe") || userText.includes("privacy")) reply = "SPEX uses zero-trust security. Shop owners can never download your file. It is securely wiped from our database the second it is printed!";
      else if (userText.includes("otp")) reply = "After payment, you will receive a secure OTP. Show this code to the shop owner at their physical store to authorize the print job.";
      else if (userText.includes("hello") || userText.includes("hi")) reply = "Hello! Please ask me any question about Secure Printing.";
      
      setMessages(prev => [...prev, { text: reply, isBot: true }]);
    }, 1000);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
       <AnimatePresence>
         {isOpen && (
           <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }} className="absolute bottom-16 right-0 w-80 bg-[#020617] border border-white/10 rounded-2xl shadow-2xl overflow-hidden flex flex-col h-96">
              <div className="bg-gradient-to-r from-[#00F0FF] to-[#7B2CFF] p-4 flex justify-between items-center">
                <h4 className="font-bold text-white flex items-center gap-2">
                  <span className="relative flex h-3 w-3"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-200 opacity-75"></span><span className="relative inline-flex rounded-full h-3 w-3 bg-white"></span></span>
                  24/7 SPEX Support
                </h4>
                <button onClick={() => setIsOpen(false)} className="text-white hover:text-gray-200">✕</button>
              </div>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-black/40">
                 {messages.map((msg, idx) => (
                   <div key={idx} className={`max-w-[85%] p-3 rounded-2xl text-sm ${msg.isBot ? 'bg-slate-800 text-white self-start rounded-tl-none ml-2' : 'bg-blue-600 text-white self-end ml-auto rounded-tr-none'}`}>
                     {msg.text}
                   </div>
                 ))}
              </div>
              <div className="p-3 bg-slate-900 border-t border-white/10 flex gap-2">
                <input type="text" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSend()} placeholder="Type a message..." className="flex-1 bg-black/50 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00F0FF]" />
                <button onClick={handleSend} className="bg-[#00F0FF] text-black p-2 rounded-xl font-bold px-3">Send</button>
              </div>
           </motion.div>
         )}
       </AnimatePresence>
       <div onClick={() => setIsOpen(!isOpen)} className="w-14 h-14 bg-gradient-to-r from-[#00F0FF] to-[#7B2CFF] rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(0,240,255,0.4)] cursor-pointer hover:scale-110 transition-transform">
          <MessageCircle className="text-white" size={24} />
       </div>
    </div>
  );
};

const SplashScreen = ({ onComplete }) => (
  <motion.div 
    className="fixed inset-0 z-[100] flex items-center justify-center bg-[#020617]"
    initial={{ opacity: 1 }}
    animate={{ opacity: 0 }}
    transition={{ duration: 1, delay: 2.5 }}
    onAnimationComplete={onComplete}
  >
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="animate-[pulse_2s_ease-in-out_infinite]"
    >
      <Logo large={true} />
    </motion.div>
  </motion.div>
);

// --- Pages ---


const Home = () => {
  const [shops, setShops] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    axios.get(`${API_URL}/shops`)
      .then(res => setShops(res.data))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleRequest = async (shopId) => {
    const user = JSON.parse(localStorage.getItem('spex_user_data') || '{}');
    const userId = user._id;
    if (!userId) {
      alert("Please sign in first.");
      return;
    }
    try {
      const res = await axios.post(`${API_URL}/request-print`, { 
        userId, 
        shopId,
        userName: user.name || '',
        userEmail: user.email || '',
        userAvatar: user.avatar || ''
      });
      localStorage.setItem('spex_current_job', res.data._id);
      navigate(`/waiting/${res.data._id}`);
    } catch (err) {
      alert("Error requesting print");
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <header className="mb-20 text-center flex flex-col items-center justify-center mt-12 bg-slate-900/40 p-8 md:p-12 rounded-[2rem] border border-white/5 shadow-2xl relative overflow-hidden">
         {/* Background glow light */}
         <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60%] h-32 bg-[#00F0FF] opacity-10 blur-[100px]"></div>

        <h2 className="text-4xl md:text-6xl font-extrabold mb-6 leading-tight relative z-10 font-['Outfit'] tracking-tight">
          Next-Gen <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] to-[#7B2CFF]">Secure Printing</span>
        </h2>
        
        <p className="text-gray-300 max-w-2xl text-lg md:text-xl mb-12 relative z-10 font-medium">
          SPEX is a highly secured cloud-printing platform. 
          Upload your confidential documents from anywhere, pay online, 
          and authorize printing securely via OTP at verified print shops. <br className="hidden md:block" />
          <span className="text-[#00F0FF] text-sm md:text-base mt-2 inline-block shadow-sm py-1 px-3 bg-blue-500/10 rounded-full ring-1 ring-blue-500/20">Zero file tracking. 100% Privacy.</span>
        </p>

        {/* Feature Highlights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full relative z-10 text-left">
           <div className="flex items-start gap-4 p-5 rounded-2xl bg-[#020617]/50 border border-white/10 hover:border-[#00F0FF]/30 transition-colors shadow-lg">
              <div className="p-3 bg-blue-500/20 text-blue-400 rounded-xl shrink-0"><Upload size={24} /></div>
              <div>
                 <h4 className="font-bold text-white mb-1">1. Cloud Upload</h4>
                 <p className="text-xs text-gray-400">Tunnel your files securely. Nothing is permanently stored.</p>
              </div>
           </div>
           <div className="flex items-start gap-4 p-5 rounded-2xl bg-[#020617]/50 border border-white/10 hover:border-[#7B2CFF]/30 transition-colors shadow-lg">
              <div className="p-3 bg-purple-500/20 text-purple-400 rounded-xl shrink-0"><ShieldCheck size={24} /></div>
              <div>
                 <h4 className="font-bold text-white mb-1">2. Zero-Trust System</h4>
                 <p className="text-xs text-gray-400">Vendors cannot open your file. It wipes immediately after printing.</p>
              </div>
           </div>
           <div className="flex items-start gap-4 p-5 rounded-2xl bg-[#020617]/50 border border-white/10 hover:border-green-500/30 transition-colors shadow-lg">
              <div className="p-3 bg-green-500/20 text-green-400 rounded-xl shrink-0"><CheckCircle size={24} /></div>
              <div>
                 <h4 className="font-bold text-white mb-1">3. Private OTP Release</h4>
                 <p className="text-xs text-gray-400">Arrive at the shop, provide the secret OTP and collect your print safely.</p>
              </div>
           </div>
        </div>
      </header>

      <div className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
         <div>
           <h3 className="text-3xl font-black flex items-center gap-3 tracking-tight"><MapPin className="text-[#00F0FF]" size={28} /> Nearby Print Hubs</h3>
           <p className="text-gray-400 mt-2 font-medium">Select a verified local print shop below to begin your private session.</p>
         </div>
         <div className="w-full md:w-auto relative">
           <input 
             type="text" 
             placeholder="Search shops..." 
             value={searchQuery}
             onChange={(e) => setSearchQuery(e.target.value)}
             className="w-full md:w-64 bg-[#020617]/50 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF] transition-all"
           />
           {searchQuery && <button onClick={() => setSearchQuery("")} className="absolute right-3 top-3.5 text-gray-500 hover:text-white"><X size={16}/></button>}
         </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          [1,2,3].map(i => <div key={i} className="h-56 glass rounded-[2rem] animate-pulse" />)
        ) : (
          shops.filter(s => s.name.toLowerCase().includes(searchQuery.toLowerCase())).map(shop => (
            <GlassCard key={shop._id} className="hover:scale-105 transition-transform duration-300 rounded-[2rem] border-white/10 bg-white/5">
              <div className="flex justify-between items-start mb-6">
                <h3 className="text-xl font-bold">{shop.name}</h3>
                <span className={`px-3 py-1.5 rounded-full text-xs font-black tracking-wider ${shop.status === 'OPEN' ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {shop.status}
                </span>
              </div>
              <div className="space-y-4 mb-8">
                <div className="flex items-center gap-2 text-gray-400 bg-black/20 p-3 rounded-2xl w-fit">
                  <span className="text-white font-black text-xl">₹{shop.pricePerPage}</span>
                  <span className="text-sm font-medium">per page</span>
                </div>
              </div>
              <button 
                disabled={shop.status !== 'OPEN'}
                onClick={() => handleRequest(shop._id)}
                className="w-full bg-primary-600 hover:bg-primary-500 disabled:opacity-50 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-primary-600/20 flex items-center justify-center gap-2"
              >
                Request Print <ChevronRight size={18} />
              </button>
            </GlassCard>
          ))
        )}
      </div>
    </div>
  );
};

const Waiting = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('spex_user_data') || '{}');
    const userId = user._id;
    if (userId) socket.emit('join', userId);

    socket.on('job-accepted', (job) => {
      if (job._id === jobId) {
        navigate(`/upload/${jobId}`);
      }
    });

    socket.on('job-rejected', (data) => {
      if (data.jobId === jobId) {
        alert("Shop rejected your request.");
        navigate('/');
      }
    });

    return () => {
      socket.off('job-accepted');
      socket.off('job-rejected');
    };
  }, [jobId, navigate]);

  return (
    <div className="max-w-4xl mx-auto mt-8 px-4 flex flex-col items-center justify-center animate-in">
      <button onClick={() => window.location.href = '/'} className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white bg-white/5 px-4 py-2 rounded-lg w-fit transition-colors">
        <ArrowLeft size={16} /> Back to Hub
      </button>

      <GlassCard className="text-center w-full">
      <motion.div 
        animate={{ scale: [1, 1.1, 1], opacity: [0.5, 1, 0.5] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="bg-primary-500/10 p-12 rounded-full mb-8"
      >
        <Clock className="text-primary-500" size={64} />
      </motion.div>
      <h2 className="text-3xl font-bold mb-4">Waiting for Approval</h2>
      <p className="text-gray-400 max-w-md mx-auto">
        The shop owner is reviewing your request. You'll be notified immediately once they accept.
      </p>
      </GlassCard>
    </div>
  );
};

const UploadPage = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [copies, setCopies] = useState(1);
  const [color, setColor] = useState('B&W');
  const [paperSize, setPaperSize] = useState('A4');
  const [uploading, setUploading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return alert("Select a file first");
    
    setUploading(true);
    const formData = new FormData();
    formData.append('file', file);
    formData.append('jobId', jobId);
    formData.append('copies', copies);
    formData.append('color', color);
    formData.append('paperSize', paperSize);

    try {
      await axios.post(`${API_URL}/upload-file`, formData);
      navigate(`/payment/${jobId}`);
    } catch (err) {
      alert("Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6">
      <GlassCard>
        <div className="flex items-center gap-3 mb-8">
          <Upload className="text-primary-500" />
          <h2 className="text-2xl font-bold">Upload Document</h2>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="border-2 border-dashed border-gray-700 rounded-2xl p-8 text-center bg-white/5 hover:bg-white/10 transition-colors cursor-pointer relative">
            <input 
              type="file" 
              onChange={(e) => setFile(e.target.files[0])}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            {file ? (
              <div className="flex items-center justify-center gap-2 text-primary-400">
                <FileText size={40} />
                <div className="text-left">
                  <p className="font-bold">{file.name}</p>
                  <p className="text-xs text-gray-400">{(file.size / 1024).toFixed(2)} KB</p>
                </div>
              </div>
            ) : (
              <div>
                <Upload className="mx-auto mb-4 text-gray-500" size={48} />
                <p className="text-gray-400">Click to upload or drag & drop</p>
                <p className="text-xs text-gray-600 mt-2">PDF, DOCX, JPG (Max 10MB)</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Copies</label>
              <input 
                type="number" 
                min="1"
                value={copies} 
                onChange={(e) => setCopies(e.target.value)}
                className="w-full bg-slate-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-400 mb-2">Color</label>
              <select 
                value={color} 
                onChange={(e) => setColor(e.target.value)}
                className="w-full bg-slate-800 border-none rounded-xl p-3 focus:ring-2 focus:ring-primary-500 outline-none"
              >
                <option>B&W</option>
                <option>Color</option>
              </select>
            </div>
          </div>

          <button 
            type="submit"
            disabled={uploading}
            className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg"
          >
            {uploading ? "Uploading..." : "Submit & Proceed"}
          </button>
        </form>
      </GlassCard>
    </div>
  );
};

const Payment = () => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [mode, setMode] = useState('UPI');
  const [shop, setShop] = useState(null);
  const [job, setJob] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/job/${jobId}`)
      .then(res => {
         setJob(res.data);
         if (res.data.shopId) {
             axios.get(`${API_URL}/shop/${res.data.shopId}`).then(shopRes => setShop(shopRes.data)).catch(err => {});
         }
      })
      .catch(err => console.error(err));
  }, [jobId]);

  const handlePaid = async () => {
    try {
      await axios.post(`${API_URL}/payment-done`, { jobId, paymentMode: mode });
      navigate(`/status/${jobId}`);
    } catch (err) {
      alert("Payment confirmation failed");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6">
      <button onClick={() => window.location.href = `/upload/${jobId}`} className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white bg-white/5 px-4 py-2 rounded-lg w-fit transition-colors">
        <ArrowLeft size={16} /> Edit Document
      </button>
      <GlassCard>
        <h2 className="text-2xl font-bold mb-2 text-center">Payment</h2>
        <p className="text-center text-primary-400 font-black mb-6 text-4xl">₹{job?.amount || 0}</p>
        <div className="flex bg-slate-800 p-1 rounded-xl mb-8">
          <button 
            onClick={() => setMode('UPI')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${mode === 'UPI' ? 'bg-primary-600 text-white' : 'text-gray-400'}`}
          >
            UPI
          </button>
          <button 
            onClick={() => setMode('CASH')}
            className={`flex-1 py-2 rounded-lg font-bold transition-all ${mode === 'CASH' ? 'bg-primary-600 text-white' : 'text-gray-400'}`}
          >
            Cash
          </button>
        </div>

        <AnimatePresence mode="wait">
          {mode === 'UPI' ? (
            <motion.div 
              key="upi" 
              initial={{ opacity: 0, x: -20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: 20 }}
              className="text-center"
            >
              <div className="w-full h-full bg-white rounded-3xl p-6 flex items-center justify-center shadow-[0_0_30px_rgba(255,255,255,0.1)] relative overflow-hidden group">
               <div className="absolute inset-0 bg-blue-500/5 group-hover:bg-blue-500/10 transition-colors pointer-events-none" />
               {shop?.qrCodeUrl ? (
                  <img src={shop.qrCodeUrl.startsWith('http') ? shop.qrCodeUrl : `${API_URL}${shop.qrCodeUrl}`} alt="Payment QR" className="w-48 h-48 object-contain mix-blend-multiply" />
                ) : (
                  <div className="text-black text-xs font-bold">QR CODE PLACEHOLDER</div>
                )}
            </div>
            
            <a 
              href={`upi://pay?pa=${shop?.upiId}&pn=${shop?.name}&cu=INR`}
              className="mt-6 w-full bg-[#7B2CFF] hover:bg-[#6a20e8] text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 tracking-wide flex-col"
            >
               <span>Pay via Any UPI App</span>
               <span className="text-[10px] opacity-70 font-normal">Opens GPay, PhonePe, Paytm</span>
            </a>
            </motion.div>
          ) : (
            <motion.div 
              key="cash" 
              initial={{ opacity: 0, x: 20 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -20 }}
              className="text-center py-12"
            >
              <CreditCard size={64} className="mx-auto text-primary-500 mb-6" />
              <h3 className="text-xl font-bold mb-2">Pay at Shop</h3>
              <p className="text-sm text-gray-400">Hand over the cash to the shopkeeper before collecting your prints.</p>
            </motion.div>
          )}
        </AnimatePresence>

        <button 
          onClick={handlePaid}
          className="w-full bg-primary-600 hover:bg-primary-500 text-white font-bold py-4 rounded-xl transition-all shadow-lg"
        >
          {mode === 'UPI' ? "I HAVE PAID" : "CONFIRM SELECTION"}
        </button>
      </GlassCard>
    </div>
  );
};

const Status = () => {
  const { jobId } = useParams();
  const [job, setJob] = useState(null);
  const steps = ['REQUESTED', 'ACCEPTED', 'UPLOADED', 'PAYMENT_DONE', 'CONFIRMED', 'PRINTED'];
  const statusLabels = {
    'REQUESTED': 'Requested',
    'ACCEPTED': 'Accepted',
    'UPLOADED': 'File Uploaded',
    'PAYMENT_DONE': 'Paid',
    'CONFIRMED': 'Processing',
    'PRINTED': 'Done'
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('spex_user_data') || '{}');
    const userId = user._id;
    if (userId) socket.emit('join', userId);

    socket.on('job-confirmed', (updatedJob) => {
      setJob(updatedJob);
    });

    socket.on('PRINT_COMPLETED', (updatedJob) => {
      setJob(updatedJob);
    });

    // Initial fetch
    axios.get(`${API_URL}/job/${jobId}`)
      .then(res => setJob(res.data))
      .catch(err => console.error(err));

  }, [jobId]);

  const currentStep = steps.indexOf(job?.status || 'PAYMENT_DONE');

  return (
    <div className="max-w-3xl mx-auto p-6">
        <button onClick={() => window.location.href = '/'} className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white bg-white/5 px-4 py-2 rounded-lg w-fit transition-colors">
          <ArrowLeft size={16} /> Home
        </button>
        <h2 className="text-3xl font-bold mb-12">Track Progress</h2>
        
        <div className="relative flex justify-between mb-16">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-800 -translate-y-1/2 -z-10" />
          <motion.div 
            className="absolute top-1/2 left-0 h-1 bg-primary-500 -translate-y-1/2 -z-10"
            initial={{ width: '0%' }}
            animate={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
          />
          {steps.map((step, index) => (
            <div key={step} className="flex flex-col items-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all ${index <= currentStep ? 'bg-primary-500 text-white ring-4 ring-primary-500/20' : 'bg-gray-800 text-gray-500'}`}>
                {index < currentStep ? <CheckCircle size={20} /> : index + 1}
              </div>
              <p className={`text-[10px] md:text-sm mt-3 font-bold ${index <= currentStep ? 'text-primary-400' : 'text-gray-600'}`}>
                {statusLabels[step]}
              </p>
            </div>
          ))}
        </div>

        {job?.status === 'PAYMENT_DONE' && (
          <div className="bg-primary-500/10 p-8 rounded-2xl border border-primary-500/20 mb-8">
            <p className="text-sm text-gray-400 mb-2 uppercase tracking-widest font-bold">Your Pickup OTP</p>
            <h3 className="text-5xl font-black text-primary-500 tracking-tighter">
              {job?.otp || '----'}
            </h3>
            <p className="mt-4 text-xs text-gray-500">Provide this to the owner to start printing</p>
          </div>
        )}

        {job?.status === 'PRINTED' ? (
          <div className="py-8">
             <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="text-green-500 mb-4 inline-block">
                <CheckCircle size={80} />
             </motion.div>
             <h3 className="text-2xl font-bold">Printing Complete!</h3>
             <p className="text-gray-400 mt-2">Your file has been securely deleted from our servers.</p>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-3 text-primary-400">
            <div className="w-2 h-2 bg-primary-500 rounded-full animate-ping" />
            <p className="font-semibold">{statusLabels[steps[currentStep + 1]] || 'Finalizing'}...</p>
          </div>
        )}
    </div>
  );
};

const History = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('spex_user_data') || '{}');

  useEffect(() => {
    if(!user._id) return;
    axios.get(`${API_URL}/api/user/${user._id}/history`)
      .then(res => setJobs(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [user._id]);

  return (
    <div className="max-w-4xl mx-auto p-6 mt-8 animate-in relative z-10">
      <h2 className="text-3xl font-black mb-8 flex items-center gap-3"><Clock3 className="text-[#00F0FF]" size={32} /> Your Print History</h2>
      
      {loading ? (
        <div className="w-12 h-12 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin mx-auto mt-20" />
      ) : jobs.length === 0 ? (
        <div className="text-center py-20 bg-white/5 border border-white/10 rounded-[2rem]">
           <FileText size={48} className="mx-auto text-gray-600 mb-4" />
           <h3 className="text-xl font-bold text-gray-400">No History Found</h3>
           <p className="text-sm text-gray-500 mt-2">You haven't requested any print jobs yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <GlassCard key={job._id} className="p-6 rounded-3xl border-white/10 hover:border-[#00F0FF]/30 transition-colors flex justify-between items-center group cursor-pointer" onClick={() => window.location.href=`/status/${job._id}`}>
              <div>
                 <h4 className="font-bold text-lg mb-1">{job.fileName || 'Untitled Document'}</h4>
                 <p className="text-sm text-gray-400 flex items-center gap-2">
                    <MapPin size={14} className="text-[#7B2CFF]" /> {job.shopId?.name || 'Unknown Shop'} 
                    <span className="opacity-50">•</span> {new Date(job.createdAt).toLocaleDateString()}
                 </p>
              </div>
              <div className="text-right flex flex-col items-end gap-2">
                 <span className={`text-xs font-black uppercase tracking-widest px-3 py-1.5 rounded-full ${
                  job.status === 'PRINTED' ? 'bg-green-500/20 text-green-400' : 
                  job.status === 'REJECTED' ? 'bg-red-500/20 text-red-400' : 
                  'bg-yellow-500/20 text-yellow-500'
                 }`}>
                   {job.status}
                 </span>
                 <p className="text-lg font-black">₹{job.amount || '--'}</p>
                 <button 
                   onClick={(e) => { 
                     e.stopPropagation(); 
                     alert("History deleted from your view successfully.");
                     setJobs(jobs.filter(j => j._id !== job._id)); 
                   }} 
                   className="mt-2 p-2 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-full transition-colors"
                   title="Delete from history"
                 >
                    <Trash2 size={16} />
                 </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  );
};

const UserSettings = () => {
  const user = JSON.parse(localStorage.getItem('spex_user_data') || '{}');
  const [defaultPaper, setDefaultPaper] = useState(localStorage.getItem('spex_default_paper') || 'A4');
  const [defaultColor, setDefaultColor] = useState(localStorage.getItem('spex_default_color') || 'B&W');
  const [defaultCopies, setDefaultCopies] = useState(localStorage.getItem('spex_default_copies') || '1');
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    localStorage.setItem('spex_default_paper', defaultPaper);
    localStorage.setItem('spex_default_color', defaultColor);
    localStorage.setItem('spex_default_copies', defaultCopies);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleLogout = () => {
    localStorage.removeItem('spex_auth');
    localStorage.removeItem('spex_user_data');
    window.location.reload();
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (!user?._id) {
      alert("Error: User session not found. Please log in again.");
      return;
    }
    const formData = new FormData();
    formData.append('avatar', file);
    formData.append('userId', user._id);
    try {
      const res = await axios.post(`${API_URL}/api/user/upload-avatar`, formData);
      localStorage.setItem('spex_user_data', JSON.stringify(res.data));
      alert("Profile image updated successfully!");
      window.location.reload();
    } catch (err) {
      const errorMsg = err.response?.data?.error || err.message;
      alert(`Upload failed: ${errorMsg}\n\nServer path: ${API_URL}/api/user/upload-avatar`);
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 mt-8 animate-in relative z-10">
      <h2 className="text-3xl font-black mb-8 flex items-center gap-3"><Settings className="text-[#00F0FF]" size={32} /> Settings</h2>
      
      {/* Profile Section */}
      <GlassCard className="mb-6">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
          <UserCircle className="text-[#00F0FF]" size={22} /> Profile
        </h3>
        <div className="flex items-center gap-6 mb-8 group">
          <div className="relative">
            <ProfileAvatar user={user} size="lg" />
            <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer border-2 border-[#00F0FF]/50">
               <Upload size={24} className="text-[#00F0FF]" />
               <input type="file" className="hidden" onChange={handleAvatarUpload} accept="image/*" />
            </label>
          </div>
          <div>
            <h4 className="text-xl font-bold">{user.name}</h4>
            <p className="text-sm text-gray-400">{user.email}</p>
            <p className="text-[10px] text-gray-500 mt-1 uppercase tracking-widest font-bold">Tap image to change avatar</p>
          </div>
        </div>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between p-3 bg-white/5 rounded-xl">
            <span className="text-gray-500">Account ID</span>
            <span className="font-mono text-xs text-gray-400">{user._id || 'N/A'}</span>
          </div>
          <div className="flex justify-between p-3 bg-white/5 rounded-xl">
            <span className="text-gray-500">Joined</span>
            <span className="font-medium">{user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}</span>
          </div>
        </div>
      </GlassCard>

      {/* Preferences */}
      <GlassCard className="mb-6">
        <h3 className="font-bold text-lg mb-6 flex items-center gap-2 border-b border-white/10 pb-4">
          <FileText className="text-[#7B2CFF]" size={22} /> Print Preferences
        </h3>
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Default Paper Size</label>
            <div className="flex gap-2">
              {['A4', 'A3', 'Letter', 'Legal'].map(size => (
                <button key={size} onClick={() => setDefaultPaper(size)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${defaultPaper === size ? 'bg-[#00F0FF] text-black' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                  {size}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Default Color</label>
            <div className="flex gap-2">
              {['B&W', 'Color'].map(mode => (
                <button key={mode} onClick={() => setDefaultColor(mode)} className={`px-4 py-2 rounded-xl text-sm font-bold transition-all ${defaultColor === mode ? 'bg-[#7B2CFF] text-white' : 'bg-white/5 text-gray-400 hover:bg-white/10'}`}>
                  {mode}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Default Copies</label>
            <input type="number" min="1" max="100" value={defaultCopies} onChange={e => setDefaultCopies(e.target.value)} 
              className="w-24 bg-black/40 border border-white/10 rounded-xl px-4 py-2 text-white focus:outline-none focus:border-[#00F0FF]" />
          </div>
          <button onClick={handleSave} className={`w-full py-3 rounded-xl font-bold transition-all ${saved ? 'bg-green-500 text-white' : 'bg-[#00F0FF] text-black hover:bg-cyan-300'}`}>
            {saved ? '✓ Saved!' : 'Save Preferences'}
          </button>
        </div>
      </GlassCard>

      {/* Account */}
      <button onClick={handleLogout} className="w-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2">
        <LogOut size={18} /> Sign Out
      </button>
    </div>
  );
};

// --- Components ---
const GoogleEmulator = ({ onComplete }) => {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");

  const accounts = [
    { email: "takshitvs@gmail.com", name: "Takshit Vs", avatar: "takeshitvs.jpg" },
    { email: "takshit.edu@gmail.com", name: "Takshit S", avatar: "takshit.jpg" },
    { email: "takshit.help.edu@gmail.com", name: "Help", avatar: "help.jpg" }
  ];

  return (
    <div className="min-h-screen bg-[#202124] text-white flex flex-col font-sans">
      <div className="flex-1 flex justify-center mt-16 p-4">
         <div className="bg-[#2B2D31] rounded-[24px] max-w-[1040px] w-full min-h-[400px] border border-gray-700/50 flex flex-col md:flex-row overflow-hidden shadow-2xl">
            <div className="md:w-1/2 p-10 md:p-12 flex flex-col border-b md:border-b-0 md:border-r border-gray-700/50 relative">
               <div className="flex items-center gap-3 mb-[76px]">
                  <svg className="w-6 h-6" viewBox="0 0 24 24">
                     <path fill="#4285F4" d="M22.56,12.25c0-0.87-0.08-1.71-0.22-2.53H12v4.8h5.92c-0.26,1.55-1.15,2.87-2.43,3.72v3.09h3.93 C21.72,19.22,23,16.11,22.56,12.25z"/>
                     <path fill="#34A853" d="M12,23c2.97,0,5.46-0.98,7.28-2.66l-3.93-3.09c-0.98,0.66-2.23,1.05-3.35,1.05c-2.87,0-5.3-1.94-6.16-4.53H1.77v3.15 C3.61,20.57,7.49,23,12,23z"/>
                     <path fill="#FBBC05" d="M5.84,13.78c-0.22-0.66-0.35-1.36-0.35-2.08c0-0.72,0.13-1.42,0.35-2.08V6.47H1.77 c-0.76,1.51-1.19,3.23-1.19,5.03c0,1.8,0.43,3.52,1.19,5.03L5.84,13.78z"/>
                     <path fill="#EA4335" d="M12,5.38c1.62,0,3.06,0.56,4.21,1.64l3.15-3.15C17.45,2.09,14.97,1,12,1C7.49,1,3.61,3.43,1.77,6.47l4.07,3.15 C6.7,7.02,9.13,5.38,12,5.38z"/>
                  </svg>
                  <span className="font-medium text-[16px]">Sign in with Google</span>
               </div>

               <div className="w-12 h-12 bg-gray-800 rounded mb-4 flex items-center justify-center font-bold text-xl border border-gray-600 shadow-sm"><Printer size={28} className="text-[#00F0FF]"/></div>
               
               <h1 className="text-[36px] font-normal tracking-tight leading-tight mb-4">Choose an account</h1>
               <p className="text-[16px] text-gray-300">to continue to <b>SPEX Printing</b></p>
            </div>

            <div className="md:w-1/2 flex flex-col h-full bg-[#202124]/30">
              {step === 1 && (
                 <div className="flex-1 py-8 overflow-y-auto w-full md:px-6">
                    {accounts.map(acc => (
                      <div key={acc.email} onClick={() => onComplete(acc)} className="flex items-center gap-4 py-[14px] px-6 cursor-pointer hover:bg-[#3D4043] transition-colors group relative border-b border-gray-700/30">
                         <div className="w-8 h-8 rounded-full flex items-center justify-center font-medium bg-blue-600 text-sm overflow-hidden border border-white/10">
                            {acc.name[0]}
                         </div>
                         <div className="flex-1">
                            <p className="text-[14px] font-medium leading-4 text-gray-100">{acc.name}</p>
                            <p className="text-[12px] text-gray-400 mt-[2px]">{acc.email}</p>
                         </div>
                      </div>
                    ))}
                    <div onClick={() => setStep(2)} className="flex items-center gap-4 py-[14px] px-6 cursor-pointer hover:bg-[#3D4043] transition-colors border-b border-gray-700/30">
                       <div className="w-8 h-8 rounded-full flex items-center justify-center border border-gray-500 text-gray-300">
                          <UserCircle size={20} />
                       </div>
                       <p className="text-[14px] font-medium text-gray-200">Use another account</p>
                    </div>

                    <div className="px-6 mt-[60px]">
                      <p className="text-[12px] text-gray-400 leading-tight pr-6">
                        Before using this app, you can review SPEX's <a href="#" className="text-[#8AB4F8] hover:underline">privacy policy</a> and <a href="#" className="text-[#8AB4F8] hover:underline">terms of service</a>.
                      </p>
                    </div>
                 </div>
              )}
              {step === 2 && (
                 <div className="flex flex-col justify-center h-full p-10 md:p-16">
                    <h2 className="text-[24px] font-normal mb-2">Sign in</h2>
                    <p className="text-[16px] mb-[40px]">to continue to SPEX Printing</p>
                    
                    <div className="relative mb-10 w-full max-w-sm">
                       <input 
                         type="email" 
                         autoFocus
                         value={email}
                         onChange={(e) => setEmail(e.target.value)}
                         className="peer w-full px-4 py-3 bg-transparent border border-[#5F6368] rounded-[4px] focus:outline-none focus:border-[#8AB4F8] focus:border-2 text-[16px] text-white transition-colors"
                         placeholder=" "
                       />
                       <label className="absolute left-3 -top-2.5 px-1 text-[12px] text-[#8AB4F8] bg-[#020617] transition-all peer-placeholder-shown:text-[16px] peer-placeholder-shown:text-[#9AA0A6] peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-[12px] peer-focus:text-[#8AB4F8] pointer-events-none">Email or phone</label>
                    </div>

                    <div className="flex justify-between items-center w-full max-w-sm">
                       <button className="text-[#8AB4F8] font-medium text-[14px] hover:bg-[#8AB4F8]/10 px-2 py-1.5 rounded">Create account</button>
                       <button 
                         onClick={() => { if (email.includes('@')) setStep(3); }} 
                         className="bg-[#8AB4F8] text-[#202124] font-medium text-[14px] px-6 py-2 rounded shadow hover:bg-[#9CBDF8] hover:shadow-md transition-all"
                       >Next</button>
                    </div>
                 </div>
              )}
              {step === 3 && (
                 <div className="flex flex-col justify-center h-full p-10 md:p-16">
                    <div className="flex items-center gap-2 border border-gray-600 rounded-full px-3 py-1 mb-8 w-fit">
                       <UserCircle size={14} className="text-gray-400"/>
                       <span className="text-[12px] text-gray-300">{email}</span>
                       <ChevronDown size={14} className="text-gray-400"/>
                    </div>
                    
                    <h2 className="text-[24px] font-normal mb-[40px]">Welcome</h2>
                    
                    <div className="relative mb-10 w-full max-w-sm">
                       <input 
                         type="text" 
                         autoFocus
                         value={name}
                         onChange={(e) => setName(e.target.value)}
                         className="peer w-full px-4 py-3 bg-transparent border border-[#5F6368] rounded-[4px] focus:outline-none focus:border-[#8AB4F8] focus:border-2 text-[16px] text-white transition-colors"
                         placeholder=" "
                       />
                       <label className="absolute left-3 -top-2.5 px-1 text-[12px] text-[#8AB4F8] bg-[#020617] transition-all peer-placeholder-shown:text-[16px] peer-placeholder-shown:text-[#9AA0A6] peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-[12px] peer-focus:text-[#8AB4F8] pointer-events-none">Enter full name</label>
                    </div>

                    <div className="flex justify-end items-center w-full max-w-sm">
                       <button 
                         onClick={() => { if (name.trim()) onComplete({ email, name }); }} 
                         className="bg-[#8AB4F8] text-[#202124] font-medium text-[14px] px-6 py-2 rounded shadow hover:bg-[#9CBDF8] hover:shadow-md transition-all"
                       >Next</button>
                    </div>
                 </div>
              )}
            </div>
         </div>
      </div>
      
      <div className="flex justify-between items-center px-6 py-4 text-[12px] text-[#9AA0A6] max-w-[1040px] w-full mx-auto">
         <div className="bg-[#1e1e1e] hover:bg-[#2c2c2c] px-3 py-1.5 rounded flex items-center gap-1 cursor-pointer transition-colors">
            English (United States) <ChevronDown size={14}/>
         </div>
         <div className="flex gap-6">
            <span className="hover:bg-white/5 px-2 py-1 rounded cursor-pointer transition-colors">Help</span>
            <span className="hover:bg-white/5 px-2 py-1 rounded cursor-pointer transition-colors">Privacy</span>
            <span className="hover:bg-white/5 px-2 py-1 rounded cursor-pointer transition-colors">Terms</span>
         </div>
      </div>
    </div>
  );
};

const LoginScreen = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Check if returning from Google OAuth redirect
  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes("access_token=")) {
      setLoading(true);
      const params = new URLSearchParams(hash.substring(1));
      const accessToken = params.get("access_token");
      window.location.hash = "";
      
      const processGoogleLogin = async () => {
        try {
          const googleRes = await axios.get(`https://www.googleapis.com/oauth2/v3/userinfo?access_token=${accessToken}`);
          const userEmail = googleRes.data.email;
          const userName = googleRes.data.name || userEmail.split('@')[0];
          const userAvatar = googleRes.data.picture || '';
          
          let dbRes;
          try {
            dbRes = await axios.post(`${API_URL}/api/user/login`, { email: userEmail, password: "google_oauth_secret" });
            // Update avatar if not set
            if (userAvatar && !dbRes.data.avatar) {
              await axios.put(`${API_URL}/api/user/${dbRes.data._id}`, { avatar: userAvatar }).catch(() => {});
            }
          } catch (loginErr) {
            try {
              dbRes = await axios.post(`${API_URL}/api/user/register`, { name: userName, email: userEmail, password: "google_oauth_secret", avatar: userAvatar });
            } catch (regErr) {
              throw new Error("Could not login or register. Please try email/password login.");
            }
          }
          
          // Merge avatar into stored data
          const userData = { ...dbRes.data, avatar: dbRes.data.avatar || userAvatar };
          localStorage.setItem('spex_user_data', JSON.stringify(userData));
          onLogin();
        } catch (err) {
          setError(err.message || "Google login failed");
          setLoading(false);
        }
      };
      
      processGoogleLogin();
    }
  }, [onLogin]);

  const handleRealGoogleRedirect = () => {
    const redirectUri = window.location.origin;
    const googleAuthUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=token&scope=email%20profile&prompt=select_account`;
    window.location.href = googleAuthUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const endpoint = isRegistering ? "/api/user/register" : "/api/user/login";
      const payload = isRegistering ? { name, email, password } : { email, password };
      const res = await axios.post(`${API_URL}${endpoint}`, payload);
      
      localStorage.setItem('spex_user_data', JSON.stringify(res.data));
      onLogin();
    } catch (err) {
      setError(err.response?.data?.error || "Authentication failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }}
      className="min-h-screen flex items-center justify-center p-6 gradient-bg"
    >
      <div className="absolute inset-0 bg-[#020617]/80 backdrop-blur-md z-0" />
      <GlassCard className="max-w-md w-full p-8 md:p-10 text-center rounded-[2rem] border-white/10 z-10 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-32 bg-[#00F0FF] opacity-10 blur-[80px]"></div>
        
        <div className="scale-75 mb-4 origin-center -mt-4"><Logo large={true} /></div>
        
        <h2 className="text-2xl font-black mb-2 font-['Outfit'] tracking-tight">Welcome to SPEX</h2>
        <p className="text-gray-400 text-sm mb-6 font-medium">Please sign in to access your secure printing dashboard.</p>
        
        <button 
          type="button"
          onClick={handleRealGoogleRedirect} 
          className="w-full bg-white text-black font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-3 hover:bg-gray-200 transition-colors mb-6 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:scale-[1.02]"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24">
             <path fill="currentColor" d="M12.545,10.239v3.821h5.445c-0.712,2.315-2.647,3.972-5.445,3.972c-3.332,0-6.033-2.701-6.033-6.032s2.701-6.032,6.033-6.032c1.498,0,2.866,0.549,3.921,1.453l2.814-2.814C17.503,2.988,15.139,2,12.545,2C7.021,2,2.543,6.477,2.543,12s4.478,10,10.002,10c8.396,0,10.249-7.85,9.426-11.748L12.545,10.239z"/>
          </svg>
          Sign in with Google
        </button>
        
        <div className="relative flex py-2 items-center mb-6">
            <div className="flex-grow border-t border-white/10"></div>
            <span className="flex-shrink-0 mx-4 text-gray-500 text-xs font-semibold tracking-wider uppercase">or sign in with email</span>
            <div className="flex-grow border-t border-white/10"></div>
        </div>
        
        {error && <p className="text-red-400 text-sm mb-4 bg-red-500/10 py-2 rounded-lg">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <AnimatePresence>
            {isRegistering && (
              <motion.input initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}
                type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" 
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF] transition-all" 
              />
            )}
          </AnimatePresence>

          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email address" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF] transition-all" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF] transition-all" />
          
          <button type="submit" disabled={loading} className="w-full mt-2 bg-gradient-to-r from-[#00F0FF] to-[#7B2CFF] shadow-[0_0_20px_rgba(0,240,255,0.2)] hover:shadow-[0_0_30px_rgba(123,44,255,0.4)] font-bold py-3.5 px-4 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50">
            {loading ? "Processing..." : (isRegistering ? "Create Account" : "Sign In")}
          </button>
        </form>

        <p className="mt-6 text-sm text-gray-400">
          {isRegistering ? "Already have an account?" : "Don't have an account?"}
          <span onClick={() => setIsRegistering(!isRegistering)} className="text-[#00F0FF] ml-2 cursor-pointer hover:underline font-semibold">
            {isRegistering ? "Sign In" : "Register Now"}
          </span>
        </p>
      </GlassCard>
    </motion.div>
    </>
  );
};

// --- Main App ---

const App = () => {
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(localStorage.getItem('spex_auth') === 'true');

  const handleLogin = () => {
    localStorage.setItem('spex_auth', 'true');
    setIsAuthenticated(true);
  };

  return (
    <div className="min-h-screen gradient-bg text-white selection:bg-primary-500/30 overflow-x-hidden">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      
      {!showSplash && !isAuthenticated && <LoginScreen onLogin={handleLogin} />}

      {!showSplash && isAuthenticated && (
        <Router>
          <div className="flex flex-col min-h-screen">
            <Navbar />
            <div className="flex-1 max-w-6xl mx-auto w-full px-4 md:px-0 pb-12">
               <ChatBot />
               <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/waiting/:jobId" element={<Waiting />} />
                <Route path="/upload/:jobId" element={<UploadPage />} />
                <Route path="/payment/:jobId" element={<Payment />} />
                <Route path="/status/:jobId" element={<Status />} />
                <Route path="/history" element={<History />} />
                <Route path="/settings" element={<UserSettings />} />
              </Routes>
            </div>

            {/* User Footer */}
            <footer className="mt-auto p-6 border-t border-white/5 text-center bg-black/40 backdrop-blur-md">
               <p className="text-gray-500 text-xs font-semibold tracking-widest uppercase mb-1">© 2026 SPEX NETWORK. ALL RIGHTS RESERVED.</p>
               <p className="text-gray-400 text-[10px] uppercase font-bold tracking-[0.2em] animate-pulse">Created by Takshit(TAKX)</p>
            </footer>
          </div>
        </Router>
      )}
    </div>
  );
};

export default App;
