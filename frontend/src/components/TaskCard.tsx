import React from 'react';
import { Task } from '../types';
import { Clock, CheckSquare, GripVertical } from 'lucide-react';

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  onDragStart?: (e: React.DragEvent) => void;
}

export const TaskCard: React.FC<TaskCardProps> = ({ task, onClick, onDragStart }) => {
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400';
      case 'medium':
        return 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400';
      default:
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400';
    }
  };

  const completedSubtasks = task.subtasks?.filter((s) => s.status === 'complete').length || 0;
  const totalSubtasks = task.subtasks?.length || 0;
  const taskUser = task.created_by_details || (task.assigned_users && task.assigned_users[0]);

  return (
    <div
      draggable
      onDragStart={onDragStart}
      onClick={onClick}
      className="bg-white dark:bg-darkcard p-4 rounded-xl border border-gray-200 dark:border-darkborder shadow-xs hover:shadow-md transition cursor-grab active:cursor-grabbing space-y-3 select-none group/card"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start space-x-1.5 flex-1 min-w-0">
          <GripVertical className="w-4 h-4 text-gray-400 opacity-0 group-hover/card:opacity-100 transition shrink-0 mt-0.5" />
          <h4 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-2">
            {task.heading}
          </h4>
        </div>
        <span
          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded-full shrink-0 ${getPriorityBadge(
            task.priority
          )}`}
        >
          {task.priority}
        </span>
      </div>

      {task.project_details && (
        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">
          {task.project_details.project_name}
        </p>
      )}

      <div className="flex items-center justify-between text-xs text-gray-400 pt-2 border-t border-gray-100 dark:border-darkborder/50">
        <div className="flex items-center space-x-3">
          {task.due_date && (
            <div className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5" />
              <span>{task.due_date}</span>
            </div>
          )}
          {totalSubtasks > 0 && (
            <div className="flex items-center space-x-1">
              <CheckSquare className="w-3.5 h-3.5" />
              <span>
                {completedSubtasks}/{totalSubtasks}
              </span>
            </div>
          )}
        </div>

        {/* Creator / User Avatar Badge on Bottom Right Corner */}
        {taskUser && (
          <div className="flex items-center justify-end shrink-0">
            <div
              className="h-6 w-6 rounded-full bg-brandblue text-white font-bold text-[11px] flex items-center justify-center ring-2 ring-white dark:ring-darkcard shadow-xs"
              title={`Created by: ${taskUser.full_name || taskUser.username}`}
            >
              {(taskUser.first_name ? taskUser.first_name[0] : taskUser.username[0]).toUpperCase()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
