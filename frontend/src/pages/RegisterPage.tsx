import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Rocket } from 'lucide-react';

interface Props { onRegister: () => void; }

const RegisterPage: React.FC<Props> = ({ onRegister }) => {
  const [form, setForm] = useState({
    name: '', email: '', password: '', college: '', branch: '',
    graduation_year: '', cgpa: '', target_company: 'Google', target_role: 'Software Engineer'
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await authAPI.register(form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      toast.success('Account created! Welcome to Career GPS 🚀');
      onRegister();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg p-8">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Rocket className="text-blue-600" size={28} />
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create your account</h1>
          </div>
          <p className="text-gray-500 dark:text-gray-400 text-sm">Start your career journey today</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} className="input-field" placeholder="Riva Sharma" required />
            </div>
            <div>
              <label className="label">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input-field" placeholder="you@chitkara.edu.in" required />
            </div>
          </div>
          <div>
            <label className="label">Password (min 6 characters)</label>
            <input name="password" type="password" value={form.password} onChange={handleChange} className="input-field" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">College</label>
              <input name="college" value={form.college} onChange={handleChange} className="input-field" placeholder="Chitkara University" />
            </div>
            <div>
              <label className="label">Branch</label>
              <input name="branch" value={form.branch} onChange={handleChange} className="input-field" placeholder="Computer Science" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Graduation Year</label>
              <input name="graduation_year" type="number" value={form.graduation_year} onChange={handleChange} className="input-field" placeholder="2026" />
            </div>
            <div>
              <label className="label">CGPA</label>
              <input name="cgpa" type="number" step="0.01" value={form.cgpa} onChange={handleChange} className="input-field" placeholder="8.5" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Dream Company</label>
              <select name="target_company" value={form.target_company} onChange={handleChange} className="input-field">
                <option>Google</option>
                <option>Microsoft</option>
                <option>Amazon</option>
                <option>Adobe</option>
                <option>Atlassian</option>
              </select>
            </div>
            <div>
              <label className="label">Target Role</label>
              <input name="target_role" value={form.target_role} onChange={handleChange} className="input-field" placeholder="Software Engineer" />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2 disabled:opacity-50">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm text-gray-600 dark:text-gray-400 mt-4">
          Already have an account?{' '}
          <Link to="/login" className="text-blue-600 hover:underline font-medium">Sign in</Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;