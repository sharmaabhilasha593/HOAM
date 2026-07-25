import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Building2, UserPlus, CheckCircle2 } from 'lucide-react';

const initialForm = { name: '', email: '', password: '', phone: '', role: 'student', regNo: '', branch: '', semester: '' };

const Register = () => {
  const { register, loading } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await register(form);
      setSuccess(true);
      setTimeout(() => navigate('/login'), 1200);
    } catch (err) {
      setError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="auth-shell">
      <div className="auth-card" style={{ maxWidth: 500 }}>
        <div className="auth-brand">
          <div className="auth-brand-logo">
            <Building2 size={24} />
          </div>
          <div>
            <div className="auth-eyebrow">Student Registration</div>
            <h2 className="auth-title" style={{ margin: 0 }}>Create Account</h2>
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ marginTop: 20 }}>
          <div className="field">
            <label htmlFor="name">Full Name <span className="required-star">*</span></label>
            <input id="name" name="name" required placeholder="e.g. Rahul Sharma" value={form.name} onChange={handleChange} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field">
              <label htmlFor="email">Email <span className="required-star">*</span></label>
              <input id="email" name="email" type="email" required placeholder="student@edu.in" value={form.email} onChange={handleChange} />
            </div>

            <div className="field">
              <label htmlFor="phone">Phone Number <span className="required-star">*</span></label>
              <input
                id="phone"
                name="phone"
                type="tel"
                pattern="[0-9]{10}"
                required
                placeholder="10-digit phone"
                value={form.phone}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="field">
            <label htmlFor="password">Password <span className="required-star">*</span></label>
            <input id="password" name="password" type="password" required minLength={6} placeholder="Min 6 characters" value={form.password} onChange={handleChange} />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div className="field">
              <label htmlFor="regNo">Reg Number <span className="required-star">*</span></label>
              <input id="regNo" name="regNo" required placeholder="e.g. 2024501" value={form.regNo} onChange={handleChange} />
            </div>

            <div className="field">
              <label htmlFor="semester">Semester <span className="required-star">*</span></label>
              <input id="semester" name="semester" type="number" min="1" max="8" required placeholder="1-8" value={form.semester} onChange={handleChange} />
            </div>
          </div>

          <div className="field">
            <label htmlFor="branch">Academic Branch <span className="required-star">*</span></label>
            <input id="branch" name="branch" required placeholder="e.g. Computer Science & Engineering" value={form.branch} onChange={handleChange} />
          </div>

          {error && <div className="error-text" style={{ marginBottom: 16 }}>{error}</div>}
          {success && (
            <div style={{ color: 'var(--success-text)', backgroundColor: 'var(--success-bg)', padding: 10, borderRadius: 'var(--radius-md)', marginBottom: 16, fontSize: 13, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={16} /> Account registered! Redirecting to sign in...
            </div>
          )}

          <button className="btn btn-primary btn-block btn-lg" type="submit" disabled={loading || success}>
            <UserPlus size={18} />
            {loading ? 'Creating Account...' : 'Complete Registration'}
          </button>
        </form>

        <p className="help-text" style={{ marginTop: 20, textAlign: 'center' }}>
          Already have an account? <Link to="/login" style={{ fontWeight: 600, color: 'var(--primary)' }}>Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;