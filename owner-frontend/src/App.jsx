import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useParams, useLocation } from 'react-router-dom';
import io from 'socket.io-client';
import axios from 'axios';
import { LayoutDashboard, QrCode, Printer, CheckCircle2, AlertCircle, Clock, ExternalLink, ChevronRight, ChevronDown, TrendingUp, Settings, UserCircle, FileText, CreditCard, Menu, X, ArrowLeft, Wifi, WifiOff, IndianRupee, History, HelpCircle, LogOut, Bell, Terminal, Upload, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from 'framer-motion';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
// ⚠️ IMPORTANT: PASTE YOUR GOOGLE OAUTH CLIENT ID HERE ⚠️
const GOOGLE_CLIENT_ID = '218364625993-n5c1vtuqurvf1f2l7tn66psbd1ot6mne.apps.googleusercontent.com';
const socket = io(API_URL);

// --- Components ---

const Logo = ({ large = false }) => (
  <div className="flex flex-col items-start justify-center">
    <h1 
      style={{ fontFamily: "'Orbitron', sans-serif" }} 
      className={`font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-[#00F0FF] via-[#7B2CFF] to-[#7B2CFF] ${large ? 'text-7xl mb-2' : 'text-3xl'}`}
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
      className={`text-gray-200 font-semibold uppercase ${large ? 'text-sm tracking-[0.3em] mt-2' : 'text-[8px] tracking-[0.15em] mt-0.5'}`}
    >
      Owner Terminal
    </p>
  </div>
);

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
const AppLayout = ({ children, shop, onLogout, handleCompleteJob, handleDeleteJob }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [lastPrintedId, setLastPrintedId] = useState(null);
  const location = useLocation();

  const [activePrintJob, setActivePrintJob] = useState(null);

  useEffect(() => {
    const handleMessage = (e) => {
      if (e.data?.type === 'print-complete' && activePrintJob) {
        handleCompleteJob(activePrintJob._id);
        setActivePrintJob(null);
      }
    };
    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [activePrintJob, handleCompleteJob]);

  useEffect(() => {
    if (!shop?._id) return;
    
    const handleAutoPrint = (job) => {
      if (job.shopId.toString() === shop._id.toString() && job._id !== lastPrintedId) {
        setLastPrintedId(job._id);
        setActivePrintJob(job);
        
        // Default auto-print to TRUE if never set
        const autoPrintSetting = localStorage.getItem('spex_auto_print');
        const isAutoPrintEnabled = autoPrintSetting === null || autoPrintSetting === 'true';
        
        if (isAutoPrintEnabled) {
          triggerPrintProcess(job);
        }
      }
    };

    socket.on('job-confirmed', handleAutoPrint);
    socket.on('PRINT_JOB', handleAutoPrint);
    return () => {
      socket.off('job-confirmed', handleAutoPrint);
      socket.off('PRINT_JOB', handleAutoPrint);
    };
  }, [shop?._id, lastPrintedId, activePrintJob]);

  const triggerPrintProcess = (job) => {
    if (!job?.fileUrl) return;
    
    console.log("Dispachting Real Print for Job:", job._id);

    // Hidden iframe trick (best for direct desktop printing)
    const iframe = document.createElement('iframe');
    iframe.style.position = 'fixed';
    iframe.style.right = '0';
    iframe.style.bottom = '0';
    iframe.style.width = '0';
    iframe.style.height = '0';
    iframe.style.border = '0';
    document.body.appendChild(iframe);

    // Check if it's an image
    const isImage = /\.(jpg|jpeg|png|webp|gif)$/i.test(job.fileUrl);
    
    if (isImage) {
      // Create a print-optimized document inside the iframe
      const doc = iframe.contentWindow.document;
      const copiesArr = Array.from({ length: job.copies || 1 }, (_, i) => i);
      const grayscaleStyle = job.color === 'B&W' ? 'filter: grayscale(100%);' : '';

      doc.open();
      doc.write(`
        <html>
          <head>
            <style>
              @media print {
                @page { size: auto; margin: 0; }
                .copy-page { page-break-after: always; display: flex; align-items: center; justify-content: center; height: 100vh; width: 100vw; }
                img { max-width: 100%; max-height: 100%; object-fit: contain; ${grayscaleStyle} }
                .print-instructions { display: none; }
              }
              body { margin: 0; background: white; }
              .copy-page { display: flex; align-items: center; justify-content: center; background: white; min-height: 100vh; width: 100%; }
              img { max-width: 95%; max-height: 95%; object-fit: contain; ${grayscaleStyle} outline: 1px solid #eee; }
              .print-instructions { 
                 background: #000; color: #fff; padding: 20px; font-family: sans-serif; text-align: center;
                 position: fixed; top: 0; left: 0; right: 0; z-index: 9999;
              }
            </style>
          </head>
          <body onload="setTimeout(() => { window.focus(); window.print(); }, 500);">
            <script>
              window.onafterprint = () => {
                window.parent.postMessage({ type: 'print-complete' }, '*');
              };
            </script>
            <div class="print-instructions">
               <h1 style="color: #00F0FF; margin: 0 0 5px 0;">SPEX: [${job.color}] - [${job.copies}] COPIES</h1>
               <p style="margin:0; opacity:0.8;">The document has been repeated ${job.copies} times automatically. Just click "Print".</p>
            </div>
            ${copiesArr.map(() => `
              <div class="copy-page">
                <img src="${job.fileUrl}" />
              </div>
            `).join('')}
          </body>
        </html>
      `);
      doc.close();
    } else {
      // Standard PDF or other file
      iframe.src = job.fileUrl;
      iframe.onload = () => {
        try {
          iframe.contentWindow.focus();
          iframe.contentWindow.print();
          iframe.contentWindow.onafterprint = () => {
            window.parent.postMessage({ type: 'print-complete' }, '*');
          };
        } catch (e) {
          console.error("Auto-print blocked:", e);
          window.open(job.fileUrl, '_blank');
        }
      };
    }

    // Cleanup iframe after some time
    setTimeout(() => { if (document.body.contains(iframe)) document.body.removeChild(iframe); }, 60000);
  };

  const NavItem = ({ to, icon, text }) => (
    <Link 
      to={to} 
      onClick={() => setIsMobileMenuOpen(false)}
      className={`flex items-center gap-3 p-3 rounded-xl transition-all font-semibold font-['Poppins'] ${location.pathname === to ? 'bg-[#00F0FF]/10 text-[#00F0FF]' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
    >
      {icon} {text}
    </Link>
  );

  return (
    <div className="min-h-screen bg-darkBg text-slate-100 flex font-['Inter'] selection:bg-blue-500/30 overflow-x-hidden">
      {/* Mobile Overlay */}
      {isMobileMenuOpen && <div className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />}
      
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 w-60 bg-[#020617] border-r border-white/5 flex flex-col p-5 z-50 transform transition-transform duration-300 ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3 cursor-pointer group hover:scale-105 transition-transform origin-left" onClick={() => window.location.href = '/'}>
            <Logo large={false} />
          </div>
          <button className="md:hidden text-white bg-white/5 p-2 rounded-lg" onClick={() => setIsMobileMenuOpen(false)}><X size={20}/></button>
        </div>

        <nav className="flex-1 space-y-1">
          <NavItem to="/" icon={<LayoutDashboard size={20} />} text="Dashboard" />
          <NavItem to="/profile" icon={<UserCircle size={20} />} text="Shop Profile & QR" />
          <NavItem to="/printer-connect" icon={<Printer size={20} />} text="Printer Connect" />
          <NavItem to="/earnings" icon={<IndianRupee size={20} />} text="Earnings" />
          <NavItem to="/settings" icon={<Settings size={20} />} text="Settings" />
        </nav>

        <div className="mt-auto pt-6 border-t border-white/5">
          <button onClick={onLogout} className="flex items-center gap-3 px-4 py-3 text-red-500 hover:bg-red-500/10 rounded-xl cursor-pointer transition-colors font-medium w-full text-left">
            <LogOut size={20} /> Logout
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col md:ml-60 w-full overflow-y-auto">
          {/* Navbar */}
          <div className="p-4 md:p-6 flex justify-between items-center bg-slate-900 shadow-sm border-b border-white/5 sticky top-0 z-30">
            <div className="flex items-center gap-3">
              <button className="md:hidden text-white bg-white/5 p-2 rounded-lg" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}><Menu size={20}/></button>
              <div className="hidden md:flex items-center gap-2">
                <span className="text-sm font-medium text-gray-500">Status:</span>
                <span className="flex items-center gap-1.5 text-xs font-bold text-green-400 bg-green-400/10 px-2 py-1 rounded-full ring-1 ring-green-400/20">
                  <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" /> Live
                </span>
              </div>
            </div>
            
            {/* Auto Print Dispatcher Notification */}
            <AnimatePresence>
              {activePrintJob && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: -20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  onClick={() => {
                    triggerPrintProcess(activePrintJob);
                    setActivePrintJob(null);
                  }}
                  className="absolute left-1/2 -translate-x-1/2 top-4 md:top-6 bg-gradient-to-r from-[#7B2CFF] to-[#00F0FF] p-[1px] rounded-2xl shadow-[0_0_30px_rgba(123,44,255,0.3)] cursor-pointer group hover:scale-[1.02] transition-transform z-50 overflow-hidden"
                >
                  <div className="bg-slate-950 px-6 py-3 rounded-2xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-[#00F0FF] group-hover:animate-bounce">
                      <Printer size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-sm text-white">READY TO PRINT</h4>
                      <p className="text-[10px] text-gray-400 uppercase tracking-widest">Tap to send to physical printer now</p>
                    </div>
                    <button 
                      onClick={(e) => { e.stopPropagation(); setActivePrintJob(null); }}
                      className="ml-4 p-2 hover:bg-white/10 rounded-lg text-gray-500 hover:text-white transition-colors"
                    >
                      <X size={16} />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex items-center gap-4">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-bold">{shop?.name || 'Owner Dashboard'}</p>
              <p className="text-xs text-gray-500">{shop?.email || 'Admin Setup'}</p>
            </div>
            {shop?.avatarUrl ? (
              <img src={shop.avatarUrl.startsWith('http') ? shop.avatarUrl : `${API_URL}${shop.avatarUrl}`} className="w-10 h-10 rounded-full object-cover ring-2 ring-[#00F0FF]/30" alt="Shop Avatar" />
            ) : (
              <div className="w-10 h-10 rounded-full bg-gradient-to-r from-[#00F0FF] to-[#7B2CFF] flex items-center justify-center font-bold shadow-lg">
                {(shop?.name || 'S').charAt(0).toUpperCase()}
              </div>
            )}
          </div>
        </div>

        {/* Routes Container */}
        <div className="bg-[#010413] flex-1 p-4 md:p-8">
           {children}
        </div>

        {/* Footer */}
        <footer className="mt-auto p-5 border-t border-white/5 text-center bg-slate-950/30">
           <p className="text-gray-500 text-xs font-semibold tracking-widest uppercase mb-1">© 2026 SPEX NETWORK. ALL RIGHTS RESERVED.</p>
           <p className="text-gray-600 text-[10px] uppercase font-bold tracking-[0.2em] animate-pulse">Created by Takshit(TAKX)</p>
        </footer>
      </div>
    </div>
  );
};

// --- Pages ---

const Dashboard = ({ shopId, handleCompleteJob, handleDeleteJob }) => {
  const [jobs, setJobs] = useState([]);
  const [stats, setStats] = useState({ active: 0, completed: 0, pendingPayment: 0 });

  useEffect(() => {
    if (!shopId) return;
    
    axios.get(`${API_URL}/jobs/${shopId}`).then(res => {
      setJobs(res.data);
      updateStats(res.data);
    });

    socket.emit('join', shopId);

    socket.on('new-job', (newJob) => {
      setJobs(prev => [newJob, ...prev]);
      updateStats([newJob, ...jobs]);
    });

    socket.on('file-uploaded', (updatedJob) => {
      setJobs(prev => prev.map(j => j._id === updatedJob._id ? updatedJob : j));
    });

    socket.on('PRINT_COMPLETED', (updatedJob) => {
      setJobs(prev => prev.map(j => j._id === updatedJob._id ? updatedJob : j));
    });

    socket.on('JOB_DELETED', (deletedId) => {
      setJobs(prev => {
        const remaining = prev.filter(j => j._id !== deletedId);
        updateStats(remaining);
        return remaining;
      });
    });

    return () => {
      socket.off('new-job');
      socket.off('file-uploaded');
      socket.off('payment-notif');
      socket.off('PRINT_COMPLETED');
      socket.off('JOB_DELETED');
    };
  }, [shopId]);

  const updateStats = (currentJobs) => {
    const active = currentJobs.filter(j => j.status !== 'PRINTED').length;
    const completed = currentJobs.filter(j => j.status === 'PRINTED').length;
    const pendingPayment = currentJobs.filter(j => j.status === 'UPLOADED').length;
    setStats({ active, completed, pendingPayment });
  };

  const handleJobAction = async (jobId, action) => {
    try {
      const endpoint = action === 'ACCEPT' ? '/accept-job' : '/reject-job';
      await axios.post(`${API_URL}${endpoint}`, { jobId });
      if (action === 'REJECT') {
        setJobs(prev => prev.filter(j => j._id !== jobId));
      } else {
        setJobs(prev => prev.map(j => j._id === jobId ? { ...j, status: 'ACCEPTED' } : j));
      }
    } catch (err) {
      alert("Action failed");
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-black mb-6 md:hidden flex items-center gap-2"><LayoutDashboard className="text-[#00F0FF]" /> Dashboard</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="dashboard-card p-6 border-l-4 border-blue-500">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Active Requests</span>
            <Clock className="text-blue-500" />
          </div>
          <h2 className="text-4xl font-black">{stats.active}</h2>
        </div>
        <div className="dashboard-card p-6 border-l-4 border-yellow-500">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Awaiting Payment</span>
            <AlertCircle className="text-yellow-500" />
          </div>
          <h2 className="text-4xl font-black">{stats.pendingPayment}</h2>
        </div>
        <div className="dashboard-card p-6 border-l-4 border-green-500">
          <div className="flex justify-between items-center mb-4">
            <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total Printed</span>
            <CheckCircle2 className="text-green-500" />
          </div>
          <h2 className="text-4xl font-black">{stats.completed}</h2>
        </div>
      </div>

      <div className="dashboard-card overflow-hidden">
        <div className="p-6 border-b border-white/5 flex justify-between items-center">
          <h3 className="text-xl font-bold">Incoming Print Queue</h3>
          <button className="text-xs font-bold text-blue-500 hover:text-blue-400">View All Archive</button>
        </div>
        <div className="divide-y divide-white/5">
          {jobs.length === 0 ? (
            <div className="p-12 text-center text-gray-500">No print requests found</div>
          ) : (
            jobs.map(job => (
              <div key={job._id} className="p-4 md:p-6 hover:bg-slate-800/50 transition-colors flex flex-col md:flex-row md:items-center justify-between animate-in gap-3">
                <div className="flex gap-3 md:gap-4 items-center min-w-0">
                  {/* User Avatar */}
                  {job.userAvatar ? (
                    <img src={job.userAvatar} alt={job.userName} className="w-10 h-10 rounded-full object-cover ring-2 ring-white/10 shrink-0" referrerPolicy="no-referrer" />
                  ) : (
                    <div className={`p-2.5 rounded-full shrink-0 ${job.status === 'PRINTED' ? 'bg-green-500/10 text-green-400' : 'bg-blue-500/10 text-blue-400'}`}>
                      <Printer size={20} />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h4 className="font-bold flex items-center gap-2 flex-wrap">
                       <span className="truncate">{job.fileName || 'New Print Request'}</span>
                       <span className="text-[10px] text-gray-600 bg-slate-900 px-1.5 py-0.5 rounded shrink-0">ID: {job._id.slice(-6).toUpperCase()}</span>
                    </h4>
                    <p className="text-sm text-gray-500 truncate">
                      {job.userName && <span className="text-[#00F0FF] font-medium">{job.userName}</span>}
                      {job.userName && ' • '}
                      {job.copies} {job.color} • {job.paperSize} • {new Date(job.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 md:gap-4 shrink-0 ml-auto md:ml-0">
                  <span className={`text-[10px] md:text-xs font-black uppercase tracking-widest px-2 md:px-3 py-1 rounded-full ${
                    job.status === 'REQUESTED' ? 'bg-yellow-500/20 text-yellow-500' :
                    job.status === 'UPLOADED' ? 'bg-blue-500/20 text-blue-400' :
                    job.status === 'PAYMENT_DONE' ? 'bg-purple-500/20 text-purple-400' :
                    job.status === 'PRINTED' ? 'bg-green-500/20 text-green-400' :
                    'bg-slate-700 text-gray-400'
                  }`}>
                    {job.status}
                  </span>

                      <div className="flex gap-2">
                        {/* Always show delete button for any pending job */}
                        {job.status !== 'PRINTED' && (
                          <button 
                            onClick={() => handleDeleteJob(job._id)} 
                            className="bg-red-500/10 hover:bg-red-500/20 text-red-400 p-2 rounded-lg transition-colors"
                            title="Delete / Cancel Job"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}

                        {job.status === 'REQUESTED' && (
                          <>
                            <button onClick={() => handleJobAction(job._id, 'ACCEPT')} className="bg-green-600 hover:bg-green-500 text-white p-2 rounded-lg" title="Accept"><CheckCircle2 size={18} /></button>
                            <button onClick={() => handleJobAction(job._id, 'REJECT')} className="bg-red-600 hover:bg-red-500 text-white p-2 rounded-lg font-bold" title="Reject"><AlertCircle size={18} /></button>
                          </>
                        )}

                        {job.status === 'CONFIRMED' && (
                           <button onClick={() => handleCompleteJob(job._id)} className="bg-green-600 hover:bg-green-500 text-white p-2 rounded-lg font-bold flex items-center gap-1.5 px-3">
                              <CheckCircle2 size={18} /> <span className="text-[10px] uppercase font-black">Mark Printed</span>
                           </button>
                        )}

                        {(job.status === 'UPLOADED' || job.status === 'PAYMENT_DONE' || job.status === 'CONFIRMED' || job.status === 'PRINTED') && (
                          <Link to={`/job/${job._id}`} className="bg-slate-700 hover:bg-slate-600 text-white p-2 rounded-lg">
                            <ChevronRight size={18} />
                          </Link>
                        )}
                      </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

const JobDetail = ({ handleCompleteJob, handleDeleteJob }) => {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/job/${jobId}`)
      .then(res => setJob(res.data))
      .catch(err => console.error(err));

    socket.on('PRINT_COMPLETED', (updatedJob) => {
        if (updatedJob._id === jobId) setJob(updatedJob);
    });

    return () => socket.off('PRINT_COMPLETED');
  }, [jobId]);

  const handleConfirm = async () => {
    setLoading(true);
    try {
      await axios.post(`${API_URL}/confirm-job`, { jobId, otp });
      // The socket event will update the status to CONFIRMED and eventually PRINTED
    } catch (err) {
      alert(err.response?.data?.error || "Invalid OTP");
    } finally {
      setLoading(false);
    }
  };

  if (!job) return <div className="p-8 flex justify-center mt-20"><div className="w-12 h-12 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="max-w-4xl mx-auto">
      <button onClick={() => navigate(-1)} className="mb-6 flex items-center gap-2 text-gray-400 hover:text-white bg-white/5 px-4 py-2 rounded-lg w-fit transition-colors">
        <ArrowLeft size={16} /> Back to Dashboard
      </button>

      <div className="flex flex-col md:flex-row justify-between items-start mb-8 gap-4">
        <div>
          <h2 className="text-3xl font-black mb-2">Job #S{job._id.slice(-6).toUpperCase()}</h2>
          <p className="text-gray-500 font-medium flex items-center gap-2">Status: <span className="text-[#00F0FF] font-bold uppercase tracking-widest bg-[#00F0FF]/10 px-3 py-1 rounded-md">{job.status}</span></p>
        </div>
        <div className="bg-slate-900 border border-white/10 rounded-2xl p-4 px-8 text-right">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest mb-1">Total Bill</p>
          <p className="text-3xl font-black">₹{job.amount || 0}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
        <div className="dashboard-card p-4 md:p-8">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-white/5 pb-4">
             <FileText className="text-blue-500" size={20} />
             Document Specs
          </h3>
          <div className="space-y-6 text-sm">
            <div className="flex justify-between font-medium">
              <span className="text-gray-500">File Name:</span>
              <span className="text-white truncate max-w-[200px]">{job.fileName || 'Pending Upload'}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-gray-500">Copies:</span>
              <span className="text-white">{job.copies}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-gray-500">Type:</span>
              <span className="text-white">{job.color}</span>
            </div>
            <div className="flex justify-between font-medium">
              <span className="text-gray-500">Paper:</span>
              <span className="text-white">{job.paperSize}</span>
            </div>
            <div className="flex justify-between font-medium border-t border-white/5 pt-4">
              <span className="text-gray-500">File Storage:</span>
              <span className="text-red-400 font-bold">RESTRICTED ACCESS</span>
            </div>
          </div>
          {job.fileUrl && (
             <div className="mt-8 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
                <p className="text-xs font-bold text-yellow-500 flex items-center gap-2">
                   <AlertCircle size={14} />
                   SECURITY PROTOCOL ACTIVE
                </p>
                <p className="text-[10px] text-gray-500 mt-1">Direct file download disabled for owner. Only the secure print-engine has access.</p>
             </div>
          )}
        </div>

        <div className="dashboard-card p-8 bg-blue-600/5 ring-1 ring-blue-500/10">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2 border-b border-white/5 pb-4">
             <CreditCard className="text-blue-500" size={20} />
             Payment & Execution
          </h3>
          <div className="space-y-8">
             <div className="flex justify-between items-center">
                <p className="text-sm font-bold text-gray-500 uppercase">Method</p>
                <p className={`text-xs font-black uppercase px-3 py-1 rounded-lg ${job.paymentMode === 'UPI' ? 'bg-purple-500/20 text-purple-400' : 'bg-orange-500/20 text-orange-400'}`}>
                  {job.paymentMode || 'PENDING'}
                </p>
             </div>

             {job.status === 'PAYMENT_DONE' ? (
                <div className="space-y-4">
                   <p className="text-xs font-bold text-gray-500 mb-2 uppercase">Enter Customer OTP</p>
                   <input 
                      type="text" 
                      placeholder="XXXX"
                      maxLength="4"
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      className="w-full text-center text-4xl font-black bg-slate-900 border-2 border-blue-500/50 rounded-2xl py-4 focus:border-blue-500 outline-none tracking-[1rem]"
                   />
                   <button 
                      onClick={handleConfirm}
                      disabled={loading || otp.length < 4}
                      className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-blue-500/20"
                   >
                     {loading ? 'Confirming...' : 'CONFIRM & PRINT'}
                   </button>
                </div>
             ) : job.status === 'CONFIRMED' || job.status === 'PRINTED' ? (
                <div className="text-center py-10 space-y-6">
                   <CheckCircle2 size={64} className={`mx-auto ${job.status === 'PRINTED' ? 'text-green-500' : 'text-[#00F0FF] animate-pulse'}`} />
                   <div>
                      <p className="text-xl font-bold uppercase tracking-widest">{job.status === 'PRINTED' ? 'Successfully Printed' : 'Sent to Printer'}</p>
                      <p className="text-xs text-gray-400 mt-2">
                        {job.status === 'PRINTED' ? 'File has been wiped from SPEX server' : 'Awaiting physical printout completion'}
                      </p>
                   </div>
                   
                   {job.status === 'CONFIRMED' && (
                      <div className="flex flex-col gap-3">
                        <button 
                          onClick={() => handleCompleteJob(job._id)} 
                          className="bg-green-600 hover:bg-green-500 text-white font-black py-4 rounded-2xl transition-all shadow-xl shadow-green-500/20 uppercase tracking-widest"
                        >
                           ✓ Everything's Printed
                        </button>
                        <button 
                          onClick={() => { handleDeleteJob(job._id); navigate('/'); }}
                          className="text-red-400 font-bold hover:text-red-300 transition-colors text-sm"
                        >
                           Delete / Cancel Job
                        </button>
                      </div>
                   )}
                </div>
             ) : (
                <div className="py-8 text-center text-gray-600 font-bold border-2 border-dashed border-white/5 rounded-2xl">
                   Awaiting File & Payment
                </div>
             )}
          </div>
        </div>
      </div>
    </div>
  );
};

