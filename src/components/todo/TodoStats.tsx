'use client';

import { useTodoStore } from '@/store/todoStore';
import { CheckCircle2, Circle, ListTodo } from 'lucide-react';

export default function TodoStats() {
  const todos = useTodoStore((state) => state.todos);
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;
  const active = total - completed;

  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="grid grid-cols-3 gap-4 mb-6">
      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
        <div className="p-2 bg-violet-100 rounded-lg">
          <ListTodo className="w-5 h-5 text-violet-600" />
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">전체</p>
          <p className="text-2xl font-bold text-gray-800">{total}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
        <div className="p-2 bg-amber-100 rounded-lg">
          <Circle className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">진행 중</p>
          <p className="text-2xl font-bold text-gray-800">{active}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-3">
        <div className="p-2 bg-emerald-100 rounded-lg">
          <CheckCircle2 className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <p className="text-xs text-gray-500 font-medium">완료</p>
          <p className="text-2xl font-bold text-gray-800">{completed}</p>
        </div>
      </div>

      {total > 0 && (
        <div className="col-span-3 bg-white rounded-xl p-4 shadow-sm border border-gray-100">
          <div className="flex justify-between items-center mb-2">
            <p className="text-sm font-medium text-gray-600">진행률</p>
            <p className="text-sm font-bold text-violet-600">{completionRate}%</p>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-gradient-to-r from-violet-500 to-indigo-500 h-2 rounded-full transition-all duration-500"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
