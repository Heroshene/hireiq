import React, { useState } from 'react';
import LandingPage from './components/LandingPage';
import CandidatePortal from './components/CandidatePortal';
import RecruiterPortal from './components/RecruiterPortal';
import AdminPortal from './components/AdminPortal';
import Toast from './components/Toast';
import { User, Building2, ShieldEllipsis, ArrowRight, ArrowLeft, Cpu, Sparkles } from 'lucide-react';

type ScreenState = 'landing' | 'get-started' | 'candidate' | 'recruiter' | 'admin';

interface ToastMessage {
  text: string;
  type: 'success' | 'error' | 'info';
}

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<ScreenState>('landing');
  const [toast, setToast] = useState<ToastMessage | null>(null);

  // Authorized user state
  const [authorizedUser, setAuthorizedUser] = useState<{
    id: string;
    name: string;
    email: string;
    role: string;
    companyId?: string;
  } | null>(null);

  React.useEffect(() => {
    const saved = localStorage.getItem('hireiq_session');
    if (saved) {
      try {
        const user = JSON.parse(saved);
        if (user && user.id && user.role) {
          setAuthorizedUser(user);
          if (user.role === 'candidate') {
            setCurrentScreen('candidate');
          } else if (user.role === 'recruiter') {
            setCurrentScreen('recruiter');
          } else if (user.role === 'admin') {
            setCurrentScreen('admin');
          }
        }
      } catch (e) {
        localStorage.removeItem('hireiq_session');
      }
    }
  }, []);

  const triggerToast = (text: string, type: 'success' | 'error' | 'info') => {
    setToast({ text, type });
  };

  const handleLoginSuccess = (user: { id: string; name: string; email: string; role: string; companyId?: string }) => {
    setAuthorizedUser(user);
    localStorage.setItem('hireiq_session', JSON.stringify(user));
    // Explicitly transition screen cleanly
    if (user.role === 'candidate') {
      setCurrentScreen('candidate');
    } else if (user.role === 'recruiter') {
      setCurrentScreen('recruiter');
    } else if (user.role === 'admin') {
      setCurrentScreen('admin');
    }
  };

  const handleBackToLanding = () => {
    setAuthorizedUser(null);
    localStorage.removeItem('hireiq_session');
    setCurrentScreen('landing');
  };

  return (
    <div className="relative w-screen min-h-screen bg-[#020306] overflow-x-hidden text-slate-100 select-none">
      
      {/* Toast component banner */}
      {toast && (
        <Toast
          text={toast.text}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* 1. MAIN LANDING PAGE */}
      {currentScreen === 'landing' && (
        <LandingPage
          onGetStarted={() => setCurrentScreen('get-started')}
          onQuickRoleSelect={(role) => {
            setAuthorizedUser(null);
            setCurrentScreen(role);
          }}
        />
      )}

      {/* 2. GET STARTED OPTIONS SELECTION CARD */}
      {currentScreen === 'get-started' && (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#020306] relative">
          
          {/* Floating light nodes */}
          <div className="absolute w-[400px] h-[400px] rounded-full bg-blue-500/10 blur-[150px] top-1/4 left-1/4 pointer-events-none" />
          <div className="absolute w-[450px] h-[450px] rounded-full bg-yellow-500/5 blur-[160px] bottom-1/4 right-1/4 pointer-events-none" />

          <div className="w-full max-w-4xl space-y-12 text-center z-10">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 p-1.5 px-3 bg-blue-900/20 border border-blue-500/20 rounded-full text-xs text-blue-400 font-mono tracking-widest font-black">
                <Cpu className="w-4 h-4 animate-pulse" />
                DIVERGIENT PORTAL SYSTEM ACTIVATING
              </div>
              <h1 className="text-3xl md:text-5xl font-black text-white tracking-tight leading-tight">
                Select Your Specialized Gateway
              </h1>
              <p className="text-slate-400 text-sm max-w-lg mx-auto">
                Authorized gateways automatically enforce isolation layers to prevent tenant mixups or cached context leakages.
              </p>
            </div>

            {/* Portal Option Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Candidate Option */}
              <div 
                onClick={() => {
                  setAuthorizedUser(null);
                  setCurrentScreen('candidate');
                }}
                className="bg-[#050814]/75 border border-white/5 hover:border-blue-500/30 p-8 rounded-3xl transition-all shadow-xl hover:shadow-[0_0_35px_rgba(59,130,246,0.15)] group cursor-pointer flex flex-col justify-between text-left min-h-[300px] hover:-translate-y-1 transform"
              >
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 w-fit group-hover:scale-105 transition-transform">
                    <User className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">Candidate Portal</h3>
                    <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                      Upload your parsed PDF/TXT document. Compare multi-factor compatibility weights, write custom cover letters with AI, and track automatic verdicts instantly.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono font-black text-blue-400 mt-6 group-hover:translate-x-1.5 transition-transform">
                  LAUNCH CANDIDATE WORKSPACE <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Recruiter Option */}
              <div 
                onClick={() => {
                  setAuthorizedUser(null);
                  setCurrentScreen('recruiter');
                }}
                className="bg-[#050814]/75 border border-white/5 hover:border-blue-500/30 p-8 rounded-3xl transition-all shadow-xl hover:shadow-[0_0_35px_rgba(59,130,246,0.15)] group cursor-pointer flex flex-col justify-between text-left min-h-[300px] hover:-translate-y-1 transform"
              >
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 w-fit group-hover:scale-105 transition-transform">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-blue-400 transition-colors">Recruiter Portal</h3>
                    <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                      Validate company domains, publish new roles globally in real-time, trace cognitive ATS analyses, and manage applicant ledger boards with zero delay.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono font-black text-blue-400 mt-6 group-hover:translate-x-1.5 transition-transform">
                  VERIFY RECRUITER NODE <ArrowRight className="w-4 h-4" />
                </div>
              </div>

              {/* Admin Option */}
              <div 
                onClick={() => {
                  setAuthorizedUser(null);
                  setCurrentScreen('admin');
                }}
                className="bg-[#050814]/75 border border-white/5 hover:border-yellow-500/30 p-8 rounded-3xl transition-all shadow-xl hover:shadow-[0_0_35px_rgba(234,179,8,0.08)] group cursor-pointer flex flex-col justify-between text-left min-h-[300px] hover:-translate-y-1 transform"
              >
                <div className="space-y-4">
                  <div className="p-4 rounded-2xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 w-fit group-hover:scale-105 transition-transform">
                    <ShieldEllipsis className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-white group-hover:text-yellow-400 transition-colors">Apex Admin Console</h3>
                    <p className="text-slate-400 text-xs mt-1.5 leading-relaxed">
                      Control full platform datasets. Sync global companies, review system log duration latencies, inspect security isolation shields, and monitor active databases.
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs font-mono font-black text-yellow-500 mt-6 group-hover:translate-x-1.5 transition-transform">
                  UNLOCK COMMAND CONSOLE <ArrowRight className="w-4 h-4" />
                </div>
              </div>

            </div>

            {/* Down Navigation Back link */}
            <div className="pt-6">
              <button
                onClick={() => setCurrentScreen('landing')}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-white/5 hover:border-white/20 bg-slate-900/40 text-xs text-slate-400 hover:text-white transition-all font-mono tracking-widest cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> RETIRE TO LIFT EXPERIENCE
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 3. CANDIDATE PORTAL VIEW */}
      {currentScreen === 'candidate' && (
        <CandidatePortal
          userId={authorizedUser?.role === 'candidate' ? authorizedUser.id : null}
          userName={authorizedUser?.role === 'candidate' ? authorizedUser.name : null}
          onLoginSuccess={handleLoginSuccess}
          triggerToast={triggerToast}
          onBackToLanding={handleBackToLanding}
        />
      )}

      {/* 4. RECRUITER PORTAL VIEW */}
      {currentScreen === 'recruiter' && (
        <RecruiterPortal
          userId={authorizedUser?.role === 'recruiter' ? authorizedUser.id : null}
          userName={authorizedUser?.role === 'recruiter' ? authorizedUser.name : null}
          userCompanyId={authorizedUser?.role === 'recruiter' ? authorizedUser.companyId || null : null}
          onLoginSuccess={handleLoginSuccess}
          triggerToast={triggerToast}
          onBackToLanding={handleBackToLanding}
        />
      )}

      {/* 5. ADMIN PORTAL VIEW */}
      {currentScreen === 'admin' && (
        <AdminPortal
          userId={authorizedUser?.role === 'admin' ? authorizedUser.id : null}
          onLoginSuccess={handleLoginSuccess}
          triggerToast={triggerToast}
          onBackToLanding={handleBackToLanding}
        />
      )}

    </div>
  );
}