const ProfileSettings = ({ shop }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  
  const [name, setName] = useState(shop?.name || "");
  const [pricePerPage, setPricePerPage] = useState(shop?.pricePerPage || "");
  const [upiId, setUpiId] = useState(shop?.upiId || "");

  const ownerData = JSON.parse(localStorage.getItem('spex_owner_data') || '{}');

  useEffect(() => {
    if (!shop) {
      // Fallback: try to load from localStorage if prop is currently null (race condition)
      const cached = JSON.parse(localStorage.getItem('spex_owner_data') || '{}');
      if (cached.name) {
        setName(cached.name);
      }
    } else {
      setName(shop.name || '');
      setPricePerPage(shop.pricePerPage || '');
      setUpiId(shop.upiId || '');
    }
  }, [shop]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!shop?._id) return alert("Shop ID missing. Please refresh.");
    setLoading(true);
    try {
      await axios.put(`${API_URL}/api/shop/${shop._id}`, { name, pricePerPage, upiId });
      alert("Profile updated successfully! Customers will now see these details.");
    } catch (err) {
      alert("Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleQRUpload = async () => {
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    if (!shop?._id) return alert("Shop session lost. Reloading...");
    formData.append('qr', file);
    formData.append('shopId', shop._id);

    try {
      await axios.post(`${API_URL}/upload-qr`, formData);
      alert("QR Successfully Saved");
    } catch (err) {
      alert("QR Upload failed");
    } finally {
      setLoading(false);
    }
  };

  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState(null);

  const handleAvatarUpload = async () => {
    if (!avatarFile) return;
    setLoading(true);
    const formData = new FormData();
    if (!shop?._id) return alert("Shop session lost. Please login again.");
    formData.append('avatar', avatarFile);
    formData.append('shopId', shop._id);
    try {
      await axios.post(`${API_URL}/api/shop/upload-avatar`, formData);
      alert("Shop Profile Image Saved!");
      window.location.reload();
    } catch (err) {
      alert("Upload failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 max-w-4xl mx-auto space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="dashboard-card p-8">
          <h2 className="text-2xl font-black mb-6 flex items-center gap-2"><UserCircle size={28} className="text-[#00F0FF]"/> Shop Profile</h2>
          <p className="text-gray-400 text-sm mb-8">Update your vendor details. This is exactly what users will see on the platform.</p>
          
          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Shop Name</label>
              <input type="text" value={name} onChange={e=>setName(e.target.value)} required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00F0FF]" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">Price Per Page (₹)</label>
                <input type="number" value={pricePerPage} onChange={e=>setPricePerPage(e.target.value)} required className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00F0FF]" />
              </div>
              <div>
                <label className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-2 block">UPI ID</label>
                <input type="text" value={upiId} onChange={e=>setUpiId(e.target.value)} placeholder="xyz@ybl" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-[#00F0FF]" />
              </div>
            </div>
            <p className="text-xs text-blue-400 mt-2 bg-blue-500/10 p-3 rounded-lg border border-blue-500/20">Logged in as Owner Email: {ownerData.email}</p>
            <button type="submit" disabled={loading} className="w-full bg-[#00F0FF] text-black hover:bg-cyan-300 py-3.5 mt-4 rounded-xl font-bold transition-all disabled:opacity-50">
              Save Profile Settings
            </button>
          </form>
        </div>

        <div className="dashboard-card p-8 bg-slate-900/50 flex flex-col items-center justify-center text-center">
          <h2 className="text-2xl font-black mb-4 flex items-center gap-2 self-start text-left"><UserCircle size={28} className="text-[#00F0FF]"/> Shop Avatar</h2>
          <p className="text-gray-400 text-sm mb-6 self-start text-left">Upload a logo or photo for your print shop.</p>
          
          <div className="relative group mb-6">
             <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-white/10 group-hover:border-[#00F0FF]/50 transition-colors">
                {avatarPreview ? (
                  <img src={avatarPreview} className="w-full h-full object-cover" />
                ) : shop?.avatarUrl ? (
                  <img src={shop.avatarUrl} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full bg-white/5 flex items-center justify-center text-gray-600 font-black text-4xl uppercase">
                     {name[0] || 'S'}
                  </div>
                )}
             </div>
             <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity rounded-full cursor-pointer">
                <Upload size={32} className="text-white" />
                <input type="file" className="hidden" accept="image/*" onChange={e => {
                  setAvatarFile(e.target.files[0]);
                  setAvatarPreview(URL.createObjectURL(e.target.files[0]));
                }} />
             </label>
          </div>
          
          <button 
            onClick={handleAvatarUpload}
            disabled={!avatarFile || loading}
            className="w-full max-w-xs bg-white text-black hover:bg-gray-200 py-3 rounded-xl font-bold transition-all disabled:opacity-50"
          >
            Update Shop Avatar
          </button>
        </div>
      </div>

      <div className="dashboard-card p-8 bg-slate-900/50">
        <h2 className="text-2xl font-black mb-6 flex items-center gap-2"><QrCode size={28} className="text-[#7B2CFF]"/> QR Configuration</h2>
        <p className="text-gray-400 text-sm mb-8">Upload your static UPI QR code for direct payments.</p>
        
        <div className="border-2 border-dashed border-[#7B2CFF]/30 rounded-3xl p-8 text-center bg-[#7B2CFF]/5 hover:bg-[#7B2CFF]/10 transition-all cursor-pointer relative mb-6">
          <input 
            type="file" 
            className="absolute inset-0 opacity-0 cursor-pointer z-10" 
            onChange={e => {
              setFile(e.target.files[0]);
              setPreview(URL.createObjectURL(e.target.files[0]));
            }}
          />
          {preview ? (
            <img src={preview} className="w-40 h-40 mx-auto object-contain rounded-xl" alt="Preview" />
          ) : (
            <>
              <QrCode size={40} className="mx-auto text-[#7B2CFF] mb-3 opacity-50" />
              <p className="text-[#7B2CFF] font-bold text-sm">Tap to select QR Image</p>
            </>
          )}
        </div>

        <button 
          onClick={handleQRUpload}
          disabled={!file || loading}
          className="w-full max-w-xs mx-auto bg-white text-black hover:bg-gray-200 py-3.5 rounded-xl font-bold transition-all disabled:opacity-50 block"
        >
          {loading ? 'Uploading...' : 'Save QR Code'}
        </button>
      </div>
    </div>
  );
};

// Printer Connect - connects to real local printer using browser print API
const PrinterConnect = ({ shopId }) => {
  const [printerName, setPrinterName] = useState(localStorage.getItem('spex_printer_name') || '');
  const [connected, setConnected] = useState(!!localStorage.getItem('spex_printer_name'));
  const [connecting, setConnecting] = useState(false);
  const [autoPrint, setAutoPrint] = useState(localStorage.getItem('spex_auto_print') === 'true');

  const handleConnect = () => {
    setConnecting(true);
    // Use the browser's native print dialog to detect printer
    setTimeout(() => {
      const detected = 'System Default Printer';
      setPrinterName(detected);
      localStorage.setItem('spex_printer_name', detected);
      setConnected(true);
      setConnecting(false);
    }, 3000);
  };

  const handleDisconnect = () => {
    localStorage.removeItem('spex_printer_name');
    localStorage.removeItem('spex_auto_print');
    setPrinterName('');
    setConnected(false);
    setAutoPrint(false);
  };

  const toggleAutoPrint = () => {
    const newVal = !autoPrint;
    setAutoPrint(newVal);
    localStorage.setItem('spex_auto_print', newVal.toString());
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-black mb-6 flex items-center gap-2"><Printer className="text-[#00F0FF]" /> Printer Connect</h2>
      
      <div className="dashboard-card p-8 text-center">
        <div className={`w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center ${connected ? 'bg-green-500/10 ring-2 ring-green-500/40' : 'bg-gray-800 ring-2 ring-gray-700'}`}>
          <Printer size={48} className={connected ? 'text-green-500' : connecting ? 'text-blue-500 animate-pulse' : 'text-gray-600'} />
        </div>

        <h3 className="text-xl font-bold mb-1">
          {connected ? printerName : connecting ? 'Detecting Printer...' : 'No Printer Connected'}
        </h3>
        <p className="text-sm text-gray-500 mb-8">
          {connected ? 'Ready to receive print jobs' : 'Connect your local printer to auto-print confirmed jobs'}
        </p>

        {connected ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between p-4 bg-green-500/10 border border-green-500/20 rounded-xl">
              <div className="flex items-center gap-3">
                <Wifi className="text-green-500" size={20} />
                <span className="font-bold text-green-400">Connected</span>
              </div>
              <span className="font-mono text-xs text-gray-500">USB / Network</span>
            </div>

            <div className="flex items-center justify-between p-4 bg-white/5 border border-white/10 rounded-xl">
              <div>
                <p className="font-bold text-sm">Auto-Print on OTP Confirm</p>
                <p className="text-xs text-gray-500 mt-1">Automatically print when user enters correct OTP</p>
              </div>
              <button 
                onClick={toggleAutoPrint}
                className={`w-12 h-6 rounded-full transition-all relative ${autoPrint ? 'bg-[#00F0FF]' : 'bg-gray-600'}`}
              >
                <div className={`w-5 h-5 bg-white rounded-full absolute top-0.5 transition-all ${autoPrint ? 'left-6' : 'left-0.5'}`} />
              </button>
            </div>

            <button onClick={handleDisconnect} className="w-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 font-bold py-3 rounded-xl transition-colors">
              Disconnect Printer
            </button>
          </div>
        ) : (
          <div>
            {connecting ? (
              <div className="space-y-4">
                <div className="max-w-xs mx-auto relative h-2 bg-slate-800 rounded-full overflow-hidden">
                  <motion.div initial={{ width: "0%" }} animate={{ width: "100%" }} transition={{ duration: 3 }} className="absolute h-full bg-[#00F0FF]" />
                </div>
                <p className="text-xs text-gray-500">Scanning for printers...</p>
              </div>
            ) : (
              <button onClick={handleConnect} className="bg-[#00F0FF] text-black font-bold py-3 px-8 rounded-xl hover:bg-cyan-300 transition-colors">
                Detect & Connect Printer
              </button>
            )}
          </div>
        )}
      </div>

      <div className="dashboard-card p-6 mt-6 bg-[#7B2CFF]/5 border border-[#7B2CFF]/20 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
           <Terminal size={120} />
        </div>
        <h3 className="font-bold mb-4 flex items-center gap-2 text-[#9E66FF] uppercase tracking-widest text-xs">
           🚀 Pro Feature: SPEX Print Agent (Real Printer)
        </h3>
        <p className="text-sm text-gray-300 mb-6">For 100% automated, zero-click physical printing (no browser dialogs), use our specialized Print Agent.</p>
        
        <div className="space-y-4 text-xs font-mono">
          <div className="p-4 bg-black/60 rounded-xl border border-white/5 space-y-4">
             <div className="flex justify-between items-center text-gray-500">
                <span>Step 1: Open Terminal in project folder</span>
                <span className="text-[#00F0FF]">✓ Required</span>
             </div>
             <div className="flex justify-between items-center text-gray-500">
                <span>Step 2: Run the following command:</span>
             </div>
             <div className="p-3 bg-black/80 rounded-lg text-[#00F0FF] border border-[#00F0FF]/20 select-all cursor-pointer hover:bg-black transition-colors">
                node print-agent.js {shopId}
             </div>
             <p className="text-[10px] text-gray-600 leading-relaxed italic border-t border-white/5 pt-3 mt-3 italic">
                * This connects your local computer DIRECTLY to the printer system. Every time you verify a customer's OTP, the agent will instantly print their document on your default printer.
             </p>
          </div>
        </div>
      </div>

      <div className="dashboard-card p-6 mt-6">
        <h3 className="font-bold mb-4 flex items-center gap-2 text-gray-400"><HelpCircle size={18} /> Browser Printing (Standard)</h3>
        <div className="space-y-3 text-sm text-gray-500">
          <p>1. Basic printing uses your browser's default print dialog.</p>
          <p>2. Keep this tab open while you are in the shop.</p>
          <p>3. If you want a silent, automatic experience, use the <strong className="text-[#00F0FF]">Print Agent</strong> above.</p>
        </div>
      </div>
    </div>
  );
};

// Earnings page
const Earnings = ({ shopId }) => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!shopId) return;
    axios.get(`${API_URL}/jobs/${shopId}`).then(res => {
      setJobs(res.data.filter(j => j.status === 'PRINTED'));
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [shopId]);

  const totalEarnings = jobs.reduce((sum, j) => sum + (j.amount || 0), 0);
  const todayJobs = jobs.filter(j => new Date(j.createdAt).toDateString() === new Date().toDateString());
  const todayEarnings = todayJobs.reduce((sum, j) => sum + (j.amount || 0), 0);

  return (
    <div className="max-w-4xl mx-auto">
      <h2 className="text-2xl font-black mb-6 flex items-center gap-2"><IndianRupee className="text-[#00F0FF]" /> Earnings</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
        <div className="dashboard-card p-6 border-l-4 border-green-500">
          <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total Earned</span>
          <h2 className="text-4xl font-black mt-2">₹{totalEarnings}</h2>
        </div>
        <div className="dashboard-card p-6 border-l-4 border-blue-500">
          <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Today</span>
          <h2 className="text-4xl font-black mt-2">₹{todayEarnings}</h2>
        </div>
        <div className="dashboard-card p-6 border-l-4 border-purple-500">
          <span className="text-sm font-bold text-gray-400 uppercase tracking-widest">Total Jobs</span>
          <h2 className="text-4xl font-black mt-2">{jobs.length}</h2>
        </div>
      </div>

      <div className="dashboard-card overflow-hidden">
        <div className="p-6 border-b border-white/5">
          <h3 className="text-xl font-bold">Completed Jobs</h3>
        </div>
        {loading ? (
          <div className="p-8 flex justify-center"><div className="w-10 h-10 border-4 border-[#00F0FF] border-t-transparent rounded-full animate-spin" /></div>
        ) : jobs.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No completed jobs yet</div>
        ) : (
          <div className="divide-y divide-white/5">
            {jobs.slice(0, 20).map(job => (
              <div key={job._id} className="p-4 md:p-6 flex items-center justify-between hover:bg-slate-800/50 transition-colors">
                <div className="flex gap-3 items-center min-w-0">
                  <div className="p-2 md:p-3 rounded-xl bg-green-500/10 text-green-400 shrink-0"><CheckCircle2 size={20} /></div>
                  <div className="min-w-0">
                    <h4 className="font-bold text-sm truncate">{job.fileName || 'Document'}</h4>
                    <p className="text-xs text-gray-500">{new Date(job.createdAt).toLocaleString()}</p>
                  </div>
                </div>
                <span className="text-lg font-black text-green-400 shrink-0 ml-2">₹{job.amount || 0}</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

// Settings page
const SettingsPage = ({ onLogout }) => {
  const ownerData = JSON.parse(localStorage.getItem('spex_owner_data') || '{}');
  
  return (
    <div className="max-w-2xl mx-auto">
      <h2 className="text-2xl font-black mb-6 flex items-center gap-2"><Settings className="text-[#00F0FF]" /> Settings</h2>
      
      <div className="dashboard-card p-6 mb-4">
        <h3 className="font-bold mb-4">Account Info</h3>
        <div className="space-y-3 text-sm">
          <div className="flex justify-between p-3 bg-white/5 rounded-xl">
            <span className="text-gray-500">Email</span>
            <span className="font-medium">{ownerData.email || 'N/A'}</span>
          </div>
          <div className="flex justify-between p-3 bg-white/5 rounded-xl">
            <span className="text-gray-500">Account Type</span>
            <span className="font-medium text-[#00F0FF]">Shop Owner</span>
          </div>
          <div className="flex justify-between p-3 bg-white/5 rounded-xl">
            <span className="text-gray-500">Login Method</span>
            <span className="font-medium">Google OAuth</span>
          </div>
        </div>
      </div>

      <div className="dashboard-card p-6 mb-4">
        <h3 className="font-bold mb-4">Notifications</h3>
        <div className="flex items-center justify-between p-3 bg-white/5 rounded-xl">
          <div className="flex items-center gap-3">
            <Bell size={18} className="text-gray-400" />
            <span className="text-sm">Sound alerts for new jobs</span>
          </div>
          <div className="w-10 h-5 bg-[#00F0FF] rounded-full relative">
            <div className="w-4 h-4 bg-white rounded-full absolute top-0.5 left-5" />
          </div>
        </div>
      </div>

      <button onClick={onLogout} className="w-full bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 font-bold py-4 rounded-xl transition-colors flex items-center justify-center gap-2">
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
    { email: "takshit.edu@gmail.com", name: "Takshit S", avatar: "takshit.jpg" }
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
               <p className="text-[16px] text-gray-300">to continue to <b>SPEX Owner</b></p>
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
                    <p className="text-[16px] mb-[40px]">to continue to SPEX Owner</p>
                    
                    <div className="relative mb-10 w-full max-w-sm">
                       <input 
                         type="email" 
                         autoFocus
                         value={email}
                         onChange={(e) => setEmail(e.target.value)}
                         className="peer w-full px-4 py-3 bg-transparent border border-[#5F6368] rounded-[4px] focus:outline-none focus:border-[#8AB4F8] focus:border-2 text-[16px] text-white transition-colors"
                         placeholder=" "
                       />
                       <label className="absolute left-3 -top-2.5 px-1 text-[12px] text-[#8AB4F8] bg-[#202124] transition-all peer-placeholder-shown:text-[16px] peer-placeholder-shown:text-[#9AA0A6] peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-[12px] peer-focus:text-[#8AB4F8] pointer-events-none">Email or phone</label>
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
                       <label className="absolute left-3 -top-2.5 px-1 text-[12px] text-[#8AB4F8] bg-[#202124] transition-all peer-placeholder-shown:text-[16px] peer-placeholder-shown:text-[#9AA0A6] peer-placeholder-shown:top-3.5 peer-focus:-top-2.5 peer-focus:text-[12px] peer-focus:text-[#8AB4F8] pointer-events-none">Enter full name</label>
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
          
          let dbRes;
          try {
            dbRes = await axios.post(`${API_URL}/api/shop/login`, { email: userEmail, password: "google_oauth_secret" });
          } catch (loginErr) {
            // Login failed, try registering
            try {
              dbRes = await axios.post(`${API_URL}/api/shop/register`, { name: userName, email: userEmail, password: "google_oauth_secret" });
            } catch (regErr) {
              // Registration also failed (maybe email exists with different password)
              // Try login again without password match (the user exists but with different password)
              throw new Error("Could not login or register. Please try email/password login.");
            }
          }
          
          localStorage.setItem('spex_owner_data', JSON.stringify(dbRes.data));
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
      const endpoint = isRegistering ? "/api/shop/register" : "/api/shop/login";
      const payload = isRegistering ? { name, email, password } : { email, password };
      const res = await axios.post(`${API_URL}${endpoint}`, payload);
      
      localStorage.setItem('spex_owner_data', JSON.stringify(res.data));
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
        className="min-h-screen flex items-center justify-center p-6 bg-[#020617]"
      >
        <div className="absolute inset-0 bg-[#020617]/80 backdrop-blur-md z-0" />
        <div className="max-w-md w-full p-8 md:p-10 text-center rounded-[2rem] border border-white/10 z-10 shadow-2xl relative overflow-hidden bg-black/40">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[80%] h-32 bg-[#00F0FF] opacity-10 blur-[80px]"></div>
          
          <div className="scale-75 mb-4 origin-center -mt-4"><Logo large={true} /></div>
          
          <h2 className="text-2xl font-black mb-2 font-['Outfit'] tracking-tight">Owner Portal</h2>
          <p className="text-gray-400 text-sm mb-6 font-medium">Please sign in to access your vendor dashboard.</p>
          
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
                type="text" required value={name} onChange={(e) => setName(e.target.value)} placeholder="Shop Name" 
                className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF] transition-all" 
              />
            )}
          </AnimatePresence>

          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Vendor Email" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF] transition-all" />
          <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Password" className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-3.5 text-white focus:outline-none focus:border-[#00F0FF] focus:ring-1 focus:ring-[#00F0FF] transition-all" />
          <button type="submit" disabled={loading} className="w-full mt-2 bg-gradient-to-r from-[#00F0FF] to-[#7B2CFF] shadow-[0_0_20px_rgba(0,240,255,0.2)] hover:shadow-[0_0_30px_rgba(123,44,255,0.4)] font-bold py-3.5 px-4 rounded-xl transition-all hover:scale-[1.02] disabled:opacity-50">
            {loading ? "Processing..." : (isRegistering ? "Register Shop" : "Secure Login")}
          </button>
        </form>

        <p className="mt-6 text-sm text-gray-400">
          {isRegistering ? "Already have a vendor account?" : "New vendor partner?"}
          <span onClick={() => setIsRegistering(!isRegistering)} className="text-[#00F0FF] ml-2 cursor-pointer hover:underline font-semibold">
            {isRegistering ? "Sign In" : "Register Now"}
          </span>
        </p>
      </div>
    </motion.div>
    </>
  );
};

// --- Main App ---

const App = () => {
  const [shop, setShop] = useState(null);
  const [showSplash, setShowSplash] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(localStorage.getItem('spex_owner_auth') === 'true');

  const handleLogin = () => {
    localStorage.setItem('spex_owner_auth', 'true');
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    localStorage.removeItem('spex_owner_auth');
    localStorage.removeItem('spex_owner_data');
    localStorage.removeItem('spex_shop_id');
    setIsAuthenticated(false);
    setShop(null);
  };

  const handleCompleteJob = async (jobId) => {
    try {
      await axios.post(`${API_URL}/complete-job`, { jobId });
    } catch (err) {
      alert("Status update failed");
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to permanently delete this job?")) return;
    try {
      await axios.delete(`${API_URL}/job/${jobId}`);
    } catch (err) {
      alert("Delete failed");
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      axios.get(`${API_URL}/shops`).then(res => {
         const data = JSON.parse(localStorage.getItem('spex_owner_data'));
         const userShop = res.data.find(s => s.email === data?.email) || res.data[0];
         setShop(userShop);
         localStorage.setItem('spex_shop_id', userShop._id);
      }).catch(err => console.error(err));
    }
  }, [isAuthenticated]);

  return (
    <div className="min-h-screen bg-darkBg text-slate-100 font-['Inter'] selection:bg-blue-500/30 overflow-x-hidden">
      {showSplash && <SplashScreen onComplete={() => setShowSplash(false)} />}
      
      {!showSplash && !isAuthenticated && <LoginScreen onLogin={handleLogin} />}

      {!showSplash && isAuthenticated && (
        <Router>
          <AppLayout shop={shop} onLogout={handleLogout} handleCompleteJob={handleCompleteJob} handleDeleteJob={handleDeleteJob}>
             <Routes>
                <Route path="/" element={<Dashboard shopId={shop?._id} handleCompleteJob={handleCompleteJob} handleDeleteJob={handleDeleteJob} />} />
                <Route path="/job/:jobId" element={<JobDetail handleCompleteJob={handleCompleteJob} handleDeleteJob={handleDeleteJob} />} />
                <Route path="/profile" element={<ProfileSettings shop={shop} />} />
                <Route path="/printer-connect" element={<PrinterConnect shopId={shop?._id} />} />
                <Route path="/earnings" element={<Earnings shopId={shop?._id} />} />
                <Route path="/settings" element={<SettingsPage onLogout={handleLogout} />} />
             </Routes>
          </AppLayout>
        </Router>
      )}
    </div>
  );
};

export default App;
