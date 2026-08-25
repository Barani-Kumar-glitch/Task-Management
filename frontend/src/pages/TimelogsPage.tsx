import React, { useState, useEffect } from 'react';
import { TimeLog, Project, Task } from '../types';
import { DataTable } from '../components/DataTable';
import { CrudModal } from '../components/CrudModal';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { Plus, Trash2 } from 'lucide-react';

export const TimelogsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role_type === 'ADMIN' || user?.is_superuser;

  const [logs, setLogs] = useState<TimeLog[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [memo, setMemo] = useState('');
  const [projectId, setProjectId] = useState<string>('');
  const [taskId, setTaskId] = useState<string>('');
  const [hours, setHours] = useState('1.0');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchLogs = async () => {
    try {
      const [logRes, projRes, taskRes] = await Promise.all([
        api.get('/timelogs/'),
        api.get('/projects/'),
        api.get('/tasks/'),
      ]);
      setLogs(logRes.data.results || logRes.data);
      setProjects(projRes.data.results || projRes.data);
      setTasks(taskRes.data.results || taskRes.data);
    } catch (err) {
      console.error('Failed to fetch timelogs', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLogs();

    const handleRefresh = () => fetchLogs();
    window.addEventListener('refreshData', handleRefresh);
    return () => window.removeEventListener('refreshData', handleRefresh);
  }, []);

  const openCreateModal = () => {
    setError('');
    setMemo('');
    setProjectId('');
    setTaskId('');
    setHours('1.0');
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this time log?')) return;
    try {
      await api.delete(`/timelogs/${id}/`);
      fetchLogs();
    } catch (err) {
      alert('Failed to delete time log.');
    }
  };

  const handleSubmitManualLog = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const now = new Date();
    const parsedHours = parseFloat(hours) || 1.0;
    const startTime = new Date(now.getTime() - parsedHours * 3600 * 1000).toISOString();

    const payload: any = {
      memo: memo || 'Manual Time Log',
      start_time: startTime,
      end_time: now.toISOString(),
      total_hours: parsedHours,
      total_minutes: Math.round(parsedHours * 60),
    };
    if (projectId) payload.project = parseInt(projectId);
    if (taskId) payload.task = parseInt(taskId);

    try {
      await api.post('/timelogs/', payload);
      setModalOpen(false);
      fetchLogs();
    } catch (err: any) {
      console.error('Failed to log time', err);
      const respData = err.response?.data;
      if (typeof respData === 'object') {
        const msg = Object.entries(respData)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ');
        setError(msg || 'Failed to log time.');
      } else {
        setError(err.response?.data?.detail || 'Failed to log time.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Member',
      accessor: (t: TimeLog) => t.user_details?.full_name || 'System User',
    },
    {
      header: 'Task / Memo',
      accessor: (t: TimeLog) => t.task_details?.heading || t.memo || 'General Work',
    },
    {
      header: 'Start Time',
      accessor: (t: TimeLog) => new Date(t.start_time).toLocaleString(),
    },
    {
      header: 'End Time',
      accessor: (t: TimeLog) => (t.end_time ? new Date(t.end_time).toLocaleString() : 'Running...'),
    },
    {
      header: 'Logged Hours',
      accessor: (t: TimeLog) => `${t.total_hours} hrs`,
    },
    ...(isAdmin
      ? [
          {
            header: 'Actions',
            accessor: (t: TimeLog) => (
              <button
                onClick={() => handleDelete(t.id)}
                className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-darkborder rounded-lg transition"
                title="Delete Time Log"
              >
                <Trash2 className="w-4 h-4" />
              </button>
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
            Time Logs
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track employee work hours and billable timesheets
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={openCreateModal}
            className="flex items-center space-x-2 bg-brandblue hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Log Time Manually</span>
          </button>
        </div>
      </div>

      <DataTable columns={columns} data={logs} loading={loading} />

      {/* Manual Time Log Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Work Hours Manually"
      >
        <form onSubmit={handleSubmitManualLog} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Work Description / Memo *
            </label>
            <input
              type="text"
              required
              value={memo}
              onChange={(e) => setMemo(e.target.value)}
              placeholder="e.g. Backend REST API optimization..."
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Project
              </label>
              <select
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              >
                <option value="">-- Select Project --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.project_name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Related Task
              </label>
              <select
                value={taskId}
                onChange={(e) => setTaskId(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              >
                <option value="">-- Select Task --</option>
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.heading}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Logged Hours (Decimal format, e.g. 2.5) *
            </label>
            <input
              type="number"
              step="0.1"
              required
              min="0.1"
              value={hours}
              onChange={(e) => setHours(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-brandblue hover:bg-blue-600 text-white font-semibold rounded-lg text-sm transition shadow-sm disabled:opacity-50 mt-2"
          >
            {submitting ? 'Saving...' : 'Save Time Log'}
          </button>
        </form>
      </CrudModal>
    </div>
  );
};
