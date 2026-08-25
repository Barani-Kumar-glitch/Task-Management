import React, { useState, useEffect } from 'react';
import { Ticket } from '../types';
import { DataTable } from '../components/DataTable';
import { CrudModal } from '../components/CrudModal';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export const TicketsPage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role_type === 'ADMIN' || user?.is_superuser;

  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState<Ticket | null>(null);

  // Form State
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [status, setStatus] = useState('open');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchTickets = async () => {
    try {
      const res = await api.get('/support/tickets/');
      setTickets(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to fetch tickets', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();

    const handleRefresh = () => fetchTickets();
    window.addEventListener('refreshData', handleRefresh);
    return () => window.removeEventListener('refreshData', handleRefresh);
  }, []);

  const openCreateModal = () => {
    setError('');
    setEditingTicket(null);
    setSubject('');
    setDescription('');
    setPriority('medium');
    setStatus('open');
    setModalOpen(true);
  };

  const openEditModal = (t: Ticket) => {
    setError('');
    setEditingTicket(t);
    setSubject(t.subject);
    setDescription(t.description);
    setPriority(t.priority);
    setStatus(t.status);
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this support ticket?')) return;
    try {
      await api.delete(`/support/tickets/${id}/`);
      fetchTickets();
    } catch (err) {
      alert('Failed to delete ticket.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const num = `TCK-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = {
      ticket_number: editingTicket ? editingTicket.ticket_number : num,
      subject,
      description,
      priority,
      status,
    };

    try {
      if (editingTicket) {
        await api.patch(`/support/tickets/${editingTicket.id}/`, payload);
      } else {
        await api.post('/support/tickets/', payload);
      }
      setModalOpen(false);
      fetchTickets();
    } catch (err: any) {
      const respData = err.response?.data;
      if (typeof respData === 'object') {
        const msg = Object.entries(respData)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ');
        setError(msg || 'Failed to save ticket.');
      } else {
        setError(err.response?.data?.detail || 'Failed to save ticket.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusQuickChange = async (ticketId: number, newStatus: string) => {
    try {
      await api.patch(`/support/tickets/${ticketId}/`, { status: newStatus });
      fetchTickets();
    } catch (err) {
      alert('Failed to update ticket status.');
    }
  };

  const columns = [
    {
      header: 'Ticket #',
      accessor: (t: Ticket) => (
        <span className="font-bold text-brandblue">#{t.ticket_number}</span>
      ),
    },
    {
      header: 'Subject',
      accessor: (t: Ticket) => (
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">{t.subject}</p>
          <p className="text-xs text-gray-400 line-clamp-1">{t.description}</p>
        </div>
      ),
    },
    {
      header: 'Requester',
      accessor: (t: Ticket) => t.user_details?.full_name || 'Client',
    },
    {
      header: 'Priority',
      accessor: (t: Ticket) => (
        <span
          className={`px-2 py-0.5 rounded text-xs font-bold uppercase ${
            t.priority === 'urgent' || t.priority === 'high'
              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
          }`}
        >
          {t.priority}
        </span>
      ),
    },
    {
      header: 'Status',
      accessor: (t: Ticket) => (
        <select
          value={t.status}
          onChange={(e) => handleStatusQuickChange(t.id, e.target.value)}
          className="px-2 py-1 rounded-lg text-xs font-semibold uppercase bg-gray-100 dark:bg-darkborder border border-gray-200 dark:border-darkborder text-gray-800 dark:text-gray-200 outline-none"
        >
          <option value="open">Open</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      ),
    },
    {
      header: 'Actions',
      accessor: (t: Ticket) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => openEditModal(t)}
            className="p-1.5 text-gray-500 hover:text-brandblue hover:bg-blue-50 dark:hover:bg-darkborder rounded-lg transition"
            title="Edit Ticket"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          {isAdmin && (
            <button
              onClick={() => handleDelete(t.id)}
              className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-darkborder rounded-lg transition"
              title="Delete Ticket"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Support Desk & Tickets
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Client issue tracking and agent support response desk
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-brandblue hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>New Support Ticket</span>
        </button>
      </div>

      <DataTable columns={columns} data={tickets} loading={loading} />

      {/* CRUD Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTicket ? 'Edit Support Ticket' : 'Create Support Ticket'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Ticket Subject *
            </label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g. Issue with API integration..."
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Detailed Description *
            </label>
            <textarea
              rows={4}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue or assistance needed..."
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Priority Level
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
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
                <option value="open">Open</option>
                <option value="pending">Pending</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-brandblue hover:bg-blue-600 text-white font-semibold rounded-lg text-sm transition shadow-sm disabled:opacity-50 mt-2"
          >
            {submitting ? 'Saving...' : editingTicket ? 'Update Ticket' : 'Submit Ticket'}
          </button>
        </form>
      </CrudModal>
    </div>
  );
};
