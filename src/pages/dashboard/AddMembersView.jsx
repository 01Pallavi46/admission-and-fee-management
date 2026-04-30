import { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, User, Shield, CheckCircle } from 'lucide-react';

export default function AddMembersView() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    role: 'Staff',
    branch: 'CSE',
    password: '',
    confirmPassword: '',
    otp: ''
  });
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setError('');
    
    // Email basic validation
    if (!formData.email.match(/^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$/)) {
      return setError("Invalid email format");
    }

    setLoading(true);
    try {
      const res = await axios.post('http://localhost:5000/api/auth/send-otp', { email: formData.email });
      setMessage(res.data.message || "OTP Sent to Email");
      setStep(2);
    } catch (err) {
      setError(err.response?.data?.error || "Error sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    
    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match");
    }
    
    if (formData.password.length < 8) {
      return setError("Password must be at least 8 characters long");
    }

    setLoading(true);
    try {
      await axios.post('http://localhost:5000/api/users/add', formData);
      setMessage("User Registered Successfully!");
      setStep(3); // Success Screen
    } catch (err) {
      setError(err.response?.data?.error || "Error registering user");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({...formData, [e.target.name]: e.target.value});
  };

  return (
    <div className="view-container animate-fade-in" style={{ maxWidth: '600px' }}>
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Add Login Members</h2>
        <p style={{ color: 'var(--text-secondary)' }}>Register new administrative and staff accounts securely.</p>
      </div>

      <div className="glass-panel" style={{ padding: '2rem', borderRadius: '16px' }}>
        
        {error && <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>{error}</div>}
        {message && step < 3 && <div style={{ background: 'rgba(16, 185, 129, 0.1)', color: '#10b981', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', border: '1px solid rgba(16, 185, 129, 0.2)' }}>{message}</div>}

        {step === 3 && (
          <div style={{ textAlign: 'center', padding: '2rem 0' }}>
            <CheckCircle size={64} color="#10b981" style={{ margin: '0 auto 1.5rem' }} />
            <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Registration Complete</h3>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>{formData.name} has been granted {formData.role} access.</p>
            <button className="btn-primary" onClick={() => {
              setStep(1);
              setFormData({ name: '', email: '', role: 'Staff', branch: 'CSE', password: '', confirmPassword: '', otp: '' });
              setMessage('');
            }} style={{ background: 'var(--color-principal)', color: 'white', padding: '0.75rem 1.5rem', borderRadius: '8px', border: 'none', cursor: 'pointer' }}>Register Another</button>
          </div>
        )}

        {step === 1 && (
          <form onSubmit={handleSendOTP} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Full Name</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <User size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-secondary)' }} />
                <input required name="name" value={formData.name} onChange={handleChange} type="text" placeholder="John Doe" style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }} />
              </div>
            </div>

            <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Email Address</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Mail size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-secondary)' }} />
                <input required name="email" value={formData.email} onChange={handleChange} type="email" placeholder="staff@gecm.edu" style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }} />
              </div>
            </div>

            <button type="submit" disabled={loading} style={{ background: 'var(--color-principal)', color: 'white', padding: '1rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '500', marginTop: '0.5rem', opacity: loading ? 0.7 : 1 }}>
              {loading ? 'Processing...' : 'Send Email OTP'}
            </button>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={handleRegister} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Enter 6-Digit OTP</label>
              <input required name="otp" value={formData.otp} onChange={handleChange} type="text" placeholder="123456" maxLength="6" style={{ width: '100%', padding: '0.875rem 1rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--theme-color, #8b5cf6)', borderRadius: '8px', color: 'white', outline: 'none', fontSize: '1.2rem', letterSpacing: '0.2rem', textAlign: 'center' }} />
            </div>

            <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Role Designation</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Shield size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-secondary)' }} />
                <select required name="role" value={formData.role} onChange={handleChange} style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none', appearance: 'none' }}>
                  <option value="Principal" style={{background: '#121214'}}>Principal</option>
                  <option value="HOD" style={{background: '#121214'}}>HOD</option>
                  <option value="Staff" style={{background: '#121214'}}>Staff</option>
                </select>
              </div>
            </div>

            {formData.role === 'HOD' && (
              <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Select Branch</label>
                <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                  <Shield size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-secondary)' }} />
                  <select required name="branch" value={formData.branch} onChange={handleChange} style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none', appearance: 'none' }}>
                    <option value="CSE" style={{background: '#121214'}}>CSE</option>
                    <option value="ECE" style={{background: '#121214'}}>ECE</option>
                    <option value="ME" style={{background: '#121214'}}>ME</option>
                    <option value="Civil" style={{background: '#121214'}}>Civil</option>
                  </select>
                </div>
              </div>
            )}

            <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Create Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-secondary)' }} />
                <input required name="password" value={formData.password} onChange={handleChange} type="password" placeholder="Min. 8 characters" style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }} />
              </div>
            </div>

            <div className="input-group" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <label style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Confirm Password</label>
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                <Lock size={18} style={{ position: 'absolute', left: '1rem', color: 'var(--text-secondary)' }} />
                <input required name="confirmPassword" value={formData.confirmPassword} onChange={handleChange} type="password" placeholder="Re-enter password" style={{ width: '100%', padding: '0.875rem 1rem 0.875rem 2.75rem', background: 'rgba(0,0,0,0.2)', border: '1px solid var(--glass-border)', borderRadius: '8px', color: 'white', outline: 'none' }} />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '1rem', marginTop: '0.5rem' }}>
              <button type="button" onClick={() => setStep(1)} style={{ background: 'transparent', color: 'white', padding: '1rem', borderRadius: '8px', border: '1px solid var(--glass-border)', cursor: 'pointer', flex: 1 }}>Back</button>
              <button type="submit" disabled={loading} style={{ background: 'var(--color-principal)', color: 'white', padding: '1rem', borderRadius: '8px', border: 'none', cursor: 'pointer', fontWeight: '500', flex: 2, opacity: loading ? 0.7 : 1 }}>
                {loading ? 'Registering...' : 'Register Member'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
