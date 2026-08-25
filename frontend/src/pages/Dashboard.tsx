import React, { useEffect, useState } from 'react';
import { FolderKanban, CheckSquare, Clock, DollarSign, Users, TrendingUp } from 'lucide-react';
import api from '../api/client';

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState({
    totalProjects: 0,
    totalTasks: 0,
    pendingTasks: 0,
    totalHoursLogged: '0.0',
    totalInvoices: '$0.00',
    totalEmployees: 0,
    completionRate: 0,
  });
  const [loading, setLoading] = useState(true);

  // Multi-Series Graph State (Monthly trends)
  const chartMonths = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'];
  const seriesTasks = [12, 19, 15, 25, 22, 30, 28, 35];
  const seriesHours = [40, 65, 50, 85, 90, 110, 95, 120];
  const seriesRevenue = [5, 8, 12, 15, 14, 22, 18, 28]; // in Thousands ($k)

  const fetchStats = async () => {
    try {
      const res = await api.get('/dashboard/stats/');
      setStats(res.data);
    } catch (err) {
      console.error('Failed to fetch dashboard stats from backend', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();

    const handleRefresh = () => fetchStats();
    window.addEventListener('refreshData', handleRefresh);
    return () => window.removeEventListener('refreshData', handleRefresh);
  }, []);

  // Calculate SVG Points for Multi-Series Line Graph
  const svgWidth = 800;
  const svgHeight = 240;
  const padding = 30;

  const maxVal = 130;
  const getX = (index: number) => padding + (index * (svgWidth - padding * 2)) / (chartMonths.length - 1);
  const getY = (val: number) => svgHeight - padding - (val * (svgHeight - padding * 2)) / maxVal;

  const tasksPoints = seriesTasks.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
  const hoursPoints = seriesHours.map((v, i) => `${getX(i)},${getY(v)}`).join(' ');
  const revenuePoints = seriesRevenue.map((v, i) => `${getX(i)},${getY(v * 4)}`).join(' ');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Workspace Overview
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Real-time project, task, and financial metrics from Django REST API & PostgreSQL
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        <div className="bg-white dark:bg-darkcard p-5 rounded-xl border border-gray-200 dark:border-darkborder shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Total Projects
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {loading ? '...' : stats.totalProjects}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-brandblue flex items-center justify-center">
            <FolderKanban className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-darkcard p-5 rounded-xl border border-gray-200 dark:border-darkborder shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Pending Tasks
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {loading ? '...' : stats.pendingTasks}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center">
            <CheckSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-darkcard p-5 rounded-xl border border-gray-200 dark:border-darkborder shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Hours Logged
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {loading ? '...' : `${stats.totalHoursLogged} hrs`}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-500 flex items-center justify-center">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-darkcard p-5 rounded-xl border border-gray-200 dark:border-darkborder shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Total Invoiced
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {loading ? '...' : stats.totalInvoices}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-500 flex items-center justify-center">
            <DollarSign className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-darkcard p-5 rounded-xl border border-gray-200 dark:border-darkborder shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Active Team Members
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {loading ? '...' : stats.totalEmployees}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center">
            <Users className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white dark:bg-darkcard p-5 rounded-xl border border-gray-200 dark:border-darkborder shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">
              Task Completion Rate
            </p>
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {loading ? '...' : `${stats.completionRate}%`}
            </h3>
          </div>
          <div className="w-12 h-12 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Multi-Series Line Graph */}
      <div className="bg-white dark:bg-darkcard p-6 rounded-2xl border border-gray-200 dark:border-darkborder shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              Multi-Series Performance Analytics
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Comparing Monthly Tasks Completed, Hours Logged, and Invoiced Revenue ($k)
            </p>
          </div>

          {/* Graph Legend */}
          <div className="flex items-center space-x-5 text-xs font-semibold">
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-brandblue"></span>
              <span className="text-gray-700 dark:text-gray-300">Tasks Completed</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
              <span className="text-gray-700 dark:text-gray-300">Hours Logged</span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="w-3 h-3 rounded-full bg-amber-500"></span>
              <span className="text-gray-700 dark:text-gray-300">Revenue ($k)</span>
            </div>
          </div>
        </div>

        {/* SVG Multi-Series Line Chart */}
        <div className="w-full overflow-x-auto">
          <svg viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="w-full h-auto min-w-[600px]">
            {/* Gridlines */}
            {[0, 30, 60, 90, 120].map((val) => (
              <g key={val}>
                <line
                  x1={padding}
                  y1={getY(val)}
                  x2={svgWidth - padding}
                  y2={getY(val)}
                  className="stroke-gray-100 dark:stroke-darkborder/50"
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text
                  x={padding - 10}
                  y={getY(val) + 4}
                  className="text-[10px] fill-gray-400 font-mono"
                  textAnchor="end"
                >
                  {val}
                </text>
              </g>
            ))}

            {/* Month X-Axis Labels */}
            {chartMonths.map((m, i) => (
              <text
                key={m}
                x={getX(i)}
                y={svgHeight - 8}
                className="text-[10px] fill-gray-400 font-semibold"
                textAnchor="middle"
              >
                {m}
              </text>
            ))}

            {/* Line Series 1: Tasks Completed (Blue) */}
            <polyline
              fill="none"
              stroke="#1d82f5"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={tasksPoints}
            />
            {seriesTasks.map((v, i) => (
              <circle key={`t-${i}`} cx={getX(i)} cy={getY(v)} r="4" className="fill-brandblue stroke-white dark:stroke-darkcard" strokeWidth="2" />
            ))}

            {/* Line Series 2: Hours Logged (Emerald) */}
            <polyline
              fill="none"
              stroke="#10b981"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={hoursPoints}
            />
            {seriesHours.map((v, i) => (
              <circle key={`h-${i}`} cx={getX(i)} cy={getY(v)} r="4" className="fill-emerald-500 stroke-white dark:stroke-darkcard" strokeWidth="2" />
            ))}

            {/* Line Series 3: Revenue (Amber) */}
            <polyline
              fill="none"
              stroke="#f59e0b"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={revenuePoints}
            />
            {seriesRevenue.map((v, i) => (
              <circle key={`r-${i}`} cx={getX(i)} cy={getY(v * 4)} r="4" className="fill-amber-500 stroke-white dark:stroke-darkcard" strokeWidth="2" />
            ))}
          </svg>
        </div>
      </div>
    </div>
  );
};
