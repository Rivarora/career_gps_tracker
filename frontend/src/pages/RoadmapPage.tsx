import React, { useState } from 'react';
import { aiAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Map, ChevronDown, ChevronUp } from 'lucide-react';

const companies = ['Google', 'Microsoft', 'Amazon', 'Adobe', 'Atlassian'];

const RoadmapPage: React.FC = () => {
  const [company, setCompany] = useState('Google');
  const [loading, setLoading] = useState(false);
  const [roadmap, setRoadmap] = useState<any>(null);
  const [expandedMonth, setExpandedMonth] = useState<number | null>(0);

  const generate = async () => {
    setLoading(true);
    try {
      const res = await aiAPI.generateRoadmap({ target_company: company });
      setRoadmap(res.data.roadmap);
      toast.success('Roadmap generated!');
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to generate roadmap.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">AI Career Roadmap Generator</h1>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Generate Your Personalized Roadmap</h2>
        <div className="flex gap-4 items-end">
          <div className="flex-1">
            <label className="label">Select Target Company</label>
            <select value={company} onChange={e => setCompany(e.target.value)} className="input-field">
              {companies.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <button onClick={generate} disabled={loading} className="btn-primary h-10 px-6 disabled:opacity-50">
            {loading ? 'Generating...' : 'Generate Roadmap'}
          </button>
        </div>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
          This uses Gemini AI to create a personalized 6-month plan based on your profile.
        </p>
      </div>

      {loading && (
        <div className="card text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">AI is crafting your personalized roadmap...</p>
          <p className="text-sm text-gray-400 mt-1">This may take 15-30 seconds</p>
        </div>
      )}

      {roadmap && !loading && (
        <div className="space-y-4">
          <div className="card bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-800">
            <h2 className="text-lg font-semibold text-blue-900 dark:text-blue-300">
              6-Month Roadmap for {roadmap.target_company}
            </h2>
            <p className="text-blue-700 dark:text-blue-400 text-sm mt-1">
              Estimated preparation time: {roadmap.estimated_prep_time}
            </p>
          </div>

          {roadmap.monthly_plan?.map((month: any, i: number) => (
            <div key={i} className="card">
              <button
                onClick={() => setExpandedMonth(expandedMonth === i ? null : i)}
                className="w-full flex items-center justify-between"
              >
                <div className="text-left">
                  <span className="text-sm text-blue-600 font-medium">Month {month.month}</span>
                  <h3 className="text-base font-semibold text-gray-900 dark:text-white">{month.title}</h3>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{month.focus}</p>
                </div>
                {expandedMonth === i ? <ChevronUp size={20} className="text-gray-400" /> : <ChevronDown size={20} className="text-gray-400" />}
              </button>

              {expandedMonth === i && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 space-y-3">
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Topics</h4>
                    <div className="flex flex-wrap gap-2">
                      {month.topics?.map((t: string) => (
                        <span key={t} className="bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 px-2 py-1 rounded text-xs">{t}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Weekly Tasks</h4>
                    <ul className="space-y-1">
                      {month.weekly_tasks?.map((task: string, j: number) => (
                        <li key={j} className="text-sm text-gray-600 dark:text-gray-400 flex gap-2">
                          <span className="text-blue-500">•</span> {task}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-3">
                    <p className="text-sm font-medium text-green-700 dark:text-green-400">🎯 Milestone: {month.milestone}</p>
                  </div>
                </div>
              )}
            </div>
          ))}

          {roadmap.technologies_to_learn?.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-3">Technologies to Learn</h2>
              <div className="flex flex-wrap gap-2">
                {roadmap.technologies_to_learn.map((tech: string) => (
                  <span key={tech} className="bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 px-3 py-1 rounded-full text-sm">{tech}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default RoadmapPage;