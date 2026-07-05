import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { useTodoStore } from '@/store/todoStore';
import TodoStats from './TodoStats';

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

describe('TodoStats', () => {
  beforeEach(() => {
    resetStore();
  });

  it('초기 상태에서 전체/진행 중/완료 수치가 모두 0으로 표시된다', () => {
    render(<TodoStats />);

    const zeros = screen.getAllByText('0');
    expect(zeros.length).toBeGreaterThanOrEqual(3);
  });

  it('라벨 텍스트(전체, 진행 중, 완료)가 표시된다', () => {
    render(<TodoStats />);

    expect(screen.getByText('전체')).toBeInTheDocument();
    expect(screen.getByText('진행 중')).toBeInTheDocument();
    expect(screen.getByText('완료')).toBeInTheDocument();
  });

  it('할 일 추가 시 전체 수치 카드에 올바른 숫자가 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '항목 1', priority: 'medium', category: '일반' });
    useTodoStore.getState().addTodo({ title: '항목 2', priority: 'medium', category: '일반' });

    render(<TodoStats />);

    // '전체' 라벨이 있는 카드를 찾아 그 안의 숫자 확인
    const totalLabel = screen.getByText('전체');
    const totalCard = totalLabel.closest('div');
    expect(within(totalCard!).getByText('2')).toBeInTheDocument();
  });

  it('완료 토글 후 완료 수치 카드에 올바른 숫자가 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '항목 1', priority: 'medium', category: '일반' });
    useTodoStore.getState().addTodo({ title: '항목 2', priority: 'medium', category: '일반' });
    const id = useTodoStore.getState().todos[0].id;
    useTodoStore.getState().toggleTodo(id);

    render(<TodoStats />);

    const completedLabel = screen.getByText('완료');
    const completedCard = completedLabel.closest('div');
    expect(within(completedCard!).getByText('1')).toBeInTheDocument();
  });

  it('완료 토글 후 진행 중 수치 카드에 올바른 숫자가 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '항목 1', priority: 'medium', category: '일반' });
    useTodoStore.getState().addTodo({ title: '항목 2', priority: 'medium', category: '일반' });
    const id = useTodoStore.getState().todos[0].id;
    useTodoStore.getState().toggleTodo(id);

    render(<TodoStats />);

    const activeLabel = screen.getByText('진행 중');
    const activeCard = activeLabel.closest('div');
    expect(within(activeCard!).getByText('1')).toBeInTheDocument();
  });

  it('할 일이 없을 때 진행률 바가 표시되지 않는다', () => {
    render(<TodoStats />);

    expect(screen.queryByText('진행률')).not.toBeInTheDocument();
  });

  it('할 일이 있을 때 진행률 바와 0%가 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '항목', priority: 'medium', category: '일반' });

    render(<TodoStats />);

    expect(screen.getByText('진행률')).toBeInTheDocument();
    expect(screen.getByText('0%')).toBeInTheDocument();
  });

  it('모든 항목이 완료되면 진행률 100%가 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '항목', priority: 'medium', category: '일반' });
    const id = useTodoStore.getState().todos[0].id;
    useTodoStore.getState().toggleTodo(id);

    render(<TodoStats />);

    expect(screen.getByText('100%')).toBeInTheDocument();
  });

  it('2개 중 1개 완료 시 진행률 50%가 표시된다', () => {
    useTodoStore.getState().addTodo({ title: '항목 1', priority: 'medium', category: '일반' });
    useTodoStore.getState().addTodo({ title: '항목 2', priority: 'medium', category: '일반' });
    const id = useTodoStore.getState().todos[0].id;
    useTodoStore.getState().toggleTodo(id);

    render(<TodoStats />);

    expect(screen.getByText('50%')).toBeInTheDocument();
  });
});
