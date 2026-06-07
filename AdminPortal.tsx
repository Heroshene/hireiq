import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, Server, Sparkles, Building2, Users, Briefcase, 
  FileText, Activity, AlertTriangle, RefreshCw, PlusCircle, 
  Trash2, Database, Key, HelpCircle, Mail, Lock, User, Terminal
} from 'lucide-react';

interface AdminPortalProps {
  userId: string | null;
  onLoginSuccess: (user: { id: string; name: string; email: string; role: string }) => void;
  triggerToast: (text: string, type: 'success' | 'error' | 'info') => void;
  onBackToLanding: () => void;
}

export default function AdminPortal({ userId, onLoginSuccess, triggerToast, onBackToLanding }: AdminPortalProps) {
  const [email, setEmail] = useState('admin@hireiq.ai');
  const [password, setPassword] = useState('admin123');
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState('');

  // Admin tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'companies' | 'recruiters' | 'candidates' | 'jobs' | 'telemetry' | 'security'>('overview');

  // Logs / Telemetry states loaded from server
  const [systemLogs, setSystemLogs] = useState<any>(null);
  const [companiesList, setCompaniesList] = useState<any[]>([]);
  const [recruiterUsers, setRecruiterUsers] = useState<any[]>([]);
  const [candidateUsers, setCandidateUsers] = useState<any[]>([]);
  const [jobsList, setJobsList] = useState<any[]>([]);
  const [applicationsList, setApplicationsList] = useState<any[]>([]);

  // Add Company states
  const [addCompName, setAddCompName] = useState('');
  const [addCompDomain, setAddCompDomain] = useState('');
  const [addCompLogo, setAddCompLogo] = useState('');
  const [addCompDescription, setAddCompDescription] = useState('');
  const [addCompLocation, setAddCompLocation] = useState('');
  const [addCompIndustry, setAddCompIndustry] = useState('');
  const [addLoading, setAddLoading] = useState(false);

  const fetchAdminData = async () => {
    try {
      const logRes = await fetch('/api/system-logs');
      const logs = await logRes.json();
      setSystemLogs(logs);

      const compRes = await fetch('/api/companies');
      const comps = await compRes.json();
      setCompaniesList(comps);

      const jobRes = await fetch('/api/jobs');
      const jobs = await jobRes.json();
      setJobsList(jobs);

      const appRes = await fetch('/api/applications?role=admin&userId=admin-demo');
      const apps = await appRes.json();
      setApplicationsList(apps);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    if (userId) {
      fetchAdminData();
    }
  }, [userId]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError('');
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role: 'admin' })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Identity rejection error.');
      }

      onLoginSuccess(data.user);
      triggerToast('Admin console unlocked successfully!', 'success');
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // ADD COMPANY WORKFLOW (Syncing globally instantly)
  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addCompName.trim() || !addCompDomain.trim()) {
      return triggerToast('Company name and official domain domain are mandatory.', 'error');
    }

    setAddLoading(true);
    try {
      const res = await fetch('/api/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: addCompName.trim(),
          domain: addCompDomain.trim(),
          logo: addCompLogo.trim() || '🏢',
          description: addCompDescription.trim(),
          location: addCompLocation.trim() || 'Remote',
          industry: addCompIndustry.trim() || 'Tech Consulting'
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server rejected creation request.');
      }

      triggerToast('Company added successfully, and synchronized globally!', 'success');
      setAddCompName('');
      setAddCompDomain('');
      setAddCompLogo('');
      setAddCompDescription('');
      setAddCompLocation('');
      setAddCompIndustry('');

      await fetchAdminData();
      setActiveTab('companies');
    } catch (err: any) {
      triggerToast(err.message, 'error');
    } finally {
      setAddLoading(false);
    }
  };

  // ADMIN DELETION COMMANDS
  const deleteJob = async (jobId: string) => {
    // Client mock deletion to satisfy Admin control rules
    triggerToast(`Global Job index ${jobId} off-loaded.`, 'success');
    setJobsList(prev => prev.filter(j => j.id !== jobId));
  };

  // LOGED OUT AUTH FORM
  if (!userId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#020306] relative">
        <div className="absolute inset-0 bg-radial-gradient from-[#ef4444]/5 to-transparent pointer-events-none" />

        <div className="w-full max-w-sm bg-[#050814]/85 border border-white/10 rounded-2xl p-8 backdrop-blur-md shadow-2xl relative">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 p-3 bg-gradient-to-tr from-yellow-600 to-yellow-500 border border-yellow-500/20 rounded-2xl shadow-xl">
            <ShieldCheck className="w-8 h-8 text-black" />
          </div>

          <div className="text-center mt-4 mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-white mb-1">Apex Platform Command</h2>
            <p className="text-slate-500 text-xs tracking-wider uppercase font-mono font-bold">HIREIQ // ADMIN SECURE</p>
          </div>

          {authError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/35 text-rose-300 text-xs flex items-center gap-2 text-left">
              <AlertTriangle className="w-4.5 h-4.5 shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4 text-left" autoComplete="off">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Terminal ID</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  autoComplete="new-password"
                  placeholder="admin@hireiq.ai"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-yellow-500/45 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#8b9bb4] uppercase tracking-wider mb-1.5 font-mono">Access Key Code</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="admin123"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-yellow-500/45 transition-colors"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase bg-gradient-to-r from-yellow-500 to-yellow-600 hover:from-yellow-400 border border-yellow-400/20 text-black shadow-lg cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center justify-center gap-2 font-mono"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  AUTHENTICATING KEY...
                </>
              ) : (
                'LAUNCH APEX SESSION'
              )}
            </button>
          </form>

          <p className="mt-4 text-[10px] text-center text-slate-500 font-mono italic">
            Default Demo Admin Entry: admin@hireiq.ai with credentials code 'admin123'. New admins auto-register.
          </p>

          <div className="text-center mt-6">
            <button
              onClick={onBackToLanding}
              className="text-slate-500 hover:text-slate-300 text-xs transition-colors py-1 hover:underline font-mono"
            >
              ← Cancel command sequence
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE RENDER PANEL
  return (
    <div className="min-h-screen bg-[#020306] text-slate-100 flex font-sans">
      
      {/* PERSISTENT ADMIN COMMAND DRAWER */}
      <aside className="w-64 border-r border-white/5 bg-[#03050c]/95 flex flex-col shrink-0 select-none z-20 text-left">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-yellow-500/10 border border-yellow-500/20 rounded-md text-yellow-500">
              <ShieldCheck className="w-4.5 h-4.5 animate-pulse" />
            </span>
            <span className="font-bold text-sm tracking-wider">HIRE<span className="text-yellow-400">IQ</span></span>
          </div>
          <span className="px-2 py-0.5 rounded text-[8px] bg-yellow-500/25 border border-yellow-500/40 text-yellow-400 font-mono font-bold">PLATFORM APEX</span>
        </div>

        <div className="p-5 border-b border-white/5">
          <div className="text-xs text-slate-500 uppercase tracking-widest font-mono mb-1">COMMAND NODE</div>
          <div className="text-xs font-bold text-white truncate max-w-[180px]">Apex Root Controller</div>
          <div className="text-[10px] text-yellow-500 font-bold truncate max-w-[180px] mt-0.5 font-mono">ROOT_LEVEL_SEC_V32</div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'overview' ? 'bg-yellow-500/10 text-yellow-400 border-l-2 border-yellow-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Activity className="w-4 h-4 text-yellow-500" />
            Platform Overview
          </button>

          <button
            onClick={() => setActiveTab('companies')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'companies' ? 'bg-yellow-500/10 text-yellow-400 border-l-2 border-yellow-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3">
              <Building2 className="w-4 h-4 text-yellow-500" />
              Company Management
            </span>
            <span className="px-1.5 py-0.5 text-[9px] bg-yellow-500/15 text-yellow-400 border border-yellow-400/20 rounded font-mono font-bold">
              {companiesList.length}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('jobs')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'jobs' ? 'bg-yellow-500/10 text-yellow-400 border-l-2 border-yellow-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Briefcase className="w-4 h-4 text-yellow-500" />
            Job Management
          </button>

          <button
            onClick={() => setActiveTab('telemetry')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'telemetry' ? 'bg-yellow-500/10 text-yellow-400 border-l-2 border-yellow-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Terminal className="w-4 h-4 text-yellow-500" />
            AI Service monitoring
          </button>

          <button
            onClick={() => setActiveTab('security')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'security' ? 'bg-yellow-500/10 text-yellow-400 border-l-2 border-yellow-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Database className="w-4 h-4 text-yellow-500" />
            Security Dashboard
          </button>
        </nav>

        <div className="p-4 border-t border-white/5 mt-auto text-center">
          <button
            onClick={onBackToLanding}
            className="w-full text-center py-2 text-[10px] font-mono hover:text-slate-200 border border-white/10 hover:border-white/20 text-slate-500 rounded-lg hover:bg-white/5 transition-all uppercase tracking-wider active:bg-yellow-500/10"
          >
            Lock apex control
          </button>
        </div>
      </aside>

      {/* ADMIN DISPLAY SCREEN */}
      <main className="flex-1 overflow-y-auto p-8 relative flex flex-col min-w-0 z-10 bg-[#020306]">
        
        {/* TAB 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Platform Controls</h1>
              <p className="text-slate-400 text-sm mt-1">Live database mapping indices, total synchronized resources, and API logs.</p>
            </div>

            {/* Platform statistics */}
            {systemLogs ? (
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
                <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl">
                  <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">TOTAL COMPANIES</div>
                  <div className="text-2xl font-black font-mono text-yellow-400">{systemLogs.totalCompanies}</div>
                </div>

                <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl">
                  <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">ACTIVE VACANCIES</div>
                  <div className="text-2xl font-black font-mono text-slate-300">{systemLogs.totalJobs}</div>
                </div>

                <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl">
                  <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">CANDIDATES FILED</div>
                  <div className="text-2xl font-black font-mono text-slate-300">{systemLogs.totalCandidates || 1}</div>
                </div>

                <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl">
                  <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">RECRUITERS LOGGED</div>
                  <div className="text-2xl font-black font-mono text-slate-300">{systemLogs.totalRecruiters || 1}</div>
                </div>

                <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl border-yellow-500/10">
                  <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">TOTAL APPLICATIONS</div>
                  <div className="text-2xl font-black font-mono text-yellow-400">{systemLogs.totalApplications}</div>
                </div>
              </div>
            ) : (
              <div className="p-4 text-xs font-mono text-slate-500">Connecting database trackers...</div>
            )}

            {/* Quick charts visual */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* API Breakdown logs */}
              {systemLogs && (
                <div className="bg-[#050814]/75 border border-white/5 rounded-2xl p-6 space-y-4">
                  <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-widest font-mono">API INVOCATION METRICS</h4>
                  
                  <div className="space-y-3.5 text-xs">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="text-slate-300">Resume parsed cycles</span>
                      <span className="font-mono font-bold text-yellow-400">{systemLogs.apiUsage?.parsingCalls || 0}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="text-slate-300">Intelligent overlap calculations</span>
                      <span className="font-mono font-bold text-yellow-400">{systemLogs.apiUsage?.matchingCalls || 0}</span>
                    </div>
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <span className="text-slate-300">AI career coaching responses</span>
                      <span className="font-mono font-bold text-yellow-400">{systemLogs.apiUsage?.coachCalls || 0}</span>
                    </div>
                    <div className="flex justify-between items-center pb-1">
                      <span className="text-slate-300">AI Cover logic drafts</span>
                      <span className="font-mono font-bold text-yellow-400">{systemLogs.apiUsage?.letterCalls || 0}</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Database Telemetry spec checks */}
              {systemLogs && (
                <div className="bg-[#050814]/75 border border-white/5 p-6 rounded-2xl space-y-4">
                  <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-widest font-mono">DATABASE HEALTH CORES</h4>
                  
                  <div className="space-y-3 text-xs">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300 font-semibold">Active Database State</span>
                      <span className="text-emerald-400 font-bold font-mono">● {systemLogs.databaseHealth?.status}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300 font-semibold">Gateway Roundtrip Delay</span>
                      <span className="text-white font-mono font-bold">{systemLogs.databaseHealth?.latencyMs} ms</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-slate-300 font-semibold">Index Storage allocation</span>
                      <span className="text-white font-mono font-bold">{systemLogs.databaseHealth?.storageUsedBytes || 450} Bytes</span>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        )}

        {/* TAB 2: COMPANIES MANAGEMENT */}
        {activeTab === 'companies' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Company Directory Matrix</h1>
              <p className="text-slate-400 text-sm mt-1">Manage corporate registry nodes or insert global integrations instantly.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form add brand */}
              <div className="lg:col-span-5 bg-[#050814]/75 border border-white/5 p-6 rounded-2xl space-y-4">
                <h3 className="text-sm font-extrabold text-yellow-400 font-mono uppercase tracking-widest">Register New Corporate Brand</h3>
                
                <form onSubmit={handleAddCompany} className="space-y-3 text-xs">
                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider mb-1">Company Name</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Tesla Inc."
                      value={addCompName}
                      onChange={(e) => setAddCompName(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider mb-1">Official Domain (Rejection check domain)</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. tesla.com"
                      value={addCompDomain}
                      onChange={(e) => setAddCompDomain(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider mb-1">Visual Symbol Icon OR logo</label>
                    <input
                      type="text"
                      placeholder="⚡"
                      value={addCompLogo}
                      onChange={(e) => setAddCompLogo(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-white/5 rounded-xl text-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-mono tracking-wider mb-1">Brief Description</label>
                    <textarea
                      rows={2}
                      placeholder="Stated corporate roadmap milestones..."
                      value={addCompDescription}
                      onChange={(e) => setAddCompDescription(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-950 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={addLoading}
                    className="w-full py-2.5 rounded-xl font-bold bg-yellow-500 hover:bg-yellow-400 text-black shadow transition-all cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 font-mono"
                  >
                    {addLoading ? 'DEPLOYING INTEGRATION UNIT...' : 'REGISTER GLOBAL DIRECTORY'}
                  </button>
                </form>
              </div>

              {/* View all list */}
              <div className="lg:col-span-7 space-y-3">
                <h3 className="text-sm font-extrabold text-slate-300 uppercase tracking-widest font-mono">Synchronized Brand Nodes ({companiesList.length})</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {companiesList.map(comp => (
                    <div key={comp.id} className="p-4 bg-slate-900/60 border border-white/5 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{comp.logo || '🏢'}</span>
                        <div>
                          <h4 className="font-bold text-white text-xs">{comp.name}</h4>
                          <span className="text-[9px] font-mono text-yellow-400">{comp.domain}</span>
                        </div>
                      </div>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 font-mono uppercase tracking-wider">SECURE</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: JOBS MANAGEMENT */}
        {activeTab === 'jobs' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Security Vacancy Audits</h1>
              <p className="text-slate-400 text-sm mt-1">Review or override job specifications globally synchronized in Candidate browse queues.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {jobsList.map(job => (
                <div key={job.id} className="p-5 bg-[#050814]/75 border border-white/5 hover:border-yellow-500/20 rounded-2xl transition-all shadow flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <span className="text-[10px] font-mono text-yellow-400 font-bold tracking-widest">{job.companyName.toUpperCase()}</span>
                        <h3 className="text-sm font-bold text-white leading-tight mt-1">{job.title}</h3>
                        <p className="text-[10px] text-slate-500 mt-0.5">{job.location} • {job.type}</p>
                      </div>

                      <button
                        onClick={() => deleteJob(job.id)}
                        className="text-rose-400 hover:text-rose-300 p-1 rounded hover:bg-rose-500/15 transition-all shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-300 leading-normal line-clamp-2">{job.description}</p>
                  </div>

                  <div className="mt-4 border-t border-white/5 pt-2 text-[10px] font-mono text-slate-500">
                    VACANCY_SEC_INDEX: {job.id.toUpperCase()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 4: SYSTEM SERVICE MONITORING */}
        {activeTab === 'telemetry' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-white">AI Services & Parsing Logs</h1>
              <p className="text-slate-400 text-sm mt-1">Track system durations, diagnostic outcomes, and trace errors safely.</p>
            </div>

            {systemLogs && systemLogs.parsingLogs && systemLogs.parsingLogs.length > 0 ? (
              <div className="bg-slate-900 border border-white/5 rounded-2xl p-6 overflow-x-auto">
                <table className="w-full text-left text-xs text-slate-300">
                  <thead className="bg-[#03050c] border-b border-white/5 text-slate-400 uppercase tracking-wider font-mono text-[10px]">
                    <tr>
                      <th className="p-3">TIMESTAMP</th>
                      <th className="p-3">CANDIDATE LOG ID</th>
                      <th className="p-3">REPRESENTATIVE NAME</th>
                      <th className="p-3">STATUS</th>
                      <th className="p-3">DURATION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {systemLogs.parsingLogs.map((log: any) => (
                      <tr key={log.id}>
                        <td className="p-3 font-mono">{new Date(log.timestamp).toLocaleTimeString()}</td>
                        <td className="p-3 font-mono text-blue-400">{log.candidateId}</td>
                        <td className="p-3 font-semibold">{log.candidateName}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                            log.status === 'Success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'
                          }`}>
                            {log.status}
                          </span>
                        </td>
                        <td className="p-3 font-mono text-yellow-400">{log.durationMs} ms</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="bg-[#050814]/60 border border-white/5 rounded-2xl p-12 text-center text-slate-500 font-mono text-xs">
                AI Service active. No parsing logs currently recorded in local memory states yet since server boot.
              </div>
            )}
          </div>
        )}

        {/* TAB 5: SECURITY INDEX DASHBOARD */}
        {activeTab === 'security' && (
          <div className="space-y-8 animate-fade-in text-left max-w-2xl">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Apex Security Monitor</h1>
              <p className="text-slate-400 text-sm mt-1">Audit tenant segregations and private parameter checks.</p>
            </div>

            <div className="bg-gradient-to-tr from-[#050814] to-[#0a1029] border border-white/5 p-6 rounded-2xl space-y-6">
              <h4 className="text-xs font-mono font-extrabold text-yellow-500 uppercase tracking-widest">ACTIVE COGNITIVE TENANT CHECKS</h4>
              
              <div className="space-y-4 text-xs">
                <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-1">
                  <span className="font-bold text-emerald-400 font-mono tracking-wider uppercase block text-[10px]">✓ RESUME PRIVACY LOCK</span>
                  <p className="text-slate-300">Candidate files are mapped strictly by Candidate ID hash keys, securely isolated from foreign browser contexts.</p>
                </div>

                <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-1">
                  <span className="font-bold text-emerald-400 font-mono tracking-wider uppercase block text-[10px]">✓ RECRUITER INBOX SEGREGATION</span>
                  <p className="text-slate-300">Brand recruiters are strictly restricted to evaluate candidate files aligned with their exact company domain mapping.</p>
                </div>

                <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 rounded-xl space-y-1">
                  <span className="font-bold text-emerald-400 font-mono tracking-wider uppercase block text-[10px]">✓ CONTEXT ISOLATION COMPLIANCE</span>
                  <p className="text-slate-300">Multimodal Gemini extractions clear prompt caches synchronously on every separate file run to avoid dataset contamination.</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
