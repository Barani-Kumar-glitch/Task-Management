import React, { useState, useEffect } from 'react';
import { Lead } from '../types';
import { DataTable } from '../components/DataTable';
import { CrudModal } from '../components/CrudModal';
import api from '../api/client';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export const LeadsPage: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);

  // Form state
  const [clientName, setClientName] = useState('');
  const [clientEmail, setClientEmail] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [mobile, setMobile] = useState('');
  const [value, setValue] = useState('0');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchLeads = async () => {
    try {
      const res = await api.get('/crm/leads/');
      setLeads(res.data.results || res.data);
    } catch (err) {
      console.error('Failed to fetch leads', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();

    const handleRefresh = () => fetchLeads();
    window.addEventListener('refreshData', handleRefresh);
    return () => window.removeEventListener('refreshData', handleRefresh);
  }, []);

  const openCreateModal = () => {
    setEditingLead(null);
    setClientName('');
    setClientEmail('');
    setCompanyName('');
    setMobile('');
    setValue('0');
    setNote('');
    setModalOpen(true);
  };

  const openEditModal = (l: Lead) => {
    setEditingLead(l);
    setClientName(l.client_name);
    setClientEmail(l.client_email);
    setCompanyName(l.company_name || '');
    setMobile(l.mobile || '');
    setValue(String(l.value));
    setNote(l.note || '');
    setModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this lead?')) return;
    try {
      await api.delete(`/crm/leads/${id}/`);
      fetchLeads();
    } catch (err) {
      alert('Failed to delete lead.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const payload = {
      client_name: clientName,
      client_email: clientEmail,
      company_name: companyName,
      mobile: mobile,
      value: parseFloat(value) || 0,
      note: note,
    };

    try {
      if (editingLead) {
        await api.patch(`/crm/leads/${editingLead.id}/`, payload);
      } else {
        await api.post('/crm/leads/', payload);
      }
      setModalOpen(false);
      fetchLeads();
    } catch (err) {
      alert('Failed to save lead.');
    } finally {
      setSubmitting(false);
    }
  };

  const columns = [
    {
      header: 'Client / Lead Name',
      accessor: (l: Lead) => (
        <div>
          <p className="font-semibold text-gray-900 dark:text-white">{l.client_name}</p>
          <p className="text-xs text-gray-400">{l.client_email}</p>
        </div>
      ),
    },
    {
      header: 'Company',
      accessor: (l: Lead) => l.company_name || 'N/A',
    },
    {
      header: 'Lead Value',
      accessor: (l: Lead) => `${l.currency_code} ${l.value}`,
    },
    {
      header: 'Assigned Agent',
      accessor: (l: Lead) => l.agent_details?.full_name || 'Unassigned',
    },
    {
      header: 'Actions',
      accessor: (l: Lead) => (
        <div className="flex items-center space-x-2">
          <button
            onClick={() => openEditModal(l)}
            className="p-1.5 text-gray-500 hover:text-brandblue hover:bg-blue-50 dark:hover:bg-darkborder rounded-lg transition"
            title="Edit Lead"
          >
            <Edit2 className="w-4 h-4" />
          </button>
          <button
            onClick={() => handleDelete(l.id)}
            className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-darkborder rounded-lg transition"
            title="Delete Lead"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Leads & Deals CRM
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track sales pipelines and customer deal progress
          </p>
        </div>
        <button
          onClick={openCreateModal}
          className="flex items-center space-x-2 bg-brandblue hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
        >
          <Plus className="w-4 h-4" />
          <span>Add Lead</span>
        </button>
      </div>

      <DataTable columns={columns} data={leads} loading={loading} />

      {/* CRUD Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingLead ? 'Edit Lead' : 'Create New Lead'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Client / Prospect Name *
            </label>
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Client Email *
              </label>
              <input
                type="email"
                required
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Mobile / Phone
              </label>
              <input
                type="text"
                value={mobile}
                onChange={(e) => setMobile(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Company Name
              </label>
              <input
                type="text"
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Estimated Deal Value ($)
              </label>
              <input
                type="number"
                step="0.01"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Notes / Remarks
            </label>
            <textarea
              rows={3}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-brandblue hover:bg-blue-600 text-white font-semibold rounded-lg text-sm transition shadow-sm disabled:opacity-50 mt-2"
          >
            {submitting ? 'Saving...' : editingLead ? 'Update Lead' : 'Create Lead'}
          </button>
        </form>
      </CrudModal>
    </div>
  );
};
