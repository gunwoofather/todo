'use client';

import { useTodoStore } from '@/store/todoStore';
import TodoItem from './TodoItem';
import { ClipboardList } from 'lucide-react';

export default function TodoList() {
  const getFilteredTodos = useTodoStore((state) => state.getFilteredTodos);
  const searchQuery = useTodoStore((state) => state.searchQuery);
  const filter = useTodoStore((state) => state.filter);

  const todos = getFilteredTodos();

  if (todos.length === 0) {
    const getMessage = () => {
      if (searchQuery) return `"${searchQuery}" 검색 결과가 없습니다`;
      if (filter === 'completed') return '완료된 할 일이 없습니다';
      if (filter === 'active') return '진행 중인 할 일이 없습니다';
      return '할 일을 추가해 보세요!';
    };

    return (
      <div className="flex flex-col items-center justify-center py-16 text-gray-400">
        <ClipboardList className="w-12 h-12 mb-3 opacity-30" />
        <p className="text-sm font-medium">{getMessage()}</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
      <p className="text-xs text-center text-gray-300 pt-2">
        총 {todos.length}개의 항목
      </p>
    </div>
  );
}
