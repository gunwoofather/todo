'use client';

import { useTodoStore } from '@/store/todoStore';
import { FilterType, Priority } from '@/types/todo';
import { cn } from '@/lib/utils';

const STATUS_FILTERS: { label: string; value: FilterType }[] = [
  { label: '전체', value: 'all' },
  { label: '진행 중', value: 'active' },
  { label: '완료', value: 'completed' },
];

const PRIORITY_FILTERS: { label: string; value: Priority | 'all'; color: string }[] = [
  { label: '전체', value: 'all', color: 'bg-gray-100 text-gray-700 hover:bg-gray-200' },
  { label: '높음', value: 'high', color: 'bg-red-100 text-red-700 hover:bg-red-200' },
  { label: '보통', value: 'medium', color: 'bg-amber-100 text-amber-700 hover:bg-amber-200' },
  { label: '낮음', value: 'low', color: 'bg-blue-100 text-blue-700 hover:bg-blue-200' },
];

export default function TodoFilter() {
  const filter = useTodoStore((state) => state.filter);
  const setFilter = useTodoStore((state) => state.setFilter);
  const priorityFilter = useTodoStore((state) => state.priorityFilter);
  const setPriorityFilter = useTodoStore((state) => state.setPriorityFilter);
  const categoryFilter = useTodoStore((state) => state.categoryFilter);
  const setCategoryFilter = useTodoStore((state) => state.setCategoryFilter);
  const todos = useTodoStore((state) => state.todos);
  const clearCompleted = useTodoStore((state) => state.clearCompleted);

  const categories = Array.from(new Set(todos.map((todo) => todo.category))).filter(Boolean);

  return (
    <div className="space-y-3 mb-6">
      {/* 상태 필터 */}
      <div className="flex gap-2">
        {STATUS_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200',
              filter === f.value
                ? 'bg-violet-600 text-white shadow-sm'
                : 'bg-white text-gray-600 border border-gray-200 hover:border-violet-300 hover:text-violet-600'
            )}
          >
            {f.label}
          </button>
        ))}

        {/* 완료 항목 일괄 삭제 */}
        <button
          onClick={clearCompleted}
          className="ml-auto px-3 py-1.5 rounded-full text-xs font-medium text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all duration-200 border border-transparent hover:border-red-200"
        >
          완료 항목 삭제
        </button>
      </div>

      {/* 우선순위 필터 */}
      <div className="flex gap-2 flex-wrap">
        <span className="text-xs text-gray-400 self-center mr-1">우선순위:</span>
        {PRIORITY_FILTERS.map((f) => (
          <button
            key={f.value}
            onClick={() => setPriorityFilter(f.value)}
            className={cn(
              'px-3 py-1 rounded-full text-xs font-medium transition-all duration-200',
              f.color,
              priorityFilter === f.value ? 'ring-2 ring-offset-1 ring-current' : ''
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* 카테고리 필터 */}
      {categories.length > 0 && (
        <div className="flex gap-2 flex-wrap">
          <span className="text-xs text-gray-400 self-center mr-1">카테고리:</span>
          <button
            onClick={() => setCategoryFilter('all')}
            className={cn(
              'px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 bg-gray-100 text-gray-700 hover:bg-gray-200',
              categoryFilter === 'all' ? 'ring-2 ring-offset-1 ring-gray-400' : ''
            )}
          >
            전체
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={cn(
                'px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 bg-violet-100 text-violet-700 hover:bg-violet-200',
                categoryFilter === cat ? 'ring-2 ring-offset-1 ring-violet-400' : ''
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
