import React, { useState, useEffect } from 'react';
import { Attendance, Leave, LeaveType } from '../types';
import { DataTable } from '../components/DataTable';
import { CrudModal } from '../components/CrudModal';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { CheckCircle2, XCircle, Plus, LogIn, LogOut, Trash2 } from 'lucide-react';

export const AttendancePage: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role_type === 'ADMIN' || user?.is_superuser;

  const [activeTab, setActiveTab] = useState<'attendance' | 'leaves'>('attendance');
  const [attendances, setAttendances] = useState<Attendance[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [leaveTypes, setLeaveTypes] = useState<LeaveType[]>([]);
  const [loading, setLoading] = useState(true);

  // Active Clock-in status & WFH toggle
  const [currentAttendance, setCurrentAttendance] = useState<Attendance | null>(null);
  const [isWfh, setIsWfh] = useState<boolean>(false);

  // Leave Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [leaveTypeId, setLeaveTypeId] = useState<string>('');
  const [leaveDate, setLeaveDate] = useState('');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchData = async () => {
    try {
      const [attRes, leaveRes, typeRes] = await Promise.all([
        api.get('/hr/attendance/'),
        api.get('/hr/leaves/'),
        api.get('/hr/leave-types/'),
      ]);
      const attList: Attendance[] = attRes.data.results || attRes.data;
      setAttendances(attList);
      setLeaves(leaveRes.data.results || leaveRes.data);
      setLeaveTypes(typeRes.data.results || typeRes.data);

      const active = attList.find((a) => a.user === user?.id && !a.clock_out_time);
      setCurrentAttendance(active || null);
    } catch (err) {
      console.error('Failed to fetch HR data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleClockIn = async () => {
    try {
      await api.post('/hr/attendance/clock_in/', { work_from_home: isWfh });
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to clock in.');
    }
  };

  const handleClockOut = async () => {
    try {
      await api.post('/hr/attendance/clock_out/');
      fetchData();
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Failed to clock out.');
    }
  };

  const handleDeleteAttendance = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this attendance record?')) return;
    try {
      await api.delete(`/hr/attendance/${id}/`);
      fetchData();
    } catch (err) {
      alert('Failed to delete attendance record.');
    }
  };

  const openLeaveModal = () => {
    setError('');
    setLeaveTypeId(leaveTypes[0]?.id ? String(leaveTypes[0].id) : '');
    setLeaveDate(new Date().toISOString().split('T')[0]);
    setReason('');
    setModalOpen(true);
  };

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!leaveTypeId) {
      setError('Please select a leave type');
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      let targetLeaveTypeId = leaveTypeId;

      if (leaveTypeId === 'other') {
        let otherType = leaveTypes.find(
          (t) => t.type_name.toLowerCase() === 'other'
        );
        if (!otherType) {
          const res = await api.post('/hr/leave-types/', {
            type_name: 'Other',
            no_of_leaves: 0,
          });
          otherType = res.data;
        }
        targetLeaveTypeId = String(otherType!.id);
      }

      await api.post('/hr/leaves/', {
        leave_type: parseInt(targetLeaveTypeId),
        leave_date: leaveDate,
        reason: reason,
      });
      setModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Failed to submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproveLeave = async (id: number) => {
    try {
      await api.post(`/hr/leaves/${id}/approve/`);
      fetchData();
    } catch (err) {
      alert('Failed to approve leave.');
    }
  };

  const handleRejectLeave = async (id: number) => {
    try {
      await api.post(`/hr/leaves/${id}/reject/`);
      fetchData();
    } catch (err) {
      alert('Failed to reject leave.');
    }
  };

  const attendanceColumns = [
    {
      header: 'Employee',
      accessor: (a: Attendance) => a.user_details?.full_name || 'Staff Member',
    },
    {
      header: 'Clock In',
      accessor: (a: Attendance) => new Date(a.clock_in_time).toLocaleString(),
    },
    {
      header: 'Clock Out',
      accessor: (a: Attendance) =>
        a.clock_out_time ? new Date(a.clock_out_time).toLocaleString() : 'Working...',
    },
    {
      header: 'Late',
      accessor: (a: Attendance) => (a.late ? 'Yes' : 'No'),
    },
    {
      header: 'WFH',
      accessor: (a: Attendance) => (
        <span
          className={`px-2 py-0.5 rounded text-xs font-semibold ${
            a.work_from_home
              ? 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
              : 'bg-gray-100 text-gray-700 dark:bg-darkborder dark:text-gray-300'
          }`}
        >
          {a.work_from_home ? 'WFH (Home)' : 'Office'}
        </span>
      ),
    },
    ...(isAdmin
      ? [
          {
            header: 'Actions',
            accessor: (a: Attendance) => (
              <button
                onClick={() => handleDeleteAttendance(a.id)}
                className="p-1.5 text-gray-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-darkborder rounded-lg transition"
                title="Delete Attendance Record"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            ),
          },
        ]
      : []),
  ];

  const leaveColumns = [
    {
      header: 'Employee',
      accessor: (l: Leave) => l.user_details?.full_name || 'Staff Member',
    },
    {
      header: 'Leave Type',
      accessor: (l: Leave) => l.leave_type_details?.type_name || 'Casual Leave',
    },
    {
      header: 'Date',
      accessor: (l: Leave) => l.leave_date,
    },
    {
      header: 'Reason',
      accessor: (l: Leave) => l.reason,
    },
    {
      header: 'Status',
      accessor: (l: Leave) => (
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase ${
            l.status === 'approved'
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
              : l.status === 'rejected'
              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              : 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
          }`}
        >
          {l.status}
        </span>
      ),
    },
    ...(isAdmin
      ? [
          {
            header: 'Actions',
            accessor: (l: Leave) =>
              l.status === 'pending' ? (
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleApproveLeave(l.id)}
                    className="flex items-center space-x-1 px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white text-xs font-semibold rounded-lg transition"
                    title="Approve Leave"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    onClick={() => handleRejectLeave(l.id)}
                    className="flex items-center space-x-1 px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white text-xs font-semibold rounded-lg transition"
                    title="Reject Leave"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              ) : (
                <span className="text-xs text-gray-400">Processed</span>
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
            HR Attendance & Leaves
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Track employee clock-ins, shift schedules, and time off applications
          </p>
        </div>
        <div className="flex items-center space-x-3">
          {/* WFH Toggle Button */}
          {!currentAttendance && (
            <label className="flex items-center space-x-2 cursor-pointer bg-gray-100 dark:bg-darkcard px-3 py-2 rounded-lg border border-gray-200 dark:border-darkborder text-xs font-semibold">
              <input
                type="checkbox"
                checked={isWfh}
                onChange={(e) => setIsWfh(e.target.checked)}
                className="w-4 h-4 text-brandblue rounded focus:ring-brandblue cursor-pointer"
              />
              <span className="text-gray-700 dark:text-gray-300">Work From Home (WFH)</span>
            </label>
          )}

          {currentAttendance ? (
            <button
              onClick={handleClockOut}
              className="flex items-center space-x-2 bg-red-500 hover:bg-red-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
            >
              <LogOut className="w-4 h-4" />
              <span>Clock Out</span>
            </button>
          ) : (
            <button
              onClick={handleClockIn}
              className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
            >
              <LogIn className="w-4 h-4" />
              <span>Clock In {isWfh ? '(WFH)' : '(Office)'}</span>
            </button>
          )}

          <button
            onClick={openLeaveModal}
            className="flex items-center space-x-2 bg-brandblue hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Apply for Leave</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center space-x-4 border-b border-gray-200 dark:border-darkborder">
        <button
          onClick={() => setActiveTab('attendance')}
          className={`pb-3 font-semibold text-sm transition border-b-2 ${
            activeTab === 'attendance'
              ? 'border-brandblue text-brandblue dark:text-blue-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          Attendance Records
        </button>
        <button
          onClick={() => setActiveTab('leaves')}
          className={`pb-3 font-semibold text-sm transition border-b-2 ${
            activeTab === 'leaves'
              ? 'border-brandblue text-brandblue dark:text-blue-400'
              : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400'
          }`}
        >
          Leave Applications
        </button>
      </div>

      {activeTab === 'attendance' ? (
        <DataTable columns={attendanceColumns} data={attendances} loading={loading} />
      ) : (
        <DataTable columns={leaveColumns} data={leaves} loading={loading} />
      )}

      {/* Leave Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Submit Leave Application"
      >
        <form onSubmit={handleSubmitLeave} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Leave Type *
            </label>
            <select
              required
              value={leaveTypeId}
              onChange={(e) => setLeaveTypeId(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            >
              <option value="">-- Select Leave Type --</option>
              {leaveTypes.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.type_name} ({t.no_of_leaves} days allocated)
                </option>
              ))}
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Leave Date *
            </label>
            <input
              type="date"
              required
              value={leaveDate}
              onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
              onChange={(e) => setLeaveDate(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue cursor-pointer"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Reason for Leave *
            </label>
            <textarea
              rows={3}
              required
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide reason for time off..."
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-brandblue hover:bg-blue-600 text-white font-semibold rounded-lg text-sm transition shadow-sm disabled:opacity-50 mt-2"
          >
            {submitting ? 'Submitting...' : 'Submit Application'}
          </button>
        </form>
      </CrudModal>
    </div>
  );
};
