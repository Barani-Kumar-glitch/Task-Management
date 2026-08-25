import React, { useState, useEffect } from 'react';
import { Project, User } from '../types';
import { DataTable } from '../components/DataTable';
import { CrudModal } from '../components/CrudModal';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { FolderKanban, Plus, Edit2, Trash2 } from 'lucide-react';

export const ProjectsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role_type === 'ADMIN' || user?.is_superuser;

  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [summary, setSummary] = useState('');
  const [startDate, setStartDate] = useState('');
  const [deadline, setDeadline] = useState('');
  const [budget, setBudget] = useState('0');
  const [status, setStatus] = useState('in progress');
  const [clientId, setClientId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchProjects = async () => {
    try {
      const res = await api.get('/projects/');
      setProjects(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to fetch projects', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchClients = async () => {
    try {
      const res = await api.get('/auth/users/?role_type=CLIENT');
      setClients(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to fetch clients', err);
    }
  };

  useEffect(() => {
    fetchProjects();
    fetchClients();

    const handleRefresh = () => fetchProjects();
    window.addEventListener('refreshData', handleRefresh);
    return () => window.removeEventListener('refreshData', handleRefresh);
  }, []);

  const openCreateModal = () => {
    setError('');
    setEditingProject(null);
    setName('');
    setSummary('');
    setStartDate(new Date().toISOString().split('T')[0]);
    setDeadline('');
    setBudget('0');
    setStatus('in progress');
    setClientId('');
    setModalOpen(true);
  };

  const openEditModal = (p: Project) => {
    setError('');
    setEditingProject(p);
    setName(p.project_name);
    setSummary(p.project_summary || '');
    setStartDate(p.start_date);
    setDeadline(p.deadline || '');
    setBudget(String(p.budget));
    setStatus(p.status);
    setClientId(p.client ? String(p.client) : '');
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this project?')) return;
    try {
      await api.delete(`/projects/${id}/`);
      fetchProjects();
    } catch (err) {
      alert('Failed to delete project.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const payload = {
      project_name: name,
      project_summary: summary,
      start_date: startDate,
      deadline: deadline || null,
      budget: parseFloat(budget) || 0,
      status: status,
      client: clientId ? parseInt(clientId) : null,
    };

    try {
      if (editingProject) {
        await api.patch(`/projects/${editingProject.id}/`, payload);
      } else {
        await api.post('/projects/', payload);
      }
      setModalOpen(false);
      fetchProjects();
    } catch (err: any) {
      const respData = err.response?.data;
      if (typeof respData === 'object') {
        const msg = Object.entries(respData)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ');
        setError(msg || 'Failed to save project.');
      } else {
        setError(err.response?.data?.detail || 'Failed to save project.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Project Name',
      accessor: (p: Project) => (
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-blue-100 dark:bg-blue-900/40 text-brandblue flex items-center justify-center font-bold">
            <FolderKanban className="w-4 h-4" />
          </div>
          <div>
            <p className="font-semibold text-gray-900 dark:text-white">{p.project_name}</p>
            <p className="text-xs text-gray-400">{p.client_details?.full_name || 'No Client'}</p>
          </div>
        </div>
      ),
    },
    {
      header: 'Start Date',
      accessor: (p: Project) => p.start_date,
    },
    {
      header: 'Deadline',
      accessor: (p: Project) => p.deadline || 'N/A',
    },
    {
      header: 'Budget',
      accessor: (p: Project) => `${p.currency_code} ${p.budget}`,
    },
    {
      header: 'Status',
      accessor: (p: Project) => (
        <span className="px-2.5 py-1 rounded-full text-xs font-semibold uppercase bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-400">
          {p.status}
        </span>
      ),
    },
    ...(isAdmin
      ? [
          {
            header: 'Actions',
            accessor: (p: Project) => (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => openEditModal(p)}
                  className="p-1.5 text-gray-500 hover:text-brandblue hover:bg-blue-50 dark:hover:bg-darkborder rounded-lg transition"
                  title="Edit Project"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(p.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-darkborder rounded-lg transition"
                  title="Delete Project"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Projects
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage active client and internal projects
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="flex items-center space-x-2 bg-brandblue hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Project</span>
          </button>
        )}
      </div>

      <DataTable columns={columns} data={projects} loading={loading} />

      {/* CRUD Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingProject ? 'Edit Project' : 'Create New Project'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Project Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Summary / Notes
            </label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Start Date *
              </label>
              <input
                type="date"
                required
                value={startDate}
                onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Deadline
              </label>
              <input
                type="date"
                value={deadline}
                onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
                onChange={(e) => setDeadline(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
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
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              >
                <option value="in progress">In Progress</option>
                <option value="on hold">On Hold</option>
                <option value="not started">Not Started</option>
                <option value="canceled">Canceled</option>
                <option value="finished">Finished</option>
              </select>
            </div>
          </div>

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

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-brandblue hover:bg-blue-600 text-white font-semibold rounded-lg text-sm transition shadow-sm disabled:opacity-50 mt-2"
          >
            {submitting ? 'Saving...' : editingProject ? 'Update Project' : 'Create Project'}
          </button>
        </form>
      </CrudModal>
    </div>
  );
};
