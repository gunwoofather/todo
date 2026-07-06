'use client';

import { useTodoStore } from '@/store/todoStore';
import TodoItem from './TodoItem';
import { ClipboardList } from 'lucide-react';

export default function TodoList() {
  const todos = useTodoStore((state) => state.todos);
  const filter = useTodoStore((state) => state.filter);
  const priorityFilter = useTodoStore((state) => state.priorityFilter);
  const categoryFilter = useTodoStore((state) => state.categoryFilter);
  const searchQuery = useTodoStore((state) => state.searchQuery);

  const filteredTodos = todos.filter((todo) => {
    if (filter === 'active' && todo.completed) return false;
    if (filter === 'completed' && !todo.completed) return false;
    if (priorityFilter !== 'all' && todo.priority !== priorityFilter) return false;
    if (categoryFilter !== 'all' && todo.category !== categoryFilter) return false;
    if (
      searchQuery &&
      !todo.title.toLowerCase().includes(searchQuery.toLowerCase()) &&
      !todo.description?.toLowerCase().includes(searchQuery.toLowerCase())
    )
      return false;
    return true;
  });

  if (filteredTodos.length === 0) {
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
      {filteredTodos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
      <p className="text-xs text-center text-gray-300 pt-2">
        총 {filteredTodos.length}개의 항목
      </p>
    </div>
  );
}
