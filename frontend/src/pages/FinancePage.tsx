import React, { useState, useEffect } from 'react';
import { Invoice, Project, User } from '../types';
import { DataTable } from '../components/DataTable';
import { CrudModal } from '../components/CrudModal';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export const FinancePage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role_type === 'ADMIN' || user?.is_superuser;

  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  // Form State
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [issueDate, setIssueDate] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [total, setTotal] = useState('0.00');
  const [status, setStatus] = useState('unpaid');
  const [projectId, setProjectId] = useState<string>('');
  const [clientId, setClientId] = useState<string>('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchFinanceData = async () => {
    try {
      const [invRes, projRes, userRes] = await Promise.all([
        api.get('/finance/invoices/'),
        api.get('/projects/'),
        api.get('/auth/users/?role_type=CLIENT'),
      ]);
      setInvoices(invRes.data.results || invRes.data);
      setProjects(projRes.data.results || projRes.data);
      setClients(userRes.data.results || userRes.data);
    } catch (err) {
      console.error('Failed to fetch finance data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();

    const handleRefresh = () => fetchFinanceData();
    window.addEventListener('refreshData', handleRefresh);
    return () => window.removeEventListener('refreshData', handleRefresh);
  }, []);

  const openCreateModal = () => {
    setError('');
    setEditingInvoice(null);
    const num = `INV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`;
    const today = new Date().toISOString().split('T')[0];
    const due = new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().split('T')[0];

    setInvoiceNumber(num);
    setIssueDate(today);
    setDueDate(due);
    setTotal('1000.00');
    setStatus('unpaid');
    setProjectId('');
    setClientId('');
    setModalOpen(true);
  };

  const openEditModal = (inv: Invoice) => {
    setError('');
    setEditingInvoice(inv);
    setInvoiceNumber(inv.invoice_number);
    setIssueDate(inv.issue_date);
    setDueDate(inv.due_date);
    setTotal(String(inv.total));
    setStatus(inv.status);
    setProjectId(inv.project ? String(inv.project) : '');
    setClientId(inv.client ? String(inv.client) : '');
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this invoice?')) return;
    try {
      await api.delete(`/finance/invoices/${id}/`);
      fetchFinanceData();
    } catch (err) {
      alert('Failed to delete invoice.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const parsedTotal = parseFloat(total) || 0;
    const payload: any = {
      invoice_number: invoiceNumber,
      issue_date: issueDate,
      due_date: dueDate,
      sub_total: parsedTotal,
      total: parsedTotal,
      status: status,
      project: projectId ? parseInt(projectId) : null,
      client: clientId ? parseInt(clientId) : null,
    };

    try {
      if (editingInvoice) {
        await api.patch(`/finance/invoices/${editingInvoice.id}/`, payload);
      } else {
        await api.post('/finance/invoices/', payload);
      }
      setModalOpen(false);
      fetchFinanceData();
    } catch (err: any) {
      const respData = err.response?.data;
      if (typeof respData === 'object') {
        const msg = Object.entries(respData)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ');
        setError(msg || 'Failed to save invoice.');
      } else {
        setError(err.response?.data?.detail || 'Failed to save invoice.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Invoice #',
      accessor: (inv: Invoice) => (
        <span className="font-bold text-brandblue">#{inv.invoice_number}</span>
      ),
    },
    {
      header: 'Client',
      accessor: (inv: Invoice) => inv.client_details?.full_name || 'Direct Billing',
    },
    {
      header: 'Issue Date',
      accessor: (inv: Invoice) => inv.issue_date,
    },
    {
      header: 'Due Date',
      accessor: (inv: Invoice) => inv.due_date,
    },
    {
      header: 'Total Amount',
      accessor: (inv: Invoice) => `${inv.currency_code} ${inv.total}`,
    },
    {
      header: 'Status',
      accessor: (inv: Invoice) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
            inv.status === 'paid'
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
              : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
          }`}
        >
          {inv.status}
        </span>
      ),
    },
    ...(isAdmin
      ? [
          {
            header: 'Actions',
            accessor: (inv: Invoice) => (
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => openEditModal(inv)}
                  className="p-1.5 text-gray-500 hover:text-brandblue hover:bg-blue-50 dark:hover:bg-darkborder rounded-lg transition"
                  title="Edit Invoice"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(inv.id)}
                  className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-darkborder rounded-lg transition"
                  title="Delete Invoice"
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
            Finance & Invoicing
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Manage invoices, expenses, estimates, and payment records
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={openCreateModal}
            className="flex items-center space-x-2 bg-brandblue hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Create Invoice</span>
          </button>
        )}
      </div>

      <DataTable columns={columns} data={invoices} loading={loading} />

      {/* CRUD Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingInvoice ? 'Edit Invoice' : 'Create New Invoice'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Invoice Number *
              </label>
              <input
                type="text"
                required
                value={invoiceNumber}
                onChange={(e) => setInvoiceNumber(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Client *
              </label>
              <select
                required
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
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Issue Date *
              </label>
              <input
                type="date"
                required
                value={issueDate}
                onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Due Date *
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Total Amount ($) *
              </label>
              <input
                type="number"
                step="0.01"
                required
                value={total}
                onChange={(e) => setTotal(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Payment Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              >
                <option value="unpaid">Unpaid</option>
                <option value="paid">Paid</option>
                <option value="partial">Partial</option>
                <option value="canceled">Canceled</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Related Project
            </label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            >
              <option value="">-- No Project Linked --</option>
              {projects.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.project_name}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-brandblue hover:bg-blue-600 text-white font-semibold rounded-lg text-sm transition shadow-sm disabled:opacity-50 mt-2"
          >
            {submitting ? 'Saving...' : editingInvoice ? 'Update Invoice' : 'Create Invoice'}
          </button>
        </form>
      </CrudModal>
    </div>
  );
};
