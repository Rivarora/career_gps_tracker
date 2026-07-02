import React, { useState } from 'react';
import { aiAPI } from '../services/api';
import toast from 'react-hot-toast';
import { GitBranch, CheckCircle, XCircle } from 'lucide-react';

const companies = ['Google', 'Microsoft', 'Amazon', 'Adobe', 'Atlassian'];

const GapAnalysisPage: React.FC = () => {
  const [company, setCompany] = useState('Google');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const analyze = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.gapAnalysis({ company_name: company });
      setResult(res.data);
      toast.success('Gap analysis complete!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Analysis failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Gap Analysis</h1>

      <div className="card">
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="label">Compare your profile with</label>
            <select value={company} onChange={e => setCompany(e.target.value)} className="input-field">
              {companies.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button onClick={analyze} disabled={loading} className="btn-primary h-10 px-6 disabled:opacity-50">
            {loading ? 'Analyzing...' : 'Run Analysis'}
          </button>
        </div>
      </div>

      {result && (
        <div className="space-y-4">
          <div className="card">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Readiness for {result.company}
            </h2>
            <div className="flex items-center gap-4">
              <div className={`text-4xl font-bold ${result.readiness_estimate >= 70 ? 'text-green-600' : result.readiness_estimate >= 40 ? 'text-yellow-600' : 'text-red-500'}`}>
                {result.readiness_estimate}%
              </div>
              <div className="flex-1">
                <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                  <div className="bg-blue-500 rounded-full h-4 transition-all duration-700"
                    style={{ width: `${result.readiness_estimate}%` }} />
                </div>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                  Min projects required: {result.min_projects} | Difficulty: {result.difficulty}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="card">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <CheckCircle size={18} className="text-green-500" /> Your Skills ({result.user_skills?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.user_skills?.length === 0 ? (
                  <p className="text-sm text-gray-500">No skills added yet. Go to Skills page to add them.</p>
                ) : (
                  result.user_skills?.map((s: string) => (
                    <span key={s} className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 px-2 py-1 rounded text-xs">{s}</span>
                  ))
                )}
              </div>
            </div>
            <div className="card">
              <h3 className="font-semibold text-gray-900 dark:text-white mb-3 flex items-center gap-2">
                <XCircle size={18} className="text-red-500" /> Missing Skills ({result.missing_skills?.length || 0})
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.missing_skills?.length === 0 ? (
                  <p className="text-sm text-green-600">Great! You have all required skills!</p>
                ) : (
                  result.missing_skills?.map((s: string) => (
                    <span key={s} className="bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 px-2 py-1 rounded text-xs">{s}</span>
                  ))
                )}
              </div>
            </div>
          </div>

          <div className="card">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-3">Required Core Subjects</h3>
            <div className="flex flex-wrap gap-2">
              {result.required_subjects?.map((s: string) => (
                <span key={s} className="bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 px-3 py-1 rounded-full text-sm">{s}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GapAnalysisPage;