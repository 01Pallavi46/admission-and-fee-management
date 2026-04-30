import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { LogOut, Home, FileText, CheckCircle, CreditCard, Download, Shield, Loader2, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(true);
  
  const [summary, setSummary] = useState(null);
  const [details, setDetails] = useState(null);
  const [statusObj, setStatusObj] = useState(null);
  const [feeObj, setFeeObj] = useState(null);

  useEffect(() => {
    fetchData();
  }, [activeTab]);

  const getHeaders = () => {
    return { Authorization: `Bearer ${localStorage.getItem('token')}` };
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'home') {
        const res = await axios.get('http://localhost:5000/api/student/dashboard', { headers: getHeaders() });
        setSummary(res.data);
      } else if (activeTab === 'details') {
        const res = await axios.get('http://localhost:5000/api/student/details', { headers: getHeaders() });
        setDetails(res.data);
      } else if (activeTab === 'status') {
        const res = await axios.get('http://localhost:5000/api/student/status', { headers: getHeaders() });
        setStatusObj(res.data);
      } else if (activeTab === 'fee') {
        const res = await axios.get('http://localhost:5000/api/student/fee', { headers: getHeaders() });
        setFeeObj(res.data);
      }
    } catch (err) {
      if(err.response?.status === 401 || err.response?.status === 403) {
        toast.error('Session expired. Please login again.');
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login/student');
  };

  const downloadPDF = async () => {
    try {
      toast.loading('Generating PDF...', { id: 'pdf' });
      const res = await axios.get('http://localhost:5000/api/student/pdf', { 
        headers: getHeaders(),
        responseType: 'blob' 
      });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'Admission_Details.pdf');
      document.body.appendChild(link);
      link.click();
      toast.success('Downloaded!', { id: 'pdf' });
    } catch (error) {
      toast.error('Failed to generate PDF', { id: 'pdf' });
    }
  };

  // ----- RENDER COMPONENTS -----

  const renderHome = () => (
    <div className="animate-fade-in space-y-6">
      <div className="bg-gradient-to-r from-indigo-900/40 to-emerald-900/20 p-8 rounded-2xl border border-white/5">
        <h2 className="text-3xl font-bold mb-2">Welcome to GECM!</h2>
        <p className="text-gray-400">Your central hub for academic details, statuses, and fee records.</p>
      </div>

      {summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg">
            <h3 className="text-gray-400 text-sm font-medium mb-1">Current Branch</h3>
            <div className="text-xl font-bold text-white">{summary.branch || 'N/A'}</div>
          </div>
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg">
            <h3 className="text-gray-400 text-sm font-medium mb-1">CET Number</h3>
            <div className="text-xl font-bold text-indigo-400">{summary.cetNumber || 'N/A'}</div>
          </div>
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg">
            <h3 className="text-gray-400 text-sm font-medium mb-1">Admission Status</h3>
            <div className={`text-lg font-bold flex items-center gap-2 ${summary.admissionStatus === 'Active' ? 'text-emerald-400' : 'text-red-400'}`}>
              <Shield size={18} /> {summary.admissionStatus || 'N/A'}
            </div>
          </div>
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg">
            <h3 className="text-gray-400 text-sm font-medium mb-1">Fee Status</h3>
            <div className={`text-lg font-bold flex items-center gap-2 ${summary.feeStatus === 'Completed' ? 'text-emerald-400' : 'text-red-400'}`}>
               <CreditCard size={18} /> {summary.feeStatus || 'N/A'}
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderDetails = () => (
    <div className="animate-fade-in space-y-6">
      <div className="flex justify-between items-center bg-slate-900/50 p-6 rounded-2xl border border-white/5">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><BookOpen className="text-indigo-400"/> Admission Details</h2>
          <p className="text-gray-400 text-sm mt-1">Review your comprehensive application and registration data.</p>
        </div>
        <button onClick={downloadPDF} className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-500 text-white px-5 py-2.5 rounded-xl font-medium transition-colors border border-indigo-400/30">
          <Download size={18} /> Download PDF
        </button>
      </div>

      {details && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg">
            <h3 className="text-emerald-400 font-semibold mb-4 border-b border-white/5 pb-2">Personal Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Name</span> <span className="font-medium">{details.personalDetails?.studentName || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">DOB</span> <span className="font-medium">{new Date(details.personalDetails?.dob).toLocaleDateString() || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Gender</span> <span className="font-medium">{details.personalDetails?.gender || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Category</span> <span className="font-medium">{details.personalDetails?.category || '-'}</span></div>
            </div>
          </div>

          <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg">
            <h3 className="text-amber-400 font-semibold mb-4 border-b border-white/5 pb-2">Academic Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">CET Number</span> <span className="font-medium">{details.personalDetails?.cetNumber || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Course Branch</span> <span className="font-medium text-emerald-300">{details.academicDetails?.branch || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Qualifying Exam</span> <span className="font-medium">{details.academicDetails?.qualifyingExam || '-'}</span></div>
            </div>
          </div>

          <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg">
            <h3 className="text-blue-400 font-semibold mb-4 border-b border-white/5 pb-2">Family Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Father's Name</span> <span className="font-medium">{details.familyDetails?.fatherName || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Mother's Name</span> <span className="font-medium">{details.familyDetails?.motherName || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Annual Income</span> <span className="font-medium">{details.familyDetails?.annualIncome || '-'}</span></div>
            </div>
          </div>

          <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg">
            <h3 className="text-indigo-400 font-semibold mb-4 border-b border-white/5 pb-2">Contact Details</h3>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Email</span> <span className="font-medium">{details.contactDetails?.email || '-'}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Phone</span> <span className="font-medium">{details.contactDetails?.studentContact || '-'}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  const renderStatus = () => (
    <div className="animate-fade-in space-y-6">
      <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg max-w-2xl mx-auto mt-10">
        <h2 className="text-2xl font-bold flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
          <Shield className="text-indigo-400" /> Admission Status Year-Wise
        </h2>
        {statusObj && (
          <div className="space-y-6">
            <div className="bg-black/30 p-5 rounded-xl border border-white/5 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-lg">Current Year Status</h3>
                <p className="text-sm text-gray-500 mt-1">Your enrollment status for the active academic session.</p>
              </div>
              <span className={`px-4 py-1.5 rounded-full font-bold text-sm border shadow-lg ${
                statusObj.currentYear === 'Active' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-red-500/20 border-red-500/50 text-red-400'
              }`}>
                {statusObj.currentYear || 'Unknown'}
              </span>
            </div>
            
            <div className="bg-black/30 p-5 rounded-xl border border-white/5 flex justify-between items-center opacity-80">
              <div>
                <h3 className="font-semibold text-lg">Previous Year Status</h3>
                <p className="text-sm text-gray-500 mt-1">Your structural enrollment outcome from the last session.</p>
              </div>
              <span className={`px-4 py-1.5 rounded-full font-bold text-sm border shadow-lg ${
                statusObj.previousYear === 'Active' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-gray-500/20 border-gray-500/50 text-gray-400'
              }`}>
                {statusObj.previousYear || 'Inactive'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderFee = () => (
    <div className="animate-fade-in space-y-6">
      <div className="bg-slate-900/50 p-6 rounded-2xl border border-white/5 shadow-lg max-w-2xl mx-auto mt-10">
        <h2 className="text-2xl font-bold flex items-center gap-3 mb-6 pb-4 border-b border-white/5">
          <CreditCard className="text-amber-400" /> Fee Status Year-Wise
        </h2>
        {feeObj && (
          <div className="space-y-6">
            <div className="bg-black/30 p-5 rounded-xl border border-white/5 flex justify-between items-center">
              <div>
                <h3 className="font-semibold text-lg">Current Year Fee</h3>
                <p className="text-sm text-gray-500 mt-1">Pending payments block hall ticket downloads.</p>
              </div>
              <span className={`px-4 py-1.5 rounded-full font-bold text-sm border shadow-lg ${
                feeObj.currentYear === 'Completed' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-red-500/20 border-red-500/50 text-red-400'
              }`}>
                {feeObj.currentYear || 'Pending'}
              </span>
            </div>
            
            <div className="bg-black/30 p-5 rounded-xl border border-white/5 flex justify-between items-center opacity-80">
              <div>
                <h3 className="font-semibold text-lg">Previous Year Fee</h3>
                <p className="text-sm text-gray-500 mt-1">Ledger reconciliation for the previous academic block.</p>
              </div>
              <span className={`px-4 py-1.5 rounded-full font-bold text-sm border shadow-lg ${
                feeObj.previousYear === 'Completed' ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-400' : 'bg-red-500/20 border-red-500/50 text-red-400'
              }`}>
                {feeObj.previousYear || 'Completed'}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex h-screen bg-[#0a0a0b] text-slate-200 font-sans">
      
      {/* Side Navigation */}
      <aside className="w-64 bg-slate-900/80 border-r border-white/5 flex flex-col">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-indigo-600/30 font-bold text-indigo-400 flex items-center justify-center border border-indigo-500/40">
              S
            </div>
            <div>
              <h2 className="font-bold text-white leading-tight">Student</h2>
              <p className="text-xs text-emerald-500 font-medium">Verified Profile</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-2">
          {[
            { id: 'home', icon: Home, label: 'Dashboard Home' },
            { id: 'details', icon: FileText, label: 'Admission Details' },
            { id: 'status', icon: CheckCircle, label: 'Admission Status' },
            { id: 'fee', icon: CreditCard, label: 'Fee Status' }
          ].map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-sm ${
                  isActive ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' : 'text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon size={18} /> {tab.label}
              </button>
            )
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 text-red-400 hover:bg-red-500/10 rounded-xl transition-colors text-sm font-medium">
            <LogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-slate-900/40 border-b border-white/5 px-8 flex items-center justify-between">
          <h1 className="text-lg font-semibold text-white capitalize leading-none tracking-wide">
            {activeTab.replace('-', ' ')}
          </h1>
          <div className="text-sm font-medium text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-full border border-emerald-500/20">
            Session Active
          </div>
        </header>

        {/* Tab Content */}
        <div className="flex-1 overflow-y-auto p-8">
          {loading ? (
            <div className="h-full flex flex-col shadow-inner items-center justify-center text-indigo-400">
              <Loader2 className="animate-spin mb-4" size={32} />
              <p>Fetching Student Records...</p>
            </div>
          ) : (
            <>
              {activeTab === 'home' && renderHome()}
              {activeTab === 'details' && renderDetails()}
              {activeTab === 'status' && renderStatus()}
              {activeTab === 'fee' && renderFee()}
            </>
          )}
        </div>
      </main>

    </div>
  );
}
