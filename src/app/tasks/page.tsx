'use client';

import { TaskList } from '@/components/TaskList';

export default function TasksPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-gray-900">Tasks</h1>
        <p className="text-gray-500 mt-1">Manage your study tasks</p>
      </div>
      <TaskList />
    </div>
  );
}
