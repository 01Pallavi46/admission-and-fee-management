import { useState, useEffect } from 'react';
import { Users, LayoutDashboard, Key, Calendar, GraduationCap, X } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function HomeView() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ total: 0, year1: 0, year2: 0, year3: 0, year4: 0 });
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get('http://localhost:5000/api/stats', {
          headers: { Authorization: `Bearer ${token}` }
        });
        setStats(res.data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats", error);
        toast.error("Failed to load statistics");
      }
    };
    fetchData();
  }, []);

  const handleYearClick = (year, count) => {
    toast(`Year ${year} Students: ${count}`, {
      icon: '📊',
      style: { borderRadius: '10px', background: '#1e293b', color: '#fff' }
    });
    // Navigate to view-students with year filter
    navigate(`?tab=view-students&year=${year}`);
  };

  return (
    <div className="view-container animate-fade-in" style={{ position: 'relative' }}>
      <div className="welcome-banner glass-panel" style={{ padding: '2rem', background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1), rgba(0, 0, 0, 0))', borderLeft: '4px solid var(--color-principal)', marginBottom: '2rem', borderRadius: '12px' }}>
        <h1 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>Welcome to GECM</h1>
        <p style={{ color: 'var(--text-secondary)' }}>Principal Dashboard Overview</p>
      </div>

      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
        <div 
          onClick={() => setIsModalOpen(true)}
          className="stat-card glass-panel" 
          style={{ padding: '1.5rem', display: 'flex', alignItems: 'center', gap: '1.5rem', borderRadius: '16px', cursor: 'pointer', transition: 'all 0.3s ease', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
          onMouseOver={(e) => e.currentTarget.style.transform = 'translateY(-5px)'}
          onMouseOut={(e) => e.currentTarget.style.transform = 'translateY(0)'}
        >
          <div className="stat-icon" style={{ width: '60px', height: '60px', borderRadius: '15px', background: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Users size={28} />
          </div>
          <div>
            <h3 style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.25rem' }}>Total Students</h3>
            <p style={{ fontSize: '2rem', fontWeight: '800' }}>{stats.total}</p>
            <span style={{ fontSize: '0.8rem', color: '#10b981', display: 'inline-block', marginTop: '0.25rem' }}>Click for insights</span>
          </div>
        </div>
      </div>

      {/* Modal Popup */}
      {isModalOpen && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.7)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
            animation: 'fadeIn 0.2s ease-out'
          }}
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="glass-panel"
            style={{
              background: 'rgba(30, 41, 59, 0.95)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              borderRadius: '20px',
              padding: '2rem',
              width: '90%',
              maxWidth: '500px',
              position: 'relative',
              boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
              transform: 'scale(1)',
              animation: 'scaleIn 0.2s ease-out'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setIsModalOpen(false)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'rgba(255, 255, 255, 0.1)',
                border: 'none',
                color: 'white',
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                transition: 'background 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
              onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
            >
              <X size={18} />
            </button>

            <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: '#fff', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Users size={24} color="#8b5cf6" />
              Student Demographics
            </h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', fontSize: '0.9rem' }}>
              Year-wise breakdown of total registered students ({stats.total}).
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div 
                onClick={() => { setIsModalOpen(false); handleYearClick(1, stats.year1); }}
                style={{ padding: '1rem', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '12px', borderLeft: '3px solid #10b981', cursor: 'pointer', transition: 'background 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(16, 185, 129, 0.2)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(16, 185, 129, 0.1)'}
              >
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>1st Year</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff' }}>{stats.year1}</p>
              </div>
              
              <div 
                onClick={() => { setIsModalOpen(false); handleYearClick(2, stats.year2); }}
                style={{ padding: '1rem', background: 'rgba(245, 158, 11, 0.1)', borderRadius: '12px', borderLeft: '3px solid #f59e0b', cursor: 'pointer', transition: 'background 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(245, 158, 11, 0.2)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(245, 158, 11, 0.1)'}
              >
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>2nd Year</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff' }}>{stats.year2}</p>
              </div>
              
              <div 
                onClick={() => { setIsModalOpen(false); handleYearClick(3, stats.year3); }}
                style={{ padding: '1rem', background: 'rgba(139, 92, 246, 0.1)', borderRadius: '12px', borderLeft: '3px solid #8b5cf6', cursor: 'pointer', transition: 'background 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.2)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(139, 92, 246, 0.1)'}
              >
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>3rd Year</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff' }}>{stats.year3}</p>
              </div>
              
              <div 
                onClick={() => { setIsModalOpen(false); handleYearClick(4, stats.year4); }}
                style={{ padding: '1rem', background: 'rgba(236, 72, 153, 0.1)', borderRadius: '12px', borderLeft: '3px solid #ec4899', cursor: 'pointer', transition: 'background 0.2s' }}
                onMouseOver={(e) => e.currentTarget.style.background = 'rgba(236, 72, 153, 0.2)'}
                onMouseOut={(e) => e.currentTarget.style.background = 'rgba(236, 72, 153, 0.1)'}
              >
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>4th Year</p>
                <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#fff' }}>{stats.year4}</p>
              </div>
            </div>
            
            <style>
              {`
                @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
                @keyframes scaleIn { from { transform: scale(0.95); opacity: 0; } to { transform: scale(1); opacity: 1; } }
              `}
            </style>
          </div>
        </div>
      )}
    </div>
  );
}
