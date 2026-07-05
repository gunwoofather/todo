import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { useTodoStore } from '@/store/todoStore';
import TodoList from './TodoList';

const resetStore = () => {
  localStorage.clear();
  useTodoStore.setState({
    todos: [],
    filter: 'all',
    priorityFilter: 'all',
    categoryFilter: 'all',
    searchQuery: '',
  });
};

describe('TodoList', () => {
  beforeEach(() => {
    resetStore();
  });

  it('할 일이 없으면 빈 상태 메시지가 표시된다', () => {
    render(<TodoList />);

    expect(screen.getByText('할 일을 추가해 보세요!')).toBeInTheDocument();
  });

  it('할 일이 있으면 각 항목의 제목이 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '항목 A', priority: 'medium', category: '일반' });
    useTodoStore.getState().addTodo({ title: '항목 B', priority: 'high', category: '업무' });

    render(<TodoList />);

    expect(screen.getByText('항목 A')).toBeInTheDocument();
    expect(screen.getByText('항목 B')).toBeInTheDocument();
  });

  it('filter=active 일 때 완료 항목은 표시되지 않는다', () => {
    useTodoStore.getState().addTodo({ title: '미완료 항목', priority: 'medium', category: '일반' });
    useTodoStore.getState().addTodo({ title: '완료된 항목', priority: 'medium', category: '일반' });
    const id = useTodoStore.getState().todos[0].id;
    useTodoStore.getState().toggleTodo(id);
    useTodoStore.setState({ filter: 'active' });

    render(<TodoList />);

    expect(screen.getByText('미완료 항목')).toBeInTheDocument();
    expect(screen.queryByText('완료된 항목')).not.toBeInTheDocument();
  });

  it('filter=completed 일 때 진행 중인 메시지가 표시되지 않는다', () => {
    useTodoStore.setState({ filter: 'completed' });

    render(<TodoList />);

    expect(screen.getByText('완료된 할 일이 없습니다')).toBeInTheDocument();
  });

  it('filter=active 이고 항목이 없으면 진행 중 빈 메시지가 표시된다', () => {
    useTodoStore.setState({ filter: 'active' });

    render(<TodoList />);

    expect(screen.getByText('진행 중인 할 일이 없습니다')).toBeInTheDocument();
  });

  it('검색 결과가 없으면 검색어 포함 메시지가 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '기존 항목', priority: 'medium', category: '일반' });
    useTodoStore.setState({ searchQuery: '없는검색어' });

    render(<TodoList />);

    expect(screen.getByText(/"없는검색어" 검색 결과가 없습니다/)).toBeInTheDocument();
  });

  it('항목 수가 하단에 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '항목 1', priority: 'medium', category: '일반' });
    useTodoStore.getState().addTodo({ title: '항목 2', priority: 'medium', category: '일반' });

    render(<TodoList />);

    expect(screen.getByText('총 2개의 항목')).toBeInTheDocument();
  });
});
