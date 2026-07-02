import React, { useEffect, useState } from 'react';
import axios from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, Award, ExternalLink } from 'lucide-react';

const CertificationsPage: React.FC = () => {
  const [certs, setCerts] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    cert_name: '',
    issuer: '',
    issue_date: '',
    expiry_date: '',
    credential_url: ''
  });

  useEffect(() => { fetchCerts(); }, []);

  const fetchCerts = async () => {
    try {
      const res = await axios.get('/certifications');
      setCerts(res.data);
    } catch { toast.error('Failed to load certifications.'); }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/certifications', form);
      toast.success('Certification added!');
      setForm({ cert_name: '', issuer: '', issue_date: '', expiry_date: '', credential_url: '' });
      setShowForm(false);
      fetchCerts();
    } catch { toast.error('Failed to add certification.'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/certifications/${id}`);
      toast.success('Deleted.');
      fetchCerts();
    } catch { toast.error('Failed to delete.'); }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Certifications</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Each certification adds 25 points to your readiness score
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Certification
        </button>
      </div>

      {showForm && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            New Certification
          </h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Certification Name *</label>
                <input value={form.cert_name}
                  onChange={e => setForm(p => ({ ...p, cert_name: e.target.value }))}
                  className="input-field" placeholder="e.g. AWS Cloud Practitioner" required />
              </div>
              <div>
                <label className="label">Issuer</label>
                <input value={form.issuer}
                  onChange={e => setForm(p => ({ ...p, issuer: e.target.value }))}
                  className="input-field" placeholder="e.g. Amazon Web Services" />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Issue Date</label>
                <input type="date" value={form.issue_date}
                  onChange={e => setForm(p => ({ ...p, issue_date: e.target.value }))}
                  className="input-field" />
              </div>
              <div>
                <label className="label">Expiry Date (optional)</label>
                <input type="date" value={form.expiry_date}
                  onChange={e => setForm(p => ({ ...p, expiry_date: e.target.value }))}
                  className="input-field" />
              </div>
            </div>
            <div>
              <label className="label">Credential URL</label>
              <input value={form.credential_url}
                onChange={e => setForm(p => ({ ...p, credential_url: e.target.value }))}
                className="input-field" placeholder="https://coursera.org/verify/..." />
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Certification'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {certs.length === 0 ? (
        <div className="card text-center py-12">
          <Award size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">
            No certifications added yet
          </p>
          <p className="text-sm text-gray-400 mt-1">
            Add certifications from Coursera, Udemy, AWS, Google, etc.
          </p>
          <button onClick={() => setShowForm(true)} className="btn-primary mt-4">
            Add Your First Certification
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {certs.map(cert => (
            <div key={cert.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-amber-100 dark:bg-amber-900/30 p-2 rounded-lg">
                    <Award size={20} className="text-amber-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white">
                      {cert.cert_name}
                    </h3>
                    {cert.issuer && (
                      <p className="text-sm text-gray-500 dark:text-gray-400">{cert.issuer}</p>
                    )}
                  </div>
                </div>
                <button onClick={() => handleDelete(cert.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  {cert.issue_date && (
                    <span>Issued: {new Date(cert.issue_date).toLocaleDateString()}</span>
                  )}
                  {cert.expiry_date && (
                    <span className="ml-3">
                      Expires: {new Date(cert.expiry_date).toLocaleDateString()}
                    </span>
                  )}
                </div>
                {cert.credential_url && (
                  <a href={cert.credential_url} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                    <ExternalLink size={12} /> Verify
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default CertificationsPage;