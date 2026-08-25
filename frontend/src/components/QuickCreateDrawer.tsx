import React, { useState, useEffect } from 'react';
import { RightDrawer } from './RightDrawer';
import { Project, User } from '../types';
import api from '../api/client';

interface QuickCreateDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  drawerType: 'task' | 'project' | 'lead';
}

export const QuickCreateDrawer: React.FC<QuickCreateDrawerProps> = ({
  isOpen,
  onClose,
  drawerType,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [projectId, setProjectId] = useState<string>('');
  const [clientId, setClientId] = useState<string>('');
  const [budget, setBudget] = useState('1000');

  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const loadDropdowns = async () => {
      try {
        const [projRes, userRes] = await Promise.all([
          api.get('/projects/'),
          api.get('/auth/users/?role_type=CLIENT'),
        ]);
        setProjects(projRes.data.results || projRes.data);
        setClients(userRes.data.results || userRes.data);
      } catch (err) {
        console.error('Failed to load drawer dropdowns', err);
      }
    };
    loadDropdowns();
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Title is required');
      return;
    }

    setLoading(true);
    setError('');

    try {
      if (drawerType === 'task') {
        await api.post('/tasks/', {
          heading: title,
          description: description,
          priority: priority,
          due_date: dueDate || null,
          project: projectId ? parseInt(projectId) : null,
        });
      } else if (drawerType === 'project') {
        const today = new Date().toISOString().split('T')[0];
        await api.post('/projects/', {
          project_name: title,
          project_summary: description,
          start_date: today,
          deadline: dueDate || null,
          budget: parseFloat(budget) || 0,
          client: clientId ? parseInt(clientId) : null,
          status: 'in progress',
        });
      } else if (drawerType === 'lead') {
        await api.post('/crm/leads/', {
          client_name: title,
          client_email: `${title.toLowerCase().replace(/[^a-z0-9]/g, '')}@lead.com`,
          note: description,
          value: parseFloat(budget) || 0,
        });
      }

      window.dispatchEvent(new Event('refreshData'));

      setTitle('');
      setDescription('');
      setPriority('medium');
      setDueDate('');
      setProjectId('');
      setClientId('');
      setBudget('1000');
      onClose();
    } catch (err: any) {
      console.error('Failed to create item', err);
      const respData = err.response?.data;
      if (typeof respData === 'object') {
        const msg = Object.entries(respData)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ');
        setError(msg || 'Failed to save item.');
      } else {
        setError(err.response?.data?.detail || 'Failed to save item.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <RightDrawer
      isOpen={isOpen}
      onClose={onClose}
      title={`Quick Create ${drawerType.toUpperCase()}`}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="p-3 bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 rounded-lg text-xs font-semibold">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            {drawerType === 'task' ? 'Task Heading' : drawerType === 'project' ? 'Project Name' : 'Client / Lead Name'} *
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={`Enter ${drawerType} title...`}
            required
            className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Description / Details
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Enter summary or notes..."
            className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
          />
        </div>

        {/* Related Project Selector */}
        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            Related Project
          </label>
          <select
            value={projectId}
            onChange={(e) => setProjectId(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
          >
            <option value="">-- Select Related Project --</option>
            {projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.project_name}
              </option>
            ))}
          </select>
        </div>

        {drawerType === 'task' && (
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Priority
            </label>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>
        )}

        {drawerType === 'project' && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Client
              </label>
              <select
                value={clientId}
                onChange={(e) => setClientId(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              >
                <option value="">-- Select Client --</option>
                {clients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.full_name} ({c.username})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Budget ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              />
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
            {drawerType === 'task' ? 'Due Date' : 'Target Deadline'}
          </label>
          <input
            type="date"
            value={dueDate}
            onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue cursor-pointer"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-brandblue hover:bg-blue-600 text-white font-semibold rounded-lg text-sm transition shadow-sm disabled:opacity-50 mt-2"
        >
          {loading ? 'Saving...' : `Save ${drawerType.toUpperCase()}`}
        </button>
      </form>
    </RightDrawer>
  );
};
