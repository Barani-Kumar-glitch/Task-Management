import React, { useState, useEffect } from 'react';
import { Task, TaskboardColumn, Project, User } from '../types';
import { TaskCard } from '../components/TaskCard';
import { CrudModal } from '../components/CrudModal';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';
import { Plus, Edit2, Trash2 } from 'lucide-react';

export const TaskBoardPage: React.FC = () => {
  const { user } = useAuth();
  const isAdminOrEmployee = user?.role_type === 'ADMIN' || user?.role_type === 'EMPLOYEE' || user?.is_superuser;

  const [columns, setColumns] = useState<TaskboardColumn[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [employees, setEmployees] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Drag and Drop state
  const [dragOverColumnId, setDragOverColumnId] = useState<number | null>(null);

  // Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form State
  const [heading, setHeading] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState('medium');
  const [dueDate, setDueDate] = useState('');
  const [estimateHours, setEstimateHours] = useState('0');
  const [columnId, setColumnId] = useState<string>('');
  const [projectId, setProjectId] = useState<string>('');
  const [assignedUserIds, setAssignedUserIds] = useState<number[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const fetchBoardData = async () => {
    try {
      const [colRes, taskRes, projRes, userRes] = await Promise.all([
        api.get('/tasks/columns/'),
        api.get('/tasks/'),
        api.get('/projects/'),
        api.get('/auth/users/'),
      ]);
      const fetchedCols = colRes.data.results || colRes.data;
      if (fetchedCols && fetchedCols.length > 0) {
        setColumns(fetchedCols);
      } else {
        setColumns([
          { id: 1, column_name: 'Incomplete', slug: 'incomplete', label_color: '#1d82f5', priority: 1 },
          { id: 2, column_name: 'Doing', slug: 'doing', label_color: '#FCBD01', priority: 2 },
          { id: 3, column_name: 'Completed', slug: 'completed', label_color: '#2CB100', priority: 3 },
        ]);
      }
      setTasks(taskRes.data.results || taskRes.data);
      setProjects(projRes.data.results || projRes.data);
      const allUsers: User[] = userRes.data.results || userRes.data;
      setEmployees(allUsers.filter((u) => u.role_type === 'EMPLOYEE' || u.role_type === 'ADMIN'));
    } catch (err) {
      console.error('Failed to fetch board data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBoardData();

    const handleRefresh = () => fetchBoardData();
    window.addEventListener('refreshData', handleRefresh);
    return () => window.removeEventListener('refreshData', handleRefresh);
  }, []);

  // Drag and Drop Event Handlers
  const handleDragStart = (e: React.DragEvent, taskId: number) => {
    e.dataTransfer.setData('taskId', String(taskId));
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, colId: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (dragOverColumnId !== colId) {
      setDragOverColumnId(colId);
    }
  };

  const handleDragLeave = (e: React.DragEvent, colId: number) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setDragOverColumnId((prev) => (prev === colId ? null : prev));
    }
  };

  const handleDrop = async (e: React.DragEvent, targetColId: number) => {
    e.preventDefault();
    setDragOverColumnId(null);
    const taskIdStr = e.dataTransfer.getData('taskId');
    if (!taskIdStr) return;

    const taskId = parseInt(taskIdStr);
    const targetTask = tasks.find((t) => t.id === taskId);
    if (!targetTask || targetTask.board_column === targetColId) return;

    // Optimistic Update
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, board_column: targetColId } : t))
    );

    // API Backend Sync
    try {
      await api.patch(`/tasks/${taskId}/`, { board_column: targetColId });
    } catch (err) {
      console.error('Failed to update task column via drag and drop', err);
      fetchBoardData(); // Revert on failure
    }
  };

  const openCreateModal = (defaultColId?: number) => {
    setError('');
    setEditingTask(null);
    setHeading('');
    setDescription('');
    setPriority('medium');
    setDueDate('');
    setEstimateHours('0');
    setColumnId(defaultColId ? String(defaultColId) : columns[0]?.id ? String(columns[0].id) : '');
    setProjectId('');
    setAssignedUserIds([]);
    setModalOpen(true);
  };

  const openEditModal = (t: Task) => {
    setError('');
    setEditingTask(t);
    setHeading(t.heading);
    setDescription(t.description || '');
    setPriority(t.priority);
    setDueDate(t.due_date || '');
    setEstimateHours(String(t.estimate_hours || 0));
    setColumnId(t.board_column ? String(t.board_column) : '');
    setProjectId(t.project ? String(t.project) : '');
    setAssignedUserIds(t.users || []);
    setModalOpen(true);
  };

  const handleDeleteTask = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}/`);
      fetchBoardData();
    } catch (err) {
      alert('Failed to delete task.');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    const payload = {
      heading,
      description,
      priority,
      due_date: dueDate || null,
      estimate_hours: parseFloat(estimateHours) || 0,
      board_column: columnId ? parseInt(columnId) : null,
      project: projectId ? parseInt(projectId) : null,
      users: assignedUserIds,
    };

    try {
      if (editingTask) {
        await api.patch(`/tasks/${editingTask.id}/`, payload);
      } else {
        await api.post('/tasks/', payload);
      }
      setModalOpen(false);
      fetchBoardData();
    } catch (err: any) {
      const respData = err.response?.data;
      if (typeof respData === 'object') {
        const msg = Object.entries(respData)
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : v}`)
          .join(' | ');
        setError(msg || 'Failed to save task.');
      } else {
        setError(err.response?.data?.detail || 'Failed to save task.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const getTasksForColumn = (columnId: number) => {
    return tasks.filter((t) => t.board_column === columnId || (!t.board_column && columnId === columns[0]?.id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Task Kanban Board
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Drag and drop tasks between columns to update stage dynamically
          </p>
        </div>
        {isAdminOrEmployee && (
          <button
            onClick={() => openCreateModal()}
            className="flex items-center space-x-2 bg-brandblue hover:bg-blue-600 text-white font-semibold text-sm px-4 py-2.5 rounded-lg transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Task</span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {columns.map((col) => {
          const columnTasks = getTasksForColumn(col.id);
          const isDragOver = dragOverColumnId === col.id;

          return (
            <div
              key={col.id}
              onDragOver={(e) => handleDragOver(e, col.id)}
              onDragLeave={(e) => handleDragLeave(e, col.id)}
              onDrop={(e) => handleDrop(e, col.id)}
              className={`p-4 rounded-2xl border space-y-4 min-h-[500px] transition-colors duration-150 ${
                isDragOver
                  ? 'bg-blue-50/80 dark:bg-blue-950/30 border-brandblue ring-2 ring-brandblue/30'
                  : 'bg-gray-100 dark:bg-darkbg/60 border-gray-200 dark:border-darkborder'
              }`}
            >
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center space-x-2">
                  <span
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: col.label_color }}
                  ></span>
                  <h3 className="font-bold text-sm text-gray-800 dark:text-gray-200">
                    {col.column_name}
                  </h3>
                  <span className="bg-gray-200 dark:bg-darkborder text-gray-700 dark:text-gray-300 text-xs font-bold px-2 py-0.5 rounded-full">
                    {columnTasks.length}
                  </span>
                </div>
                {isAdminOrEmployee && (
                  <button
                    onClick={() => openCreateModal(col.id)}
                    className="p-1 rounded text-gray-400 hover:text-brandblue hover:bg-gray-200 dark:hover:bg-darkborder transition"
                    title={`Add Task to ${col.column_name}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="space-y-3 min-h-[400px]">
                {columnTasks.map((task) => (
                  <div key={task.id} className="relative group">
                    <TaskCard
                      task={task}
                      onClick={() => openEditModal(task)}
                      onDragStart={(e) => handleDragStart(e, task.id)}
                    />
                    {isAdminOrEmployee && (
                      <div className="absolute top-2 right-2 hidden group-hover:flex items-center space-x-1 bg-white/90 dark:bg-darkcard/90 backdrop-blur-xs p-1 rounded-md shadow-xs border border-gray-200 dark:border-darkborder">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditModal(task);
                          }}
                          className="p-1 text-gray-500 hover:text-brandblue"
                          title="Edit Task"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDeleteTask(task.id);
                          }}
                          className="p-1 text-gray-500 hover:text-red-600"
                          title="Delete Task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {columnTasks.length === 0 && (
                  <div className="border-2 border-dashed border-gray-200 dark:border-darkborder/60 rounded-xl p-8 text-center text-xs text-gray-400 font-medium flex flex-col items-center justify-center space-y-1">
                    <span>No tasks in {col.column_name}</span>
                    <span className="text-[11px] text-gray-400/80">Drop a task card here to move it</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* CRUD Modal */}
      <CrudModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="p-3 bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400 rounded-lg text-xs font-semibold">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Task Heading *
            </label>
            <input
              type="text"
              required
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
              Description / Notes
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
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
                <option value="">-- No Project --</option>
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.project_name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Column / Stage
              </label>
              <select
                value={columnId}
                onChange={(e) => setColumnId(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              >
                {columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.column_name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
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
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Due Date
              </label>
              <input
                type="date"
                value={dueDate}
                onClick={(e) => e.currentTarget.showPicker && e.currentTarget.showPicker()}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                Est. Hours
              </label>
              <input
                type="number"
                step="0.5"
                value={estimateHours}
                onChange={(e) => setEstimateHours(e.target.value)}
                className="w-full px-3 py-2 bg-gray-50 dark:bg-darkbg border border-gray-300 dark:border-darkborder rounded-lg text-sm outline-none focus:ring-2 focus:ring-brandblue"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-brandblue hover:bg-blue-600 text-white font-semibold rounded-lg text-sm transition shadow-sm disabled:opacity-50 mt-2"
          >
            {submitting ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}
          </button>
        </form>
      </CrudModal>
    </div>
  );
};
