import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useTodoStore } from '@/store/todoStore';
import TodoSearch from './TodoSearch';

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

describe('TodoSearch', () => {
  beforeEach(() => {
    resetStore();
  });

  it('검색 입력창이 렌더링된다', () => {
    render(<TodoSearch />);
    expect(screen.getByPlaceholderText('할 일 검색...')).toBeInTheDocument();
  });

  it('검색어를 입력하면 스토어의 searchQuery가 갱신된다', async () => {
    const user = userEvent.setup();
    render(<TodoSearch />);

    const input = screen.getByPlaceholderText('할 일 검색...');
    await user.type(input, '업무');

    expect(useTodoStore.getState().searchQuery).toBe('업무');
  });

  it('검색어가 없을 때 X 버튼이 표시되지 않는다', () => {
    render(<TodoSearch />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('검색어가 있을 때 X 버튼이 표시된다', async () => {
    const user = userEvent.setup();
    render(<TodoSearch />);

    const input = screen.getByPlaceholderText('할 일 검색...');
    await user.type(input, '검색어');

    expect(screen.getByRole('button')).toBeInTheDocument();
  });

  it('X 버튼 클릭 시 검색어가 초기화된다', async () => {
    const user = userEvent.setup();
    useTodoStore.setState({ searchQuery: '기존 검색어' });
    render(<TodoSearch />);

    const clearButton = screen.getByRole('button');
    await user.click(clearButton);

    expect(useTodoStore.getState().searchQuery).toBe('');
  });

  it('스토어의 searchQuery와 입력창이 동기화된다', () => {
    useTodoStore.setState({ searchQuery: '초기값' });
    render(<TodoSearch />);

    const input = screen.getByPlaceholderText('할 일 검색...');
    expect(input).toHaveValue('초기값');
  });
});
