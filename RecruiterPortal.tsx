import React, { useState, useEffect } from 'react';
import { 
  Building2, Users, FileCheck, RefreshCw, PlusCircle, BarChart3, 
  MapPin, ClipboardList, Briefcase, Mail, Lock, User, Sparkles, 
  ChevronRight, ArrowRight, AlertTriangle, CheckCircle, XCircle, Search, Settings, ShieldAlert
} from 'lucide-react';

interface RecruiterPortalProps {
  userId: string | null;
  userName: string | null;
  userCompanyId: string | null;
  onLoginSuccess: (user: { id: string; name: string; email: string; role: string; companyId?: string }) => void;
  triggerToast: (text: string, type: 'success' | 'error' | 'info') => void;
  onBackToLanding: () => void;
}

export default function RecruiterPortal({ 
  userId, 
  userName, 
  userCompanyId, 
  onLoginSuccess, 
  triggerToast, 
  onBackToLanding 
}: RecruiterPortalProps) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [authCompanyId, setAuthCompanyId] = useState('');
  const [authError, setAuthError] = useState('');
  const [loading, setLoading] = useState(false);

  // Recruiter Portal navigation tabs
  const [activeTab, setActiveTab] = useState<'overview' | 'inbox' | 'post-job' | 'manage-jobs' | 'analytics' | 'notifications' | 'profile' | 'settings'>('overview');

  // Candidate Details sub visual stage
  const [selectedApplication, setSelectedApplication] = useState<any>(null);
  const [analysisReport, setAnalysisReport] = useState<any>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);

  // Data storage
  const [companies, setCompanies] = useState<any[]>([]);
  const [jobs, setJobs] = useState<any[]>([]);
  const [applications, setApplications] = useState<any[]>([]);
  const [syncLoading, setSyncLoading] = useState(false);

  // Job post fields
  const [newJobTitle, setNewJobTitle] = useState('');
  const [newJobType, setNewJobType] = useState('Full-time');
  const [newJobLocation, setNewJobLocation] = useState('');
  const [newJobSalary, setNewJobSalary] = useState('');
  const [newJobSkills, setNewJobSkills] = useState('');
  const [newJobDesc, setNewJobDesc] = useState('');

  const fetchGlobalData = async () => {
    try {
      const cRes = await fetch('/api/companies');
      const comps = await cRes.json();
      setCompanies(comps);

      const jRes = await fetch('/api/jobs');
      const allJobs = await jRes.json();
      setJobs(allJobs);

      if (userId && userCompanyId) {
        const aRes = await fetch(`/api/applications?role=recruiter&userId=${userId}&companyId=${userCompanyId}`);
        const apps = await aRes.json();
        setApplications(apps);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchGlobalData();
  }, [userId, userCompanyId]);

  // Auth Submit validation triggers
  const isAuthEnabled = () => {
    return fullName.trim().length > 0 && email.includes('@') && email.includes('.') && password.length >= 6 && authCompanyId.length > 0;
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthEnabled()) return;

    setLoading(true);
    setAuthError('');
    const endpoint = '/api/auth/login';
    const payload = { name: fullName, email, password, role: 'recruiter', companyId: authCompanyId };

    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Official company domains required.');
      }

      onLoginSuccess(data.user);
      triggerToast('Recruiter Authorized Secure!', 'success');
    } catch (err: any) {
      setAuthError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // JOB POST SUBMITTER
  const handleJobSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobTitle.trim() || !newJobSkills.trim() || !userCompanyId) {
      return triggerToast('Required fields missing.', 'error');
    }

    try {
      const skillsArray = newJobSkills.split(',').map(s => s.trim()).filter(s => s.length > 0);
      const res = await fetch('/api/jobs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newJobTitle.trim(),
          skillsRequired: skillsArray,
          description: newJobDesc.trim(),
          location: newJobLocation.trim() || 'Remote',
          type: newJobType,
          salary: newJobSalary.trim() || 'Negotiable',
          companyId: userCompanyId
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Server rejected job posting.');
      }

      triggerToast('Job posted successfully and synchronized globally!', 'success');
      setNewJobTitle('');
      setNewJobLocation('');
      setNewJobSalary('');
      setNewJobSkills('');
      setNewJobDesc('');
      
      // refresh
      await fetchGlobalData();
      setActiveTab('manage-jobs');
    } catch (err: any) {
      triggerToast(err.message, 'error');
    }
  };

  // RECRUITER AI ADVISOR EXAMINE
  const analyzeCandidateAI = async (app: any) => {
    setAnalysisReport(null);
    setAnalysisLoading(true);
    try {
      const job = jobs.find(j => j.id === app.jobId);
      const res = await fetch('/api/analyze-candidate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeData: app.resumeData,
          jobRequirements: job || { title: app.jobTitle, skillsRequired: [] }
        })
      });
      const data = await res.json();
      setAnalysisReport(data);
      triggerToast('AI analysis completed successfully!', 'success');
    } catch (e) {
      triggerToast('AI analysis failed. Please verify your Gemini API key.', 'error');
    } finally {
      setAnalysisLoading(false);
    }
  };

  const updateApplicationStatus = async (appId: string, status: 'Selected' | 'Rejected' | 'Under Review') => {
    try {
      const defaultReasons = {
        Selected: "Excellent credentials, verified matched skills directly align.",
        Rejected: "Skills overlap does not match minimum critical thresholds.",
        'Under Review': "Evaluation scheduled to verify secondary experience markers."
      };
      const res = await fetch(`/api/applications/${appId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          aiReason: `Status updated by Recruiter. Reason: ${defaultReasons[status]}`
        })
      });
      if (res.ok) {
        triggerToast('Candidate status updated successfully!', 'success');
        fetchGlobalData();
        setSelectedApplication(null);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const getCompanyDetails = () => {
    return companies.find(c => c.id === userCompanyId);
  };

  // LOGGED OUT AUTHENTICATION CONTAINER
  if (!userId) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#020306] relative">
        <div className="absolute inset-0 bg-radial-gradient from-blue-900/10 to-transparent pointer-events-none" />

        <div className="w-full max-w-md bg-[#050814]/80 border border-white/10 rounded-2xl p-8 backdrop-blur-md shadow-2xl relative">
          <div className="absolute -top-12 left-1/2 -translate-x-1/2 p-3 bg-gradient-to-tr from-blue-600 to-indigo-600 border border-blue-500/20 rounded-2xl shadow-xl">
            <Building2 className="w-8 h-8 text-white animate-pulse" />
          </div>

          <div className="text-center mt-4 mb-8">
            <h2 className="text-2xl font-bold tracking-tight text-white mb-1.5 font-sans">
              Recruiter Portal Access
            </h2>
            <p className="text-slate-400 text-xs tracking-wider uppercase font-mono font-bold">
              HIREIQ // RECRUITER GATEWAY
            </p>
          </div>

          {authError && (
            <div className="mb-6 p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2 text-left">
              <AlertTriangle className="w-4.5 h-4.5 minimize shrink-0" />
              <span>{authError}</span>
            </div>
          )}

          <form onSubmit={handleAuthSubmit} className="space-y-4 text-left" autoComplete="off">
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  autoComplete="new-password"
                  placeholder="Sarah Jenkins"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Affiliated Company</label>
              <select
                required
                value={authCompanyId}
                onChange={(e) => setAuthCompanyId(e.target.value)}
                className="w-full px-3 py-2.5 text-xs bg-slate-950/60 border border-white/10 rounded-xl text-slate-300 focus:outline-none focus:border-blue-500/50 transition-colors"
              >
                <option value="">Select affiliated brand</option>
                {companies.map(c => (
                  <option key={c.id} value={c.id}>{c.name} (Requires: @{c.domain})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Corporate Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="email"
                  required
                  autoComplete="new-password"
                  placeholder="user@brand.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
              {authCompanyId && (
                <p className="text-[10px] text-yellow-400 mt-1 font-mono italic">
                  Requires domain: @{companies.find(c => c.id === authCompanyId)?.domain}
                </p>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Secret Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Min 6 characters core password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-9 pr-4 py-2.5 text-xs bg-slate-950/60 border border-white/5 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500/50 transition-colors"
                />
              </div>
              {password && password.length < 6 && (
                <p className="text-[10px] text-rose-400 mt-1.5 font-mono">Password must consist of at least 6 characters.</p>
              )}
            </div>

            <button
              type="submit"
              disabled={!isAuthEnabled() || loading}
              className="w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase bg-gradient-to-r from-blue-600 to-indigo-600 border border-blue-500/30 text-white shadow-xl cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 font-mono"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  AUTHENTICATING COMPLIANCE...
                </>
              ) : (
                'ENTER PORTAL ACCESS'
              )}
            </button>
          </form>

          <p className="mt-6 text-[10px] text-slate-500 text-center font-mono italic">
            Hackathon Demo Mode: Email domain must match the selected company. Unregistered recruiters are automatically created.
          </p>

          <div className="text-center mt-6">
            <button
              onClick={onBackToLanding}
              className="text-slate-500 hover:text-slate-300 text-xs transition-colors py-1 hover:underline font-mono"
            >
              ← Escape to landing lounge
            </button>
          </div>
        </div>
      </div>
    );
  }

  const myCompany = getCompanyDetails();
  const companyJobs = jobs.filter(j => j.companyId === userCompanyId);

  // LOGGED IN PORTAL WORKSPACE
  return (
    <div className="min-h-screen bg-[#020306] text-slate-100 flex font-sans">
      
      {/* PERSISTENT WORKSPACE SIDEBAR */}
      <aside className="w-64 border-r border-white/5 bg-[#03050c]/95 flex flex-col shrink-0 select-none z-20 text-left">
        <div className="p-6 border-b border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <span className="p-1.5 bg-blue-600/20 border border-blue-500/25 rounded-md text-blue-400">
              <Building2 className="w-4.5 h-4.5 animate-pulse" />
            </span>
            <span className="font-bold text-sm tracking-wider">HIRE<span className="text-yellow-400">IQ</span></span>
          </div>
          <span className="px-2 py-0.5 rounded text-[8px] bg-yellow-500/10 border border-yellow-500/20 text-yellow-400 font-mono font-bold">RECRUITER</span>
        </div>

        <div className="p-5 border-b border-white/5">
          <div className="text-xs text-slate-500 uppercase tracking-widest font-mono mb-1">SIGNED IN AUDIT</div>
          <div className="text-xs font-bold text-white truncate max-w-[180px]">{userName}</div>
          <div className="text-[10px] text-yellow-400 font-bold truncate max-w-[180px] mt-0.5">
            {myCompany ? myCompany.name : 'Unknown Corp'}
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <button
            onClick={() => setActiveTab('overview')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'overview' ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <ClipboardList className="w-4 h-4 text-blue-500" />
            Dashboard Overview
          </button>

          <button
            onClick={() => setActiveTab('inbox')}
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'inbox' ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <span className="flex items-center gap-3">
              <Users className="w-4 h-4 text-blue-500" />
              Applications Inbox
            </span>
            {applications.length > 0 && (
              <span className="px-1.5 py-0.5 text-[9px] bg-blue-500/20 text-blue-400 border border-blue-500/20 rounded font-mono font-bold">
                {applications.length}
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('post-job')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'post-job' ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <PlusCircle className="w-4 h-4 text-blue-500" />
            Post New Job
          </button>

          <button
            onClick={() => setActiveTab('manage-jobs')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'manage-jobs' ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Briefcase className="w-4 h-4 text-blue-500" />
            Manage Existing Jobs
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'analytics' ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-blue-500" />
            Company Analytics
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'profile' ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4 text-blue-500" />
            Company Profile
          </button>

          <button
            onClick={() => setActiveTab('settings')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wider uppercase transition-all ${
              activeTab === 'settings' ? 'bg-blue-600/15 text-blue-400 border-l-2 border-blue-500 pl-3.5' : 'text-slate-400 hover:bg-white/5 hover:text-white'
            }`}
          >
            <Settings className="w-4 h-4 text-blue-500" />
            Settings
          </button>
        </nav>

        <div className="p-4 border-t border-white/5 mt-auto text-center">
          <button
            onClick={onBackToLanding}
            className="w-full text-center py-2 text-[10px] font-mono hover:text-slate-200 border border-white/10 hover:border-white/20 text-slate-500 rounded-lg hover:bg-white/5 transition-all uppercase tracking-wider"
          >
            Terminal logout
          </button>
        </div>
      </aside>

      {/* RECRUITER CONTENT STAGE */}
      <main className="flex-1 overflow-y-auto p-8 relative flex flex-col min-w-0 z-10 bg-[#020306]">
        
        {/* TABS 1: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Workspace Overview</h1>
              <p className="text-slate-400 text-sm mt-1">Live corporate monitoring dashboard metrics and pipeline outcomes.</p>
            </div>

            {/* Metric widgets */}
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
              <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl">
                <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">TOTAL VACANCIES</div>
                <div className="text-2xl font-black font-mono text-blue-400">{companyJobs.length}</div>
              </div>

              <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl">
                <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">TOTAL APPLICATIONS</div>
                <div className="text-2xl font-black font-mono text-slate-300">{applications.length}</div>
              </div>

              <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl border-emerald-500/10">
                <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">SELECTED CORES</div>
                <div className="text-2xl font-black font-mono text-emerald-400">
                  {applications.filter(a => a.status === 'Selected').length}
                </div>
              </div>

              <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl border-yellow-500/10">
                <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">UNDER REVIEW</div>
                <div className="text-2xl font-black font-mono text-yellow-400">
                  {applications.filter(a => a.status === 'Under Review').length}
                </div>
              </div>

              <div className="bg-[#050814]/75 border border-white/5 p-5 rounded-2xl border-rose-500/10">
                <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">REJECTED STATS</div>
                <div className="text-2xl font-black font-mono text-rose-400">
                  {applications.filter(a => a.status === 'Rejected').length}
                </div>
              </div>
            </div>

            {/* Quick Action Block */}
            <div className="bg-[#050814]/75 border border-white/5 rounded-2xl p-6 space-y-4">
              <h3 className="text-base font-bold text-white">Active Corporate Postings ({companyJobs.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {companyJobs.slice(0, 4).map(job => (
                  <div key={job.id} className="p-4 rounded-xl bg-slate-950/40 border border-white/5 flex items-center justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-slate-200">{job.title}</h4>
                      <p className="text-[10px] text-slate-400 mt-0.5">{job.location} • {job.type}</p>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded bg-blue-500/10 border border-blue-500/20 text-blue-400 font-mono">
                      {applications.filter(a => a.jobId === job.id).length} Applicants
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TABS 2: INBOX */}
        {activeTab === 'inbox' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Applications Inbox</h1>
              <p className="text-slate-400 text-sm mt-1">Review parsed candidate profiles, match rates, and trigger cognitive analysis logs.</p>
            </div>

            {applications.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                {/* Left side list */}
                <div className="lg:col-span-5 space-y-3 max-h-[80vh] overflow-y-auto pr-2">
                  {applications.map((app) => (
                    <div
                      key={app.id}
                      onClick={() => {
                        setSelectedApplication(app);
                        setAnalysisReport(null);
                      }}
                      className={`p-4 border rounded-2xl cursor-pointer text-left transition-all ${
                        selectedApplication?.id === app.id
                          ? 'bg-blue-600/15 border-blue-500 shadow-blue-500/5 shadow'
                          : 'bg-[#050814]/75 border-white/5 hover:border-white/10'
                      }`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-xs font-mono tracking-wider font-extrabold text-blue-400 uppercase">{app.jobTitle}</h4>
                          <h3 className="text-sm font-bold text-white mt-1">{app.candidateName}</h3>
                          <p className="text-[10px] text-slate-400 mt-0.5">{app.candidateEmail}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase tracking-wider ${
                          app.status === 'Selected' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : app.status === 'Rejected' ? 'bg-rose-500/10 text-rose-400' : 'bg-yellow-500/10 text-yellow-400'
                        }`}>
                          {app.status}
                        </span>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between border-t border-white/5 pt-2 text-[10px] font-mono">
                        <span className="text-slate-400">{new Date(app.appliedAt).toLocaleDateString()}</span>
                        <span className="font-bold text-yellow-400">{app.matchPercentage}% SKILL OVERLAP</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Right side examine panel */}
                <div className="lg:col-span-7 bg-[#050814]/75 border border-white/5 p-6 rounded-2xl min-h-[450px]">
                  {selectedApplication ? (
                    <div className="space-y-6">
                      <div className="flex flex-col sm:flex-row justify-between items-start gap-4 border-b border-white/5 pb-4">
                        <div>
                          <span className="text-[9px] tracking-widest font-mono text-yellow-400 font-bold uppercase">CANDIDATE LOG ENTRY</span>
                          <h2 className="text-xl font-bold text-white mt-1">{selectedApplication.candidateName}</h2>
                          <p className="text-xs text-slate-400">{selectedApplication.candidateEmail}</p>
                          <p className="text-xs text-blue-400 mt-1 font-mono">{selectedApplication.jobTitle.toUpperCase()}</p>
                        </div>

                        {/* Status updates action buttons */}
                        <div className="flex gap-1.5 shrink-0">
                          <button
                            onClick={() => updateApplicationStatus(selectedApplication.id, 'Selected')}
                            className="px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase bg-emerald-600 hover:bg-emerald-500 border border-emerald-500/20 text-white cursor-pointer transition-colors"
                          >
                            SELECT
                          </button>
                          <button
                            onClick={() => updateApplicationStatus(selectedApplication.id, 'Rejected')}
                            className="px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase bg-rose-600 hover:bg-rose-500 border border-rose-500/20 text-white cursor-pointer transition-colors"
                          >
                            REJECT
                          </button>
                        </div>
                      </div>

                      {/* Application Letter */}
                      {selectedApplication.coverLetter ? (
                        <div className="space-y-1.5">
                          <h4 className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">SUBMITTED PITCH LETTER</h4>
                          <p className="p-4 p-text text-xs bg-slate-950/40 text-slate-300 rounded-xl leading-relaxed whitespace-pre-wrap select-text max-h-[160px] overflow-y-auto border border-white/5 font-sans">
                            {selectedApplication.coverLetter}
                          </p>
                        </div>
                      ) : (
                        <div className="p-3 rounded-xl bg-slate-900 text-center text-xs text-slate-500 italic border border-white/5">
                          No custom cover letter filed.
                        </div>
                      )}

                      {/* Skills listed */}
                      <div className="space-y-2">
                        <h4 className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest">USER PARSED SKILLS</h4>
                        <div className="flex flex-wrap gap-1">
                          {selectedApplication.resumeData.skills?.map((s: string, i: number) => (
                            <span key={i} className="text-[10px] px-2.5 py-1 rounded-xl bg-blue-950/20 text-blue-300 border border-blue-500/15">
                              {s}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Dynamic evaluation details triggers */}
                      <div className="border-t border-white/5 pt-6 space-y-4">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">ATS Cognitive Diagnostics</h4>
                          <button
                            onClick={() => analyzeCandidateAI(selectedApplication)}
                            disabled={analysisLoading}
                            className="px-3.5 py-1.5 rounded-lg text-xs font-bold tracking-wider uppercase bg-yellow-500 hover:bg-yellow-400 text-black shadow transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer flex items-center gap-1.5 transition-all"
                          >
                            {analysisLoading ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                Analyzing...
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                                Compile AI Candidate Analysis
                              </>
                            )}
                          </button>
                        </div>

                        {/* AI Report Card block */}
                        {analysisReport ? (
                          <div className="p-4 rounded-xl bg-indigo-950/15 border border-indigo-500/20 space-y-4 shadow">
                            <div className="flex justify-between items-center border-b border-white/5 pb-2">
                              <span className="text-[9px] font-mono tracking-widest text-indigo-400 font-bold uppercase">ATS GENERATED REPORT</span>
                              <span className="text-sm font-black font-mono text-yellow-400">{analysisReport.atsScore} / 100</span>
                            </div>

                            <p className="text-xs text-slate-300 leading-normal">{analysisReport.matchAnalysis}</p>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <span className="text-[8px] font-mono font-black text-emerald-400 tracking-wider block mb-1">STRENGTHS</span>
                                <ul className="list-disc pl-3 text-[10px] text-slate-300 space-y-1">
                                  {analysisReport.strengths?.map((s: string, i: number) => <li key={i}>{s}</li>)}
                                </ul>
                              </div>
                              <div>
                                <span className="text-[8px] font-mono font-black text-rose-400 tracking-wider block mb-1">IMPROVEMENTS</span>
                                <ul className="list-disc pl-3 text-[10px] text-slate-300 space-y-1">
                                  {analysisReport.weaknesses?.map((w: string, i: number) => <li key={i}>{w}</li>)}
                                </ul>
                              </div>
                            </div>

                            <div className="border-t border-white/5 pt-2">
                              <span className="text-[8px] font-mono font-black text-yellow-400 tracking-wider block mb-1">AI STRATEGIC ADVISE</span>
                              <p className="text-[10px] text-slate-300 leading-normal italic">"{analysisReport.recommendation}"</p>
                            </div>
                          </div>
                        ) : (
                          <p className="text-xs text-slate-500 italic">Click 'Compile AI Candidate Analysis' to trigger structural report compilation.</p>
                        )}
                      </div>

                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 p-8">
                      <Users className="w-12 h-12 text-slate-600 mb-2 animate-pulse" />
                      <p className="text-sm font-semibold text-slate-300">No application selected.</p>
                      <p className="text-xs mt-1">Please select an applicant card from the list to trigger evaluation models.</p>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="bg-[#050814]/60 border border-white/5 rounded-2xl p-12 text-center text-slate-500">
                <Mail className="w-12 h-12 mx-auto text-slate-600 mb-3" />
                <p className="text-sm font-semibold text-slate-300">Your company inbox is currently empty.</p>
                <p className="text-xs mt-1">When candidates apply for your listed vacancies, their reports will map here automatically.</p>
              </div>
            )}
          </div>
        )}

        {/* TABS 3: POST NEW JOB */}
        {activeTab === 'post-job' && (
          <div className="space-y-8 animate-fade-in text-left max-w-2xl">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Post Corporate Vacancy</h1>
              <p className="text-slate-400 text-sm mt-1 font-mono uppercase text-xs tracking-wider">HIREIQ // GLOBAL SYNCHRONIZATION PROTOCOLS</p>
            </div>

            <form onSubmit={handleJobSubmit} className="bg-[#050814]/75 border border-white/5 p-8 rounded-2xl space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Job Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Senior Software Engineer"
                    value={newJobTitle}
                    onChange={(e) => setNewJobTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none focus:border-blue-500/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Work Model</label>
                  <select
                    value={newJobType}
                    onChange={(e) => setNewJobType(e.target.value)}
                    className="w-full px-3 py-2.5 text-xs bg-slate-950 border border-white/10 rounded-xl text-slate-300 focus:outline-none focus:border-blue-500/50"
                  >
                    <option value="Full-time">Full-time</option>
                    <option value="Part-time">Part-time</option>
                    <option value="Contract">Contract</option>
                    <option value="Remote">Remote</option>
                    <option value="Internship">Internship</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Location Scope</label>
                  <input
                    type="text"
                    placeholder="e.g. Dublin, Ireland"
                    value={newJobLocation}
                    onChange={(e) => setNewJobLocation(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Annual Salary Range</label>
                  <input
                    type="text"
                    placeholder="e.g. $130k - $160k"
                    value={newJobSalary}
                    onChange={(e) => setNewJobSalary(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-950 border border-white/5 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Required Matrix List (Separated by commas)</label>
                <input
                  type="text"
                  required
                  placeholder="React, TypeScript, Docker, Kubernetes"
                  value={newJobSkills}
                  onChange={(e) => setNewJobSkills(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs bg-slate-950 border border-white/15 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5 font-mono">Job Description Details</label>
                <textarea
                  rows={4}
                  placeholder="Outline key projects, core deliverables, and primary responsibilities..."
                  value={newJobDesc}
                  onChange={(e) => setNewJobDesc(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-slate-950 border border-white/10 rounded-xl text-white placeholder-slate-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl font-bold text-xs tracking-wider uppercase bg-gradient-to-r from-blue-600 to-indigo-600 border border-blue-500/30 text-white shadow-lg cursor-pointer transform hover:-translate-y-0.5 active:translate-y-0 transition-all"
              >
                DEPLOY AND INITIATE GLOBAL SYNCHRONIZATION
              </button>
            </form>
          </div>
        )}

        {/* TABS 4: MANAGE EXISTING JOBS */}
        {activeTab === 'manage-jobs' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Active Vacancy Catalog</h1>
              <p className="text-slate-400 text-sm mt-1">Review active job listings and check assigned candidate queues.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {companyJobs.map(job => (
                <div key={job.id} className="p-6 bg-[#050814]/75 border border-white/5 hover:border-blue-500/10 rounded-2xl transition-all shadow flex flex-col justify-between">
                  <div className="space-y-3.5">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h3 className="text-base font-bold text-white leading-tight">{job.title}</h3>
                        <p className="text-xs text-slate-400 mt-1">{job.location} • {job.type}</p>
                      </div>
                      <span className="text-xs font-mono font-bold text-yellow-400 shrink-0">{job.salary}</span>
                    </div>

                    <p className="text-xs text-slate-300 leading-normal line-clamp-3">{job.description}</p>

                    <div className="flex flex-wrap gap-1">
                      {job.skillsRequired.map((s: string, i: number) => (
                        <span key={i} className="text-[9px] px-1.5 py-0.5 rounded bg-slate-950 text-blue-300 border border-white/5">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 border-t border-white/5 pt-4 flex items-center justify-between text-xs font-mono text-slate-400">
                    <span>JOB INDEX ID: {job.id.toUpperCase()}</span>
                    <span 
                      onClick={() => setActiveTab('inbox')}
                      className="text-blue-400 hover:underline cursor-pointer font-bold"
                    >
                      {applications.filter(a => a.jobId === job.id).length} applicants →
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TABS 5: ANALYTICS */}
        {activeTab === 'analytics' && (
          <div className="space-y-8 animate-fade-in text-left">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Brand Analysis & Trends</h1>
              <p className="text-slate-400 text-sm mt-1">Track pipeline telemetry progress and conversion percentages.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              
              {/* Dynamic conversion metrics bar chart */}
              <div className="bg-[#050814]/75 border border-white/5 rounded-2xl p-6 space-y-6">
                <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-widest font-mono">CONVERSION TELEMETRY</h4>
                
                <div className="space-y-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-300 font-mono text-[10px]">
                      <span>SELECTION ACCEPT RATE</span>
                      <span className="text-emerald-400">
                        {applications.length > 0 
                          ? `${Math.round((applications.filter(a => a.status === 'Selected').length / applications.length) * 100)}%` 
                          : '0%'}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-emerald-500 rounded-full transition-all duration-1000" 
                        style={{ 
                          width: applications.length > 0 
                            ? `${(applications.filter(a => a.status === 'Selected').length / applications.length) * 100}%` 
                            : '0%' 
                        }} 
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-300 font-mono text-[10px]">
                      <span>UNDER REVIEW ENGAGEMENT</span>
                      <span className="text-yellow-400">
                        {applications.length > 0 
                          ? `${Math.round((applications.filter(a => a.status === 'Under Review').length / applications.length) * 100)}%` 
                          : '0%'}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-yellow-400 rounded-full transition-all duration-1000" 
                        style={{ 
                          width: applications.length > 0 
                            ? `${(applications.filter(a => a.status === 'Under Review').length / applications.length) * 100}%` 
                            : '0%' 
                        }} 
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between text-slate-300 font-mono text-[10px]">
                      <span>REJECTION MARGINS</span>
                      <span className="text-rose-400">
                        {applications.length > 0 
                          ? `${Math.round((applications.filter(a => a.status === 'Rejected').length / applications.length) * 100)}%` 
                          : '0%'}
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-rose-500 rounded-full transition-all duration-1000" 
                        style={{ 
                          width: applications.length > 0 
                            ? `${(applications.filter(a => a.status === 'Rejected').length / applications.length) * 100}%` 
                            : '0%' 
                        }} 
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Skill requirements analysis list */}
              <div className="bg-[#050814]/75 border border-white/5 p-6 rounded-2xl">
                <h4 className="text-xs font-bold text-yellow-400 uppercase tracking-widest font-mono mb-4">CORRELATION FACTOR EVALUATION</h4>
                <p className="text-xs text-slate-300 leading-normal mb-4">
                  The most critical matching parameters detected across the active {companyJobs.length} listed jobs.
                </p>
                
                <div className="space-y-2 text-xs">
                  {Array.from(new Set(companyJobs.flatMap(j => j.skillsRequired))).slice(0, 5).map((skill, i) => (
                    <div key={i} className="flex justify-between items-center p-2.5 bg-slate-950/40 rounded-xl border border-white/5">
                      <span className="font-bold text-white">{skill}</span>
                      <span className="text-[10px] bg-blue-500/10 text-blue-400 border border-blue-500/15 px-2 py-0.5 rounded-lg font-mono">
                        REQUIRED BY {companyJobs.filter(j => j.skillsRequired.includes(skill)).length} POSTS
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TABS 6: COMPANY PROFILE */}
        {activeTab === 'profile' && (
          <div className="space-y-8 animate-fade-in text-left max-w-xl">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Brand Directory settings</h1>
              <p className="text-slate-400 text-sm mt-1">Live synchronized corporate registry specifications.</p>
            </div>

            {myCompany && (
              <div className="bg-[#050814]/75 border border-white/5 p-6 rounded-2xl relative space-y-4">
                <div className="flex items-center gap-3 border-b border-white/5 pb-4">
                  <span className="text-3xl p-2 bg-yellow-500/10 rounded-xl border border-yellow-500/20">{myCompany.logo}</span>
                  <div>
                    <h3 className="text-lg font-bold text-white">{myCompany.name}</h3>
                    <p className="text-xs text-blue-400 font-mono">Domain constraint verified: @{myCompany.domain}</p>
                  </div>
                </div>

                <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
                  <div>
                    <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">STATED OVERVIEW</div>
                    <p>{myCompany.description}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                    <div>
                      <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">LOCATION TARGETS</div>
                      <span className="text-white font-semibold">{myCompany.location}</span>
                    </div>
                    <div>
                      <div className="text-[9px] font-mono font-bold text-slate-500 uppercase tracking-widest mb-1">SECTOR INDUSTRY</div>
                      <span className="text-white font-semibold">{myCompany.industry}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TABS 7: RECRUITER SETTINGS */}
        {activeTab === 'settings' && (
          <div className="space-y-8 animate-fade-in text-left max-w-xl">
            <div>
              <h1 className="text-3xl font-extrabold text-white">Recruiter Settings</h1>
              <p className="text-slate-400 text-sm mt-1">Manage private tenant authorization parameters.</p>
            </div>

            <div className="bg-[#050814]/75 border border-white/5 p-6 rounded-2xl space-y-4">
              <h4 className="text-xs font-mono font-bold text-slate-500 uppercase tracking-widest">SOCIETY COMPLIANCE CHECKS</h4>
              <div className="p-4 bg-yellow-950/20 border border-yellow-500/20 rounded-xl flex gap-3 text-xs text-yellow-300">
                <ShieldAlert className="w-5 h-5 text-yellow-400 shrink-0" />
                <div>
                  <span className="font-bold">Privilege Boundary:</span> Recruiter console accesses applications matching your specific tenant domain. Your company candidate data is completely invisible to peer brands. No cross leaking permitted.
                </div>
              </div>
            </div>
          </div>
        )}

      </main>

    </div>
  );
}
