import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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
      setError(err.message);
    }
  };

  return (
    <div className="auth-shell">
      <div className="card auth-card">
        <div className="eyebrow">Hostel Allotment &amp; Outpass System</div>
        <h2>Create account</h2>

        <form onSubmit={handleSubmit}>
          <div className="field">
            <label htmlFor="name">Full name</label>
            <input id="name" name="name" required value={form.name} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="phone">Phone</label>
            <input
                id="phone"
                name="phone"
                type="tel"
                pattern="[0-9]{10}"
                required
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
            />
          </div>
          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" name="password" type="password" required minLength={6} value={form.password} onChange={handleChange} />
          </div>
          <div className="field">
            <label htmlFor="role">Role</label>
            <select id="role" name="role" value={form.role} onChange={handleChange}>
              <option value="student">Student</option>
              <option value="warden">Warden / Admin</option>
              <option value="guard">Guard</option>
            </select>
          </div>
          {form.role === 'student' && (
            <>
              <div className="field">
                <label htmlFor="regNo">Registration number</label>
                <input id="regNo" name="regNo" required value={form.regNo} onChange={handleChange} />
              </div>
              <div className="field">
                <label htmlFor="branch">Branch</label>
                <input id="branch" name="branch" required value={form.branch} onChange={handleChange} placeholder="e.g. Computer Science" />
              </div>
              <div className="field">
                <label htmlFor="semester">Semester</label>
                <input id="semester" name="semester" type="number" min="1" max="8" required value={form.semester} onChange={handleChange} />
              </div>
            </>
          )}

          {error && <p className="error-text">{error}</p>}
          {success && <p style={{ color: 'var(--stamp-green)', fontSize: 13 }}>Registered — redirecting to sign in…</p>}

          <button className="btn btn-primary btn-block" type="submit" disabled={loading}>
            {loading ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <p className="help-text" style={{ marginTop: 16 }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;