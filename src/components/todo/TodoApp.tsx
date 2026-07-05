'use client';

import TodoStats from './TodoStats';
import TodoSearch from './TodoSearch';
import TodoFilter from './TodoFilter';
import TodoForm from './TodoForm';
import TodoList from './TodoList';

export default function TodoApp() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-violet-50 via-white to-indigo-50">
      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* 헤더 */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            My{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-600 to-indigo-600">
              Todo
            </span>
          </h1>
          <p className="text-gray-500 text-sm mt-1">오늘 해야 할 일을 관리하세요</p>
        </div>

        {/* 통계 */}
        <TodoStats />

        {/* 할 일 추가 폼 */}
        <TodoForm />

        {/* 검색 */}
        <TodoSearch />

        {/* 필터 */}
        <TodoFilter />

        {/* 목록 */}
        <TodoList />
      </div>
    </main>
  );
}
