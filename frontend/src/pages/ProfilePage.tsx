import React, { useEffect, useState } from 'react';
import { authAPI } from '../services/api';
import toast from 'react-hot-toast';

const ProfilePage: React.FC = () => {
  const [form, setForm] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    authAPI.getProfile().then(res => setForm(res.data)).catch(() => toast.error('Failed to load profile.'));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm((p: any) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authAPI.updateProfile(form);
      toast.success('Profile updated!');
    } catch { toast.error('Update failed.'); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-8 max-w-2xl">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">My Profile</h1>
      <div className="card">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: 'name', label: 'Full Name', type: 'text' },
              { name: 'college', label: 'College', type: 'text' },
              { name: 'branch', label: 'Branch', type: 'text' },
              { name: 'graduation_year', label: 'Graduation Year', type: 'number' },
              { name: 'cgpa', label: 'CGPA', type: 'number' },
              { name: 'target_role', label: 'Target Role', type: 'text' },
              { name: 'github_url', label: 'GitHub URL', type: 'url' },
              { name: 'linkedin_url', label: 'LinkedIn URL', type: 'url' },
            ].map(({ name, label, type }) => (
              <div key={name}>
                <label className="label">{label}</label>
                <input name={name} type={type} value={form[name] || ''} onChange={handleChange} className="input-field" />
              </div>
            ))}
          </div>
          <div>
            <label className="label">Dream Company</label>
            <select name="target_company" value={form.target_company || 'Google'} onChange={handleChange} className="input-field">
              {['Google', 'Microsoft', 'Amazon', 'Adobe', 'Atlassian'].map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
            {loading ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default ProfilePage;