import React, { useState, useEffect } from 'react';
import { Cpu, Server, Sparkles, TrendingUp, Users, Target, ShieldCheck, ArrowRight, Layers } from 'lucide-react';
import ParticleBackground from './ParticleBackground';

interface LandingPageProps {
  onGetStarted: () => void;
  onQuickRoleSelect: (role: 'candidate' | 'recruiter' | 'admin') => void;
}

export default function LandingPage({ onGetStarted, onQuickRoleSelect }: LandingPageProps) {
  const [openingIntro, setOpeningIntro] = useState(true);
  const [shrinkLogo, setShrinkLogo] = useState(false);

  useEffect(() => {
    // 1.5s big logo presentation
    const t1 = setTimeout(() => {
      setShrinkLogo(true);
    }, 1800);

    // 2.3s transition to normal landing body
    const t2 = setTimeout(() => {
      setOpeningIntro(false);
    }, 2500);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  if (openingIntro) {
    return (
      <div className="relative w-screen h-screen overflow-hidden bg-[#020306] flex items-center justify-center font-sans tracking-tight">
        <ParticleBackground />
        
        {/* Soft floating lights */}
        <div className="absolute w-[300px] h-[300px] rounded-full bg-blue-500/10 blur-[120px] top-1/4 left-1/4 animate-pulse" />
        <div className="absolute w-[400px] h-[400px] rounded-full bg-yellow-500/5 blur-[160px] bottom-1/4 right-1/4 animate-pulse duration-4000" />

        <div className={`transition-all duration-[1000ms] cubic-bezier(0.25, 1, 0.5, 1) text-center px-6 ${
          shrinkLogo ? 'scale-50 opacity-0 -translate-y-24' : 'scale-100 opacity-100 translate-y-0'
        }`}>
          {/* Logo Orb */}
          <div className="relative inline-flex items-center justify-center p-6 bg-gradient-to-tr from-blue-600/30 via-indigo-600/20 to-yellow-500/10 rounded-3xl border border-blue-500/30 shadow-[0_0_80px_rgba(37,99,235,0.25)] backdrop-blur-md mb-6 animate-pulse">
            <Cpu className="w-16 h-16 text-blue-400" />
            <Sparkles className="w-6 h-6 text-yellow-400 absolute -top-1 -right-1 animate-spin duration-8000" />
          </div>
          
          <h1 className="text-5xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-blue-100 to-blue-400 tracking-wide select-none">
            HIRE<span className="text-yellow-400">IQ</span>
          </h1>
          <p className="text-blue-200/60 mt-3 font-mono tracking-widest text-xs uppercase">
            Where Intelligence Meets Opportunity
          </p>

          <div className="mt-8 flex justify-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-ping" />
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
            <span className="w-2.5 h-2.5 rounded-full bg-blue-500/40" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#020306] text-slate-100 flex flex-col font-sans relative overflow-x-hidden">
      <ParticleBackground />

      {/* Persistent floating glowing orbs */}
      <div className="absolute w-[450px] h-[450px] rounded-full bg-blue-600/15 blur-[150px] top-[-100px] left-[-50px] pointer-events-none" />
      <div className="absolute w-[450px] h-[450px] rounded-full bg-yellow-500/5 blur-[160px] bottom-[100px] right-[-100px] pointer-events-none" />

      {/* Navigation Bar */}
      <header className="z-10 border-b border-white/5 bg-[#03050c]/85 backdrop-blur-md sticky top-0 px-6 py-4 flex items-center justify-between transition-all duration-500">
        <div className="flex items-center gap-3 cursor-pointer">
          <div className="p-1.5 bg-gradient-to-tr from-blue-600/30 to-indigo-600/20 border border-blue-500/30 rounded-xl shadow-md">
            <Cpu className="w-5 h-5 text-blue-400 animate-pulse" />
          </div>
          <span className="text-xl font-bold tracking-wider text-slate-50">
            HIRE<span className="text-yellow-400">IQ</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => onQuickRoleSelect('admin')}
            className="hidden md:inline-flex text-xs font-mono border border-yellow-500/20 hover:border-yellow-400/50 bg-[#080d21]/40 text-yellow-400/90 px-3 py-1.5 rounded-full shadow-[0_0_15px_rgba(234,179,8,0.05)] transition-all"
          >
            Switch to Admin View
          </button>
          <button
            onClick={onGetStarted}
            className="px-5 py-2 rounded-xl text-sm font-semibold tracking-wide bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border border-blue-400/30 hover:border-blue-400/50 text-white shadow-lg cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 transition-all shadow-blue-500/20"
          >
            Get Started
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-1 max-w-7xl mx-auto w-full px-6 py-16 md:py-24 z-10 flex flex-col items-center justify-center relative">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center w-full">
          {/* Hero text */}
          <div className="lg:col-span-7 flex flex-col items-start gap-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-blue-500/20 bg-blue-950/20 text-blue-400 text-xs font-mono tracking-wider font-semibold">
              <Sparkles className="w-3.5 h-3.5" />
              INTELLIGENT AI RECRUITMENT SAAS
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight leading-[1.1] text-white">
              Accelerate Your <br />
              Hiring Pipeline with <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 via-indigo-200 to-yellow-300">
                Cognitive Intelligence
              </span>
            </h1>

            <p className="text-lg text-slate-300/80 max-w-xl leading-relaxed">
              Experience the future of talent acquisition. HireIQ automatically transforms PDFs into parsed skill models, runs matching calculations, generates personalized pitches, and gives Instant AI verdicts.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 mt-4 w-full sm:w-auto">
              <button
                onClick={onGetStarted}
                className="px-8 py-4 rounded-xl font-bold text-base tracking-wider bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 border border-blue-400/30 text-white shadow-xl transition-all hover:shadow-blue-500/30 transform hover:-translate-y-1 active:translate-y-0 flex items-center justify-center gap-2"
              >
                Launch Platform Access <ArrowRight className="w-5 h-5" />
              </button>
              <button
                onClick={() => onQuickRoleSelect('candidate')}
                className="px-6 py-4 rounded-xl font-semibold text-base border border-slate-500/20 hover:border-slate-500/50 bg-[#080d21]/30 hover:bg-[#0c132f]/40 text-slate-200 hover:text-white transition-all transform hover:-translate-y-1 active:translate-y-0 text-center"
              >
                Explore Matching Jobs
              </button>
            </div>
          </div>

          {/* Interactive AI Illustration Mock */}
          <div className="lg:col-span-5 relative w-full flex items-center justify-center">
            <div className="absolute w-[240px] h-[240px] rounded-full bg-blue-500/20 blur-[80px] -z-10 pointer-events-none" />
            <div className="w-full bg-[#050814]/70 border border-white/10 rounded-2xl p-6 shadow-2xl backdrop-blur-md relative overflow-hidden group">
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-blue-500 via-indigo-400 to-yellow-400" />
              
              <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500/60" />
                  <span className="w-3 h-3 rounded-full bg-yellow-500/60" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500/60" />
                </div>
                <div className="text-[10px] font-mono text-blue-400/60">HIREIQ // ENGINE_v2.5</div>
              </div>

              {/* Simulation Card */}
              <div className="space-y-4">
                <div className="p-3.5 rounded-xl bg-blue-950/20 border border-blue-500/15">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-sm font-semibold text-white">Alex Harrison</h4>
                      <p className="text-xs text-blue-300">Google Software Engineer — <span className="text-emerald-400 font-bold font-mono">92%</span></p>
                    </div>
                    <span className="px-2 py-0.5 rounded text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold font-mono">SELECTED</span>
                  </div>
                  <div className="mt-2.5 flex flex-wrap gap-1">
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">Go / C++</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">Kubernetes</span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300 border border-blue-500/20">Docker</span>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900/40 border border-white/5 text-left space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-mono text-slate-400">ATS COGNITIVE SCORE</div>
                    <span className="text-[13px] font-mono font-bold text-yellow-400">91 / 100</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-blue-500 to-yellow-500 rounded-full" style={{ width: '91%' }} />
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#080d21]/50 border border-white/5 space-y-1 text-left">
                  <div className="text-[10px] text-yellow-400 font-mono tracking-wider font-semibold">COGNITIVE SUMMARY PREVIEW</div>
                  <p className="text-[11px] text-slate-300 leading-normal">
                    "Candidate holds strong Docker and Kubernetes knowledge. Matches key specifications. Resume parsed with fully cleared historical bias."
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Statistics Grid */}
        <section className="w-full mt-24 border-t border-white/5 pt-16">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="p-6 rounded-2xl bg-[#050814]/30 border border-white/5 backdrop-blur-sm hover:border-blue-500/20 transition-all text-center">
              <div className="text-3xl md:text-4xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-white">100+</div>
              <div className="text-xs text-slate-400 uppercase tracking-widest mt-2">Active Jobs</div>
            </div>
            <div className="p-6 rounded-2xl bg-[#050814]/30 border border-white/5 backdrop-blur-sm hover:border-blue-500/20 transition-all text-center">
              <div className="text-3xl md:text-4xl font-black font-mono text-yellow-400">98%</div>
              <div className="text-xs text-slate-400 uppercase tracking-widest mt-2">ATS Accuracy</div>
            </div>
            <div className="p-6 rounded-2xl bg-[#050814]/30 border border-white/5 backdrop-blur-sm hover:border-blue-500/20 transition-all text-center">
              <div className="text-3xl md:text-4xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-white">&lt; 3s</div>
              <div className="text-xs text-slate-400 uppercase tracking-widest mt-2">Parse Speed</div>
            </div>
            <div className="p-6 rounded-2xl bg-[#050814]/30 border border-white/5 backdrop-blur-sm hover:border-blue-500/20 transition-all text-center">
              <div className="text-3xl md:text-4xl font-black font-mono text-yellow-400">10k+</div>
              <div className="text-xs text-slate-400 uppercase tracking-widest mt-2">Parsed CVs</div>
            </div>
          </div>
        </section>

        {/* Core Features Sections */}
        <section className="w-full mt-24 text-center">
          <h2 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight mb-4">
            Engineered for Modern Enterprise Workflows
          </h2>
          <p className="text-slate-400 max-w-xl mx-auto text-sm mb-12">
            Automating CV intelligence without cache contamination. Premium components configured specifically to reduce hiring bottlenecks.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-[#050814]/60 border border-white/5 hover:border-white/10 text-left transition-all relative group">
              <div className="p-3 rounded-lg bg-blue-500/10 text-blue-400 w-fit mb-4">
                <Layers className="w-5 h-5 animate-pulse" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Zero Cache Parsing</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Every file upload triggers a freshly cleared AI runtime stream. No candidate parameters contaminated from previous sessions.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#050814]/60 border border-white/5 hover:border-white/10 text-left transition-all relative group">
              <div className="p-3 rounded-lg bg-yellow-500/10 text-yellow-400 w-fit mb-4">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Cognitive Verdicts</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                Algorithmic indexing maps skills overlaps instantly to categorize applications (Selected, Review, Rejected). No delays, instant output.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-[#050814]/60 border border-white/5 hover:border-white/10 text-left transition-all relative group">
              <div className="p-3 rounded-lg bg-indigo-500/10 text-indigo-400 w-fit mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-white mb-2">Private Sandbox Scopes</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                We strictly enforce tenant segregation protocols. Candidates see only their private logs and recruiters see only their company inbox.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t border-white/5 bg-[#03050c]/90 px-6 py-8 text-center text-xs text-slate-500 z-10 font-mono tracking-wider">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          <div>HIREIQ PLATFORM // ALL SYSTEM ACCESS COGNITIVELY VERIFIED</div>
          <div className="flex gap-4">
            <span className="hover:text-slate-300 cursor-pointer">SLA Core</span>
            <span className="hover:text-slate-300 cursor-pointer">Security Specs</span>
            <span className="hover:text-slate-300 cursor-pointer">Workspace Sync</span>
          </div>
          <div>© {new Date().getFullYear()} HIREIQ INC. ALL RIGHTS RESERVED.</div>
        </div>
      </footer>
    </div>
  );
}
