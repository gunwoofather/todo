'use client';

import dynamic from 'next/dynamic';

const TodoApp = dynamic(() => import('@/components/todo/TodoApp'), { ssr: false });

export default function Home() {
  return <TodoApp />;
}
