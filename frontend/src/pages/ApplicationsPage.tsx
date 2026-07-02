import React, { useEffect, useState } from 'react';
import { applicationsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

const statuses = ['applied', 'oa_cleared', 'interview_scheduled', 'rejected', 'offer_received'];
const statusLabels: Record<string, string> = {
  applied: 'Applied', oa_cleared: 'OA Cleared',
  interview_scheduled: 'Interview', rejected: 'Rejected', offer_received: 'Offer!'
};
const statusColors: Record<string, string> = {
  applied: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  oa_cleared: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
  interview_scheduled: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400',
  offer_received: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
};

const ApplicationsPage: React.FC = () => {
  const [apps, setApps] = useState<any[]>([]);
  const [form, setForm] = useState({ company_name: '', role: '', status: 'applied' });
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchApps(); }, []);

  const fetchApps = async () => {
    try {
      const res = await applicationsAPI.getAll();
      setApps(res.data);
    } catch { toast.error('Failed to load applications.'); }
  };

  const addApp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await applicationsAPI.add(form);
      toast.success('Application tracked!');
      setForm({ company_name: '', role: '', status: 'applied' });
      setShowForm(false);
      fetchApps();
    } catch { toast.error('Failed to add.'); }
    finally { setLoading(false); }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await applicationsAPI.update(id, { status });
      toast.success('Status updated!');
      fetchApps();
    } catch { toast.error('Update failed.'); }
  };

  const deleteApp = async (id: string) => {
    try {
      await applicationsAPI.delete(id);
      toast.success('Deleted.');
      fetchApps();
    } catch { toast.error('Delete failed.'); }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Placement Tracker</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Application
        </button>
      </div>

      {showForm && (
        <div className="card">
          <form onSubmit={addApp} className="grid grid-cols-1 md:grid-cols-4 gap-3">
            <input value={form.company_name} onChange={e => setForm(p => ({ ...p, company_name: e.target.value }))}
              className="input-field" placeholder="Company name" required />
            <input value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
              className="input-field" placeholder="Role (e.g. SDE)" />
            <select value={form.status} onChange={e => setForm(p => ({ ...p, status: e.target.value }))} className="input-field">
              {statuses.map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}
            </select>
            <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">Add</button>
          </form>
        </div>
      )}

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50">
              <tr>
                <th className="text-left px-6 py-3 text-gray-600 dark:text-gray-400 font-medium">Company</th>
                <th className="text-left px-6 py-3 text-gray-600 dark:text-gray-400 font-medium">Role</th>
                <th className="text-left px-6 py-3 text-gray-600 dark:text-gray-400 font-medium">Date</th>
                <th className="text-left px-6 py-3 text-gray-600 dark:text-gray-400 font-medium">Status</th>
                <th className="px-6 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {apps.length === 0 ? (
                <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500 dark:text-gray-400">No applications tracked yet.</td></tr>
              ) : (
                apps.map(app => (
                  <tr key={app.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition-colors">
                    <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{app.company_name}</td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">{app.role || '—'}</td>
                    <td className="px-6 py-4 text-gray-600 dark:text-gray-400">
                      {new Date(app.applied_date).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <select
                        value={app.status}
                        onChange={e => updateStatus(app.id, e.target.value)}
                        className={`text-xs font-medium px-2 py-1 rounded-full border-0 cursor-pointer ${statusColors[app.status] || ''}`}
                      >
                        {statuses.map(s => <option key={s} value={s}>{statusLabels[s]}</option>)}
                      </select>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => deleteApp(app.id)} className="text-gray-400 hover:text-red-500 transition-colors">
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default ApplicationsPage;