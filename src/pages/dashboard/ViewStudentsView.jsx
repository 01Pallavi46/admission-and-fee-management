import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import { Search, Filter, GraduationCap, Eye } from 'lucide-react';
import StudentDetailsModal from './StudentDetailsModal';

export default function ViewStudentsView() {
  const [searchParams] = useSearchParams();
  const userRole = localStorage.getItem('userRole');
  const token = localStorage.getItem('token');

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    year: searchParams.get('year') || 'All',
    branch: 'All',
    gender: 'All',
    category: 'All',
    feeStatus: 'All',
    income: 'All',
    snqQuota: 'All'
  });
  const [selectedStudent, setSelectedStudent] = useState(null);

  const handleFilterChange = (e) => {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  };

  useEffect(() => {
    const fetchStudents = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`http://localhost:5000/api/students`, {
          headers: { Authorization: `Bearer ${token}` },
          params: { search: searchTerm, ...filters }
        });
        setStudents(res.data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    
    // Add simple debounce
    const timeout = setTimeout(() => {
      fetchStudents();
    }, 300);
    return () => clearTimeout(timeout);
    
  }, [searchTerm, filters]);

  const exportToCSV = () => {
    if (students.length === 0) return;
    
    const headers = ['Student ID', 'Full Name', 'Course', 'Current Year', 'Admission Status', 'Email', 'Phone'];
    
    const csvRows = students.map(student => {
      const sId = student.id || (student._id && student._id.slice(-6).toUpperCase());
      const sName = student.personalDetails?.studentName || student.name || 'N/A';
      const sCourse = student.academicDetails?.branch || student.course || 'N/A';
      const sYear = student.admissionStatus?.year || student.year ? `Year ${student.year}` : '1st Year';
      const sStatus = student.admissionStatus?.state || student.status || 'Active';
      const email = student.contactDetails?.email || 'N/A';
      const phone = student.contactDetails?.studentContact || 'N/A';
      
      return [sId, sName, sCourse, sYear, sStatus, email, phone].map(val => `"${String(val).replace(/"/g, '""')}"`).join(',');
    });
    
    const csvContent = [headers.map(h => `"${h}"`).join(','), ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'filtered_students_export.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="view-container animate-fade-in">
      <div style={{ marginBottom: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>View Student Details</h2>
            <p style={{ color: 'var(--text-secondary)' }}>Search and filter the complete student database.</p>
          </div>
          
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
              <Search size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-secondary)' }} />
              <input 
                type="text" 
                placeholder="Search by ID or Name..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ width: '250px', padding: '0.75rem 1rem 0.75rem 2.5rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }} 
              />
            </div>
            
            <button 
              onClick={exportToCSV}
              disabled={students.length === 0}
              style={{ padding: '0.75rem 1.5rem', background: 'var(--color-primary)', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '500', cursor: students.length === 0 ? 'not-allowed' : 'pointer', opacity: students.length === 0 ? 0.5 : 1, transition: 'background 0.2s' }}
            >
              Download CSV
            </button>
          </div>
        </div>
          
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', width: '100%', padding: '1rem', background: 'rgba(0,0,0,0.2)', borderRadius: '12px', border: '1px solid var(--glass-border)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', width: '100%' }}>
            <Filter size={18} color="var(--text-secondary)" />
            <span style={{ fontWeight: '500', color: 'white' }}>Advanced Filters</span>
          </div>
          
          <select name="year" value={filters.year} onChange={handleFilterChange} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}>
            <option value="All" style={{background: '#121214'}}>All Years</option>
            <option value="1" style={{background: '#121214'}}>1st Year</option>
            <option value="2" style={{background: '#121214'}}>2nd Year</option>
            <option value="3" style={{background: '#121214'}}>3rd Year</option>
            <option value="4" style={{background: '#121214'}}>4th Year</option>
          </select>

          {userRole !== 'HOD' && (
            <select name="branch" value={filters.branch} onChange={handleFilterChange} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}>
              <option value="All" style={{background: '#121214'}}>All Branches</option>
              <option value="Computer Science" style={{background: '#121214'}}>CSE</option>
              <option value="Electronic Communication" style={{background: '#121214'}}>ECE</option>
              <option value="Mechanical" style={{background: '#121214'}}>ME</option>
              <option value="Civil Engineering" style={{background: '#121214'}}>Civil</option>
            </select>
          )}

          <select name="gender" value={filters.gender} onChange={handleFilterChange} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}>
            <option value="All" style={{background: '#121214'}}>All Genders</option>
            <option value="Male" style={{background: '#121214'}}>Male</option>
            <option value="Female" style={{background: '#121214'}}>Female</option>
            <option value="Other" style={{background: '#121214'}}>Other</option>
          </select>

          <select name="category" value={filters.category} onChange={handleFilterChange} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}>
            <option value="All" style={{background: '#121214'}}>All Categories</option>
            <option value="General" style={{background: '#121214'}}>General</option>
            <option value="OBC" style={{background: '#121214'}}>OBC</option>
            <option value="SC/ST" style={{background: '#121214'}}>SC/ST</option>
          </select>

          <select name="feeStatus" value={filters.feeStatus} onChange={handleFilterChange} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}>
            <option value="All" style={{background: '#121214'}}>All Fee Status</option>
            <option value="Paid" style={{background: '#121214'}}>Paid</option>
            <option value="Unpaid" style={{background: '#121214'}}>Unpaid</option>
          </select>

          <select name="income" value={filters.income} onChange={handleFilterChange} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}>
            <option value="All" style={{background: '#121214'}}>All Income</option>
            <option value="< 1L" style={{background: '#121214'}}>&lt; 1 Lakh</option>
            <option value="1L-5L" style={{background: '#121214'}}>1 - 5 Lakhs</option>
            <option value="> 5L" style={{background: '#121214'}}>&gt; 5 Lakhs</option>
          </select>

          <select name="snqQuota" value={filters.snqQuota} onChange={handleFilterChange} style={{ padding: '0.5rem 1rem', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }}>
            <option value="All" style={{background: '#121214'}}>SNQ Quota (All)</option>
            <option value="Yes" style={{background: '#121214'}}>Yes</option>
            <option value="No" style={{background: '#121214'}}>No</option>
          </select>
          
          <button 
            onClick={() => setFilters({ year: 'All', branch: 'All', gender: 'All', category: 'All', feeStatus: 'All', income: 'All', snqQuota: 'All' })}
            style={{ padding: '0.5rem 1rem', background: 'transparent', color: 'var(--text-secondary)', border: '1px solid var(--glass-border)', borderRadius: '8px', cursor: 'pointer' }}
          >
            Clear Filters
          </button>
        </div>
      </div>

      <div className="glass-panel" style={{ borderRadius: '16px', overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead style={{ background: 'rgba(0,0,0,0.4)', borderBottom: '1px solid var(--glass-border)' }}>
            <tr>
              <th style={{ padding: '1rem 1.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Student ID</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Full Name</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Course</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Year</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Status</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: '500', color: 'var(--text-secondary)' }}>Fee Paid</th>
              <th style={{ padding: '1rem 1.5rem', fontWeight: '500', color: 'var(--text-secondary)', textAlign: 'center' }}>Details</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center' }}>Loading...</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan="6" style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)' }}>No students match your criteria.</td></tr>
            ) : (
              students.map(student => {
                const sId = student.id || (student._id && student._id.slice(-6).toUpperCase());
                const sName = student.personalDetails ? student.personalDetails.studentName : student.name;
                const sCourse = student.academicDetails ? student.academicDetails.branch : student.course;
                const sYear = student.year || '1';
                const sStatus = student.status || 'Active';
                const sFee = student.academicDetails ? true : student.feePaid;

                return (
                <tr key={student._id || student.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                  <td style={{ padding: '1rem 1.5rem', fontWeight: '500', color: 'var(--color-student)' }}>{sId}</td>
                  <td style={{ padding: '1rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ width: '30px', height: '30px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><GraduationCap size={16} /></div>
                    {sName}
                  </td>
                  <td style={{ padding: '1rem 1.5rem', color: 'var(--text-secondary)' }}>{sCourse}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>Year {sYear}</td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{ padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', background: sStatus === 'Active' ? 'rgba(16, 185, 129, 0.2)' : 'rgba(239, 68, 68, 0.2)', color: sStatus === 'Active' ? '#10b981' : '#ef4444' }}>
                      {sStatus}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem' }}>
                    <span style={{ padding: '0.25rem 0.75rem', borderRadius: '20px', fontSize: '0.8rem', background: sFee ? 'rgba(16, 185, 129, 0.2)' : 'rgba(245, 158, 11, 0.2)', color: sFee ? '#10b981' : '#f59e0b' }}>
                      {sFee ? 'Cleared' : 'Pending'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                    <button 
                      onClick={() => setSelectedStudent(student)}
                      style={{ padding: '0.5rem', background: 'rgba(255,255,255,0.1)', border: 'none', borderRadius: '8px', color: 'var(--text-secondary)', cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', transition: 'background 0.2s', ':hover': { background: 'rgba(255,255,255,0.2)' } }}
                      title="View Details"
                    >
                      <Eye size={18} />
                    </button>
                  </td>
                </tr>
              )})
            )}
          </tbody>
        </table>
      </div>
      
      {/* Student Details Modal */}
      {selectedStudent && (
        <StudentDetailsModal 
          student={selectedStudent} 
          onClose={() => setSelectedStudent(null)} 
          onStatusUpdated={() => {
            const fetchStudents = async () => {
              setLoading(true);
              try {
                const res = await axios.get(`http://localhost:5000/api/students`, {
                  headers: { Authorization: `Bearer ${token}` },
                  params: { search: searchTerm, ...filters }
                });
                setStudents(res.data);
                // Also update the selected student local data so the modal stays updated without closing
                const updatedTarget = res.data.find(s => s._id === selectedStudent._id);
                if(updatedTarget) setSelectedStudent(updatedTarget);
              } catch (err) { } finally { setLoading(false); }
            };
            fetchStudents();
          }}
        />
      )}
    </div>
  );
}
