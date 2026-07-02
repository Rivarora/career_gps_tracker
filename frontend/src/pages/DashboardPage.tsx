import React, { useEffect, useState } from 'react';
import { readinessAPI, skillsAPI, applicationsAPI } from '../services/api';
import { RadialBarChart, RadialBar, ResponsiveContainer, Tooltip } from 'recharts';
import { Zap, FolderGit2, Award, Briefcase, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';

const DashboardPage: React.FC = () => {
  const [readiness, setReadiness] = useState<any>(null);
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [readRes, appRes] = await Promise.all([
          readinessAPI.calculate(),
          applicationsAPI.getAll()
        ]);
        setReadiness(readRes.data);
        setApplications(appRes.data);
      } catch {
        toast.error('Error loading dashboard data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const scoreColor = (score: number) => {
    if (score >= 75) return 'text-green-600';
    if (score >= 50) return 'text-yellow-600';
    return 'text-red-500';
  };

  const appStats = {
    applied: applications.filter(a => a.status === 'applied').length,
    oa_cleared: applications.filter(a => a.status === 'oa_cleared').length,
    interview: applications.filter(a => a.status === 'interview_scheduled').length,
    offer: applications.filter(a => a.status === 'offer_received').length,
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const radialData = readiness ? [
    { name: 'Score', value: readiness.overall_score, fill: '#3b82f6' }
  ] : [];

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          Welcome back, {user.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          Targeting <span className="font-semibold text-blue-600">{user.target_company || 'your dream company'}</span>
        </p>
      </div>

      {/* Score cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card flex items-center gap-4">
          <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl">
            <TrendingUp className="text-blue-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Readiness Score</p>
            <p className={`text-2xl font-bold ${scoreColor(readiness?.overall_score || 0)}`}>
              {readiness?.overall_score || 0}/100
            </p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="bg-purple-100 dark:bg-purple-900/30 p-3 rounded-xl">
            <Zap className="text-purple-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Total Skills</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{readiness?.counts?.skills || 0}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-xl">
            <FolderGit2 className="text-green-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Projects</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{readiness?.counts?.projects || 0}</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="bg-amber-100 dark:bg-amber-900/30 p-3 rounded-xl">
            <Award className="text-amber-600" size={24} />
          </div>
          <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">Certifications</p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white">{readiness?.counts?.certifications || 0}</p>
          </div>
        </div>
      </div>

      {/* Score breakdown + Application tracker */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Score Breakdown</h2>
          {readiness && (
            <div className="space-y-3">
              {[
                { label: 'DSA Progress', score: readiness.breakdown.dsa_score, color: 'bg-blue-500' },
                { label: 'Projects', score: readiness.breakdown.project_score, color: 'bg-green-500' },
                { label: 'Resume Quality', score: readiness.breakdown.resume_score, color: 'bg-purple-500' },
                { label: 'Certifications', score: readiness.breakdown.certification_score, color: 'bg-amber-500' },
                { label: 'GitHub Activity', score: readiness.breakdown.github_score, color: 'bg-gray-500' },
              ].map(({ label, score, color }) => (
                <div key={label}>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600 dark:text-gray-400">{label}</span>
                    <span className="font-medium text-gray-900 dark:text-white">{score}/100</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className={`${color} rounded-full h-2 transition-all duration-700`} style={{ width: `${score}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Application Tracker</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Applied', count: appStats.applied, color: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400' },
              { label: 'OA Cleared', count: appStats.oa_cleared, color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
              { label: 'Interviews', count: appStats.interview, color: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400' },
              { label: 'Offers', count: appStats.offer, color: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' },
            ].map(({ label, count, color }) => (
              <div key={label} className={`${color} rounded-xl p-4`}>
                <p className="text-3xl font-bold">{count}</p>
                <p className="text-sm mt-1">{label}</p>
              </div>
            ))}
          </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-4 text-center">
            Total applications: <span className="font-semibold">{applications.length}</span>
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;