'use client';

import { useState } from 'react';
import { Pencil, Trash2, Calendar, AlertCircle } from 'lucide-react';
import { useTodoStore } from '@/store/todoStore';
import { Todo } from '@/types/todo';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import EditTodoModal from './EditTodoModal';
import { cn } from '@/lib/utils';

interface TodoItemProps {
  todo: Todo;
}

const PRIORITY_CONFIG = {
  high: {
    label: '높음',
    badgeClass: 'bg-red-100 text-red-700 border-red-200',
    dotClass: 'bg-red-500',
    borderClass: 'border-l-red-500',
  },
  medium: {
    label: '보통',
    badgeClass: 'bg-amber-100 text-amber-700 border-amber-200',
    dotClass: 'bg-amber-500',
    borderClass: 'border-l-amber-500',
  },
  low: {
    label: '낮음',
    badgeClass: 'bg-blue-100 text-blue-700 border-blue-200',
    dotClass: 'bg-blue-500',
    borderClass: 'border-l-blue-500',
  },
};

export default function TodoItem({ todo }: TodoItemProps) {
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteConfirm, setIsDeleteConfirm] = useState(false);
  const toggleTodo = useTodoStore((state) => state.toggleTodo);
  const deleteTodo = useTodoStore((state) => state.deleteTodo);

  const priority = PRIORITY_CONFIG[todo.priority];

  const isOverdue =
    !todo.completed &&
    todo.dueDate &&
    new Date(todo.dueDate) < new Date(new Date().toDateString());

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };

  const handleDelete = () => {
    if (isDeleteConfirm) {
      deleteTodo(todo.id);
    } else {
      setIsDeleteConfirm(true);
      setTimeout(() => setIsDeleteConfirm(false), 2500);
    }
  };

  return (
    <>
      <div
        className={cn(
          'group bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 border-l-4',
          priority.borderClass,
          todo.completed && 'opacity-60'
        )}
      >
        <div className="p-4 flex items-start gap-3">
          {/* 체크박스 */}
          <div className="mt-0.5">
            <Checkbox
              checked={todo.completed}
              onCheckedChange={() => toggleTodo(todo.id)}
              className={cn(
                'border-2 transition-all duration-200',
                todo.completed
                  ? 'border-emerald-500 bg-emerald-500 data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500'
                  : 'border-gray-300 hover:border-violet-400'
              )}
            />
          </div>

          {/* 내용 */}
          <div className="flex-1 min-w-0">
            <p
              className={cn(
                'font-medium text-gray-800 leading-snug break-words',
                todo.completed && 'line-through text-gray-400'
              )}
            >
              {todo.title}
            </p>

            {todo.description && (
              <p className="text-sm text-gray-500 mt-1 leading-relaxed break-words">
                {todo.description}
              </p>
            )}

            {/* 메타 정보 */}
            <div className="flex items-center gap-2 mt-2 flex-wrap">
              <Badge
                variant="outline"
                className={cn('text-xs px-2 py-0 h-5 font-medium', priority.badgeClass)}
              >
                <span className={cn('w-1.5 h-1.5 rounded-full mr-1 inline-block', priority.dotClass)} />
                {priority.label}
              </Badge>

              {todo.category && (
                <Badge
                  variant="outline"
                  className="text-xs px-2 py-0 h-5 bg-violet-50 text-violet-600 border-violet-200"
                >
                  {todo.category}
                </Badge>
              )}

              {todo.dueDate && (
                <span
                  className={cn(
                    'flex items-center gap-1 text-xs',
                    isOverdue ? 'text-red-500' : 'text-gray-400'
                  )}
                >
                  {isOverdue && <AlertCircle className="w-3 h-3" />}
                  <Calendar className="w-3 h-3" />
                  {formatDate(todo.dueDate)}
                  {isOverdue && ' · 기한 초과'}
                </span>
              )}
            </div>
          </div>

          {/* 액션 버튼 */}
          <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200 shrink-0">
            <button
              onClick={() => setIsEditOpen(true)}
              className="p-1.5 rounded-lg text-gray-400 hover:text-violet-600 hover:bg-violet-50 transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDelete}
              className={cn(
                'p-1.5 rounded-lg transition-all duration-200',
                isDeleteConfirm
                  ? 'bg-red-100 text-red-600 scale-110'
                  : 'text-gray-400 hover:text-red-500 hover:bg-red-50'
              )}
              title={isDeleteConfirm ? '한 번 더 클릭하면 삭제됩니다' : '삭제'}
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <EditTodoModal
        todo={todo}
        open={isEditOpen}
        onClose={() => setIsEditOpen(false)}
      />
    </>
  );
}
