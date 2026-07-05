import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useTodoStore } from '@/store/todoStore';
import TodoForm from './TodoForm';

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

describe('TodoForm', () => {
  beforeEach(() => {
    resetStore();
  });

  it('제목 입력창과 추가 버튼이 렌더링된다', () => {
    render(<TodoForm />);

    expect(screen.getByPlaceholderText('새로운 할 일을 추가하세요...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /추가/ })).toBeInTheDocument();
  });

  it('제목 없이 제출하면 오류 메시지가 표시된다', async () => {
    const user = userEvent.setup();
    render(<TodoForm />);

    await user.click(screen.getByRole('button', { name: /추가/ }));

    await waitFor(() => {
      expect(screen.getByText('할 일 제목을 입력해 주세요')).toBeInTheDocument();
    });
  });

  it('제목을 입력하고 제출하면 스토어에 할 일이 추가된다', async () => {
    const user = userEvent.setup();
    render(<TodoForm />);

    const input = screen.getByPlaceholderText('새로운 할 일을 추가하세요...');
    await user.type(input, '새 할 일 제목');
    await user.click(screen.getByRole('button', { name: /추가/ }));

    await waitFor(() => {
      expect(useTodoStore.getState().todos).toHaveLength(1);
      expect(useTodoStore.getState().todos[0].title).toBe('새 할 일 제목');
    });
  });

  it('제출 후 입력창이 초기화된다', async () => {
    const user = userEvent.setup();
    render(<TodoForm />);

    const input = screen.getByPlaceholderText('새로운 할 일을 추가하세요...');
    await user.type(input, '임시 제목');
    await user.click(screen.getByRole('button', { name: /추가/ }));

    await waitFor(() => {
      expect(input).toHaveValue('');
    });
  });

  it('100자를 초과하는 제목 입력 시 오류 메시지가 표시된다', async () => {
    const user = userEvent.setup();
    render(<TodoForm />);

    const longTitle = 'a'.repeat(101);
    const input = screen.getByPlaceholderText('새로운 할 일을 추가하세요...');
    await user.type(input, longTitle);
    await user.click(screen.getByRole('button', { name: /추가/ }));

    await waitFor(() => {
      expect(screen.getByText('제목은 100자 이내로 입력해 주세요')).toBeInTheDocument();
    });
  });

  it('제목 입력창에 포커스 시 상세 옵션 영역이 펼쳐진다', async () => {
    const user = userEvent.setup();
    render(<TodoForm />);

    expect(screen.queryByText('설명 (선택)')).not.toBeInTheDocument();

    const input = screen.getByPlaceholderText('새로운 할 일을 추가하세요...');
    await user.click(input);

    expect(screen.getByText('설명 (선택)')).toBeInTheDocument();
  });

  it('제출 후 상세 옵션 영역이 접힌다', async () => {
    const user = userEvent.setup();
    render(<TodoForm />);

    const input = screen.getByPlaceholderText('새로운 할 일을 추가하세요...');
    await user.click(input);
    await user.type(input, '할 일');
    await user.click(screen.getByRole('button', { name: /추가/ }));

    await waitFor(() => {
      expect(screen.queryByText('설명 (선택)')).not.toBeInTheDocument();
    });
  });

  it('카테고리를 입력하지 않으면 기본값 일반으로 추가된다', async () => {
    const user = userEvent.setup();
    render(<TodoForm />);

    const input = screen.getByPlaceholderText('새로운 할 일을 추가하세요...');
    await user.type(input, '카테고리 없는 항목');
    await user.click(screen.getByRole('button', { name: /추가/ }));

    await waitFor(() => {
      expect(useTodoStore.getState().todos[0].category).toBe('일반');
    });
  });
});
