import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useTodoStore } from '@/store/todoStore';
import TodoItem from './TodoItem';
import { Todo } from '@/types/todo';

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

const makeTodo = (overrides: Partial<Todo> = {}): Todo => ({
  id: 'test-id-1',
  title: '테스트 할 일',
  description: undefined,
  completed: false,
  priority: 'medium',
  category: '일반',
  dueDate: undefined,
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  ...overrides,
});

describe('TodoItem', () => {
  beforeEach(() => {
    resetStore();
  });

  describe('렌더링', () => {
    it('할 일 제목이 표시된다', () => {
      render(<TodoItem todo={makeTodo({ title: '오늘의 할 일' })} />);
      expect(screen.getByText('오늘의 할 일')).toBeInTheDocument();
    });

    it('설명이 있으면 표시된다', () => {
      render(<TodoItem todo={makeTodo({ description: '상세 설명 내용' })} />);
      expect(screen.getByText('상세 설명 내용')).toBeInTheDocument();
    });

    it('설명이 없으면 설명 영역이 표시되지 않는다', () => {
      render(<TodoItem todo={makeTodo({ description: undefined })} />);
      expect(screen.queryByText('상세 설명 내용')).not.toBeInTheDocument();
    });

    it('우선순위 배지가 올바르게 표시된다', () => {
      render(<TodoItem todo={makeTodo({ priority: 'high' })} />);
      expect(screen.getByText('높음')).toBeInTheDocument();
    });

    it('medium 우선순위 배지가 표시된다', () => {
      render(<TodoItem todo={makeTodo({ priority: 'medium' })} />);
      expect(screen.getByText('보통')).toBeInTheDocument();
    });

    it('low 우선순위 배지가 표시된다', () => {
      render(<TodoItem todo={makeTodo({ priority: 'low' })} />);
      expect(screen.getByText('낮음')).toBeInTheDocument();
    });

    it('카테고리 배지가 표시된다', () => {
      render(<TodoItem todo={makeTodo({ category: '업무' })} />);
      expect(screen.getByText('업무')).toBeInTheDocument();
    });

    it('마감일이 있으면 날짜가 표시된다', () => {
      render(<TodoItem todo={makeTodo({ dueDate: '2099-12-31' })} />);
      expect(screen.getByText(/12월|Dec/)).toBeInTheDocument();
    });

    it('마감일이 없으면 날짜 영역이 표시되지 않는다', () => {
      render(<TodoItem todo={makeTodo({ dueDate: undefined })} />);
      expect(screen.queryByText('기한 초과')).not.toBeInTheDocument();
    });
  });

  describe('완료 상태', () => {
    it('완료 상태이면 제목에 line-through 스타일이 적용된다', () => {
      render(<TodoItem todo={makeTodo({ completed: true })} />);
      const title = screen.getByText('테스트 할 일');
      expect(title).toHaveClass('line-through');
    });

    it('미완료 상태이면 line-through 스타일이 없다', () => {
      render(<TodoItem todo={makeTodo({ completed: false })} />);
      const title = screen.getByText('테스트 할 일');
      expect(title).not.toHaveClass('line-through');
    });
  });

  describe('기한 초과', () => {
    it('과거 마감일이 있고 미완료이면 기한 초과 텍스트가 표시된다', () => {
      render(<TodoItem todo={makeTodo({ dueDate: '2020-01-01', completed: false })} />);
      expect(screen.getByText(/기한 초과/)).toBeInTheDocument();
    });

    it('과거 마감일이 있어도 완료 상태이면 기한 초과 표시가 없다', () => {
      render(<TodoItem todo={makeTodo({ dueDate: '2020-01-01', completed: true })} />);
      expect(screen.queryByText(/기한 초과/)).not.toBeInTheDocument();
    });

    it('미래 마감일이면 기한 초과 표시가 없다', () => {
      render(<TodoItem todo={makeTodo({ dueDate: '2099-12-31', completed: false })} />);
      expect(screen.queryByText(/기한 초과/)).not.toBeInTheDocument();
    });
  });

  describe('완료 토글', () => {
    it('체크박스 클릭 시 스토어의 toggleTodo가 호출된다', async () => {
      const user = userEvent.setup();
      useTodoStore.getState().addTodo({ title: '토글 테스트', priority: 'medium', category: '일반' });
      const todo = useTodoStore.getState().todos[0];

      render(<TodoItem todo={todo} />);

      const checkbox = screen.getByRole('checkbox');
      await user.click(checkbox);

      expect(useTodoStore.getState().todos[0].completed).toBe(true);
    });
  });

  describe('삭제', () => {
    it('삭제 버튼 첫 클릭 시 title이 확인 문구로 바뀐다', async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={makeTodo()} />);

      const deleteButton = screen.getByTitle('삭제');
      await user.click(deleteButton);

      expect(screen.getByTitle('한 번 더 클릭하면 삭제됩니다')).toBeInTheDocument();
    });

    it('삭제 버튼 두 번 클릭 시 스토어에서 항목이 제거된다', async () => {
      const user = userEvent.setup();
      useTodoStore.getState().addTodo({ title: '삭제 테스트', priority: 'medium', category: '일반' });
      const todo = useTodoStore.getState().todos[0];

      render(<TodoItem todo={todo} />);

      const deleteButton = screen.getByTitle('삭제');
      await user.click(deleteButton);
      const confirmButton = screen.getByTitle('한 번 더 클릭하면 삭제됩니다');
      await user.click(confirmButton);

      expect(useTodoStore.getState().todos).toHaveLength(0);
    });
  });

  describe('수정 모달', () => {
    it('수정 버튼 클릭 시 EditTodoModal이 열린다', async () => {
      const user = userEvent.setup();
      render(<TodoItem todo={makeTodo()} />);

      const editButton = screen.getByRole('button', { name: '' });
      await user.click(editButton.closest('button[class*="hover:text-violet"]') ?? editButton);

      // dialog 요소(모달)가 나타남
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });
  });
});
