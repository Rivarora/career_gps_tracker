import React, { useEffect, useState } from 'react';
import { skillsAPI } from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2 } from 'lucide-react';

const SkillsPage: React.FC = () => {
  const [skills, setSkills] = useState<any[]>([]);
  const [form, setForm] = useState({ skill_name: '', proficiency_level: 'beginner', category: 'general' });
  const [loading, setLoading] = useState(false);

  useEffect(() => { fetchSkills(); }, []);

  const fetchSkills = async () => {
    try {
      const res = await skillsAPI.getAll();
      setSkills(res.data);
    } catch { toast.error('Failed to load skills.'); }
  };

  const addSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await skillsAPI.add(form);
      toast.success('Skill added!');
      setForm({ skill_name: '', proficiency_level: 'beginner', category: 'general' });
      fetchSkills();
    } catch (err: any) {
      toast.error(err.response?.data?.error || 'Failed to add skill.');
    } finally { setLoading(false); }
  };

  const deleteSkill = async (id: string) => {
    try {
      await skillsAPI.delete(id);
      toast.success('Skill removed.');
      fetchSkills();
    } catch { toast.error('Failed to delete.'); }
  };

  const levelColor: Record<string, string> = {
    beginner: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300',
    intermediate: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400',
    advanced: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    expert: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
  };

  return (
    <div className="p-8 space-y-6">
      <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Skills ({skills.length})</h1>

      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Add a Skill</h2>
        <form onSubmit={addSkill} className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <input value={form.skill_name} onChange={e => setForm(p => ({ ...p, skill_name: e.target.value }))}
              className="input-field" placeholder="Skill name (e.g. React)" required />
          </div>
          <select value={form.proficiency_level} onChange={e => setForm(p => ({ ...p, proficiency_level: e.target.value }))} className="input-field">
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
            <option value="expert">Expert</option>
          </select>
          <button type="submit" disabled={loading} className="btn-primary flex items-center justify-center gap-2 disabled:opacity-50">
            <Plus size={18} /> Add
          </button>
        </form>
      </div>

      <div className="card">
        <div className="flex flex-wrap gap-3">
          {skills.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-sm">No skills added yet. Add your first skill above.</p>
          ) : (
            skills.map(skill => (
              <div key={skill.id} className="flex items-center gap-2 bg-white dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-lg px-3 py-2 group">
                <span className="text-sm font-medium text-gray-900 dark:text-white">{skill.skill_name}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full ${levelColor[skill.proficiency_level] || levelColor.beginner}`}>
                  {skill.proficiency_level}
                </span>
                <button onClick={() => deleteSkill(skill.id)}
                  className="ml-1 text-gray-400 hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100">
                  <Trash2 size={14} />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default SkillsPage;