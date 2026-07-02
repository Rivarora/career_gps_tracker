import React, { useEffect, useState } from 'react';
import axios from '../services/api';
import toast from 'react-hot-toast';
import { Plus, Trash2, FolderGit2, ExternalLink } from 'lucide-react';

const ProjectsPage: React.FC = () => {
  const [projects, setProjects] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    project_name: '',
    description: '',
    technologies: '',
    github_link: '',
    live_link: ''
  });

  useEffect(() => { fetchProjects(); }, []);

  const fetchProjects = async () => {
    try {
      const res = await axios.get('/projects');
      setProjects(res.data);
    } catch { toast.error('Failed to load projects.'); }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post('/projects', {
        ...form,
        technologies: form.technologies.split(',').map(t => t.trim()).filter(Boolean)
      });
      toast.success('Project added!');
      setForm({ project_name: '', description: '', technologies: '', github_link: '', live_link: '' });
      setShowForm(false);
      fetchProjects();
    } catch { toast.error('Failed to add project.'); }
    finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      await axios.delete(`/projects/${id}`);
      toast.success('Project deleted.');
      fetchProjects();
    } catch { toast.error('Failed to delete.'); }
  };

  return (
    <div className="p-8 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Projects</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
            Add your projects to boost your career readiness score
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)}
          className="btn-primary flex items-center gap-2">
          <Plus size={18} /> Add Project
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            New Project
          </h2>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">Project Name *</label>
                <input value={form.project_name}
                  onChange={e => setForm(p => ({ ...p, project_name: e.target.value }))}
                  className="input-field" placeholder="e.g. E-commerce Website" required />
              </div>
              <div>
                <label className="label">Technologies (comma separated)</label>
                <input value={form.technologies}
                  onChange={e => setForm(p => ({ ...p, technologies: e.target.value }))}
                  className="input-field" placeholder="React, Node.js, MySQL" />
              </div>
            </div>
            <div>
              <label className="label">Description</label>
              <textarea value={form.description}
                onChange={e => setForm(p => ({ ...p, description: e.target.value }))}
                className="input-field h-24 resize-none"
                placeholder="Describe what this project does..." />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="label">GitHub Link</label>
                <input value={form.github_link}
                  onChange={e => setForm(p => ({ ...p, github_link: e.target.value }))}
                  className="input-field" placeholder="https://github.com/..." />
              </div>
              <div>
                <label className="label">Live Link</label>
                <input value={form.live_link}
                  onChange={e => setForm(p => ({ ...p, live_link: e.target.value }))}
                  className="input-field" placeholder="https://yourproject.com" />
              </div>
            </div>
            <div className="flex gap-3">
              <button type="submit" disabled={loading} className="btn-primary disabled:opacity-50">
                {loading ? 'Saving...' : 'Save Project'}
              </button>
              <button type="button" onClick={() => setShowForm(false)} className="btn-secondary">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Projects List */}
      {projects.length === 0 ? (
        <div className="card text-center py-12">
          <FolderGit2 size={48} className="text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 dark:text-gray-400 font-medium">No projects added yet</p>
          <p className="text-sm text-gray-400 mt-1">
            Add at least 2 projects to improve your readiness score
          </p>
          <button onClick={() => setShowForm(true)} className="btn-primary mt-4">
            Add Your First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {projects.map(project => (
            <div key={project.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg">
                    <FolderGit2 size={20} className="text-blue-600" />
                  </div>
                  <h3 className="font-semibold text-gray-900 dark:text-white">
                    {project.project_name}
                  </h3>
                </div>
                <button onClick={() => handleDelete(project.id)}
                  className="text-gray-400 hover:text-red-500 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>

              {project.description && (
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                  {project.description}
                </p>
              )}

              {project.technologies?.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {project.technologies.map((tech: string) => (
                    <span key={tech}
                      className="bg-purple-100 dark:bg-purple-900/30 text-purple-700
                                 dark:text-purple-400 px-2 py-0.5 rounded text-xs font-medium">
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex gap-3 mt-2">
                {project.github_link && (
                  <a href={project.github_link} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-blue-600 hover:underline">
                    <ExternalLink size={12} /> GitHub
                  </a>
                )}
                {project.live_link && (
                  <a href={project.live_link} target="_blank" rel="noreferrer"
                    className="flex items-center gap-1 text-xs text-green-600 hover:underline">
                    <ExternalLink size={12} /> Live Demo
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

export default ProjectsPage;