import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useTodoStore } from '@/store/todoStore';
import TodoFilter from './TodoFilter';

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

describe('TodoFilter', () => {
  beforeEach(() => {
    resetStore();
  });

  describe('상태 필터', () => {
    it('진행 중/완료 버튼이 렌더링된다', () => {
      render(<TodoFilter />);

      expect(screen.getByRole('button', { name: '진행 중' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '완료' })).toBeInTheDocument();
    });

    it('전체 버튼이 상태 필터와 우선순위 필터에 각각 하나씩 존재한다', () => {
      render(<TodoFilter />);

      const allButtons = screen.getAllByRole('button', { name: '전체' });
      // 상태 필터 전체 + 우선순위 필터 전체 = 2개
      expect(allButtons).toHaveLength(2);
    });

    it('기본 상태에서 상태 필터 전체 버튼이 활성화 스타일을 가진다', () => {
      render(<TodoFilter />);

      const allButtons = screen.getAllByRole('button', { name: '전체' });
      // 상태 필터 전체 버튼(첫 번째)이 활성화 상태
      expect(allButtons[0]).toHaveClass('bg-violet-600');
    });

    it('진행 중 버튼 클릭 시 filter가 active로 변경된다', async () => {
      const user = userEvent.setup();
      render(<TodoFilter />);

      await user.click(screen.getByRole('button', { name: '진행 중' }));

      expect(useTodoStore.getState().filter).toBe('active');
    });

    it('완료 버튼 클릭 시 filter가 completed로 변경된다', async () => {
      const user = userEvent.setup();
      render(<TodoFilter />);

      await user.click(screen.getByRole('button', { name: '완료' }));

      expect(useTodoStore.getState().filter).toBe('completed');
    });

    it('상태 필터 전체 버튼 클릭 시 filter가 all로 변경된다', async () => {
      const user = userEvent.setup();
      useTodoStore.setState({ filter: 'completed' });
      render(<TodoFilter />);

      const allButtons = screen.getAllByRole('button', { name: '전체' });
      await user.click(allButtons[0]); // 상태 필터 전체 버튼

      expect(useTodoStore.getState().filter).toBe('all');
    });
  });

  describe('우선순위 필터', () => {
    it('높음/보통/낮음 버튼이 렌더링된다', () => {
      render(<TodoFilter />);

      expect(screen.getByRole('button', { name: '높음' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '보통' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '낮음' })).toBeInTheDocument();
    });

    it('높음 버튼 클릭 시 priorityFilter가 high로 변경된다', async () => {
      const user = userEvent.setup();
      render(<TodoFilter />);

      await user.click(screen.getByRole('button', { name: '높음' }));

      expect(useTodoStore.getState().priorityFilter).toBe('high');
    });

    it('낮음 버튼 클릭 시 priorityFilter가 low로 변경된다', async () => {
      const user = userEvent.setup();
      render(<TodoFilter />);

      await user.click(screen.getByRole('button', { name: '낮음' }));

      expect(useTodoStore.getState().priorityFilter).toBe('low');
    });

    it('우선순위 필터 전체 버튼 클릭 시 priorityFilter가 all로 변경된다', async () => {
      const user = userEvent.setup();
      useTodoStore.setState({ priorityFilter: 'high' });
      render(<TodoFilter />);

      const allButtons = screen.getAllByRole('button', { name: '전체' });
      await user.click(allButtons[1]); // 우선순위 필터 전체 버튼

      expect(useTodoStore.getState().priorityFilter).toBe('all');
    });
  });

  describe('완료 항목 삭제', () => {
    it('완료 항목 삭제 버튼이 렌더링된다', () => {
      render(<TodoFilter />);

      expect(screen.getByRole('button', { name: '완료 항목 삭제' })).toBeInTheDocument();
    });

    it('완료 항목 삭제 버튼 클릭 시 완료된 항목이 제거된다', async () => {
      const user = userEvent.setup();

      useTodoStore.getState().addTodo({ title: '미완료', priority: 'medium', category: '일반' });
      useTodoStore.getState().addTodo({ title: '완료할 항목', priority: 'medium', category: '일반' });
      const id = useTodoStore.getState().todos[0].id;
      useTodoStore.getState().toggleTodo(id);

      render(<TodoFilter />);
      await user.click(screen.getByRole('button', { name: '완료 항목 삭제' }));

      const todos = useTodoStore.getState().todos;
      expect(todos.every((t) => !t.completed)).toBe(true);
    });
  });

  describe('카테고리 필터', () => {
    it('카테고리가 없으면 카테고리 필터 영역이 표시되지 않는다', () => {
      render(<TodoFilter />);

      expect(screen.queryByText('카테고리:')).not.toBeInTheDocument();
    });

    it('할 일 추가 후 해당 카테고리 버튼이 표시된다', () => {
      useTodoStore.getState().addTodo({ title: '항목', priority: 'medium', category: '업무' });

      render(<TodoFilter />);

      expect(screen.getByText('카테고리:')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: '업무' })).toBeInTheDocument();
    });

    it('카테고리 버튼 클릭 시 categoryFilter가 변경된다', async () => {
      const user = userEvent.setup();
      useTodoStore.getState().addTodo({ title: '항목', priority: 'medium', category: '개인' });

      render(<TodoFilter />);
      await user.click(screen.getByRole('button', { name: '개인' }));

      expect(useTodoStore.getState().categoryFilter).toBe('개인');
    });
  });
});
