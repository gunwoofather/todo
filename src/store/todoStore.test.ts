import { describe, it, expect, beforeEach } from 'vitest';
import { useTodoStore } from './todoStore';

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

describe('todoStore', () => {
  beforeEach(() => {
    resetStore();
  });

  describe('addTodo', () => {
    it('새 할 일이 목록 맨 앞에 추가된다', () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '첫 번째', priority: 'medium', category: '일반' });
      addTodo({ title: '두 번째', priority: 'high', category: '업무' });

      const { todos } = useTodoStore.getState();
      expect(todos[0].title).toBe('두 번째');
      expect(todos[1].title).toBe('첫 번째');
    });

    it('추가된 할 일은 completed: false로 초기화된다', () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '테스트', priority: 'low', category: '일반' });

      const { todos } = useTodoStore.getState();
      expect(todos[0].completed).toBe(false);
    });

    it('추가된 할 일에 createdAt과 updatedAt이 설정된다', () => {
      const before = new Date().toISOString();
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '타임스탬프 테스트', priority: 'medium', category: '일반' });
      const after = new Date().toISOString();

      const { todos } = useTodoStore.getState();
      expect(todos[0].createdAt >= before).toBe(true);
      expect(todos[0].createdAt <= after).toBe(true);
      expect(todos[0].updatedAt).toBe(todos[0].createdAt);
    });

    it('description과 dueDate가 선택적으로 저장된다', () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({
        title: '상세 항목',
        description: '설명 내용',
        priority: 'high',
        category: '업무',
        dueDate: '2026-12-31',
      });

      const { todos } = useTodoStore.getState();
      expect(todos[0].description).toBe('설명 내용');
      expect(todos[0].dueDate).toBe('2026-12-31');
    });
  });

  describe('toggleTodo', () => {
    it('미완료 상태의 할 일을 완료로 전환한다', () => {
      const { addTodo, toggleTodo } = useTodoStore.getState();
      addTodo({ title: '토글 테스트', priority: 'medium', category: '일반' });

      const id = useTodoStore.getState().todos[0].id;
      toggleTodo(id);

      expect(useTodoStore.getState().todos[0].completed).toBe(true);
    });

    it('완료 상태의 할 일을 다시 미완료로 전환한다', () => {
      const { addTodo, toggleTodo } = useTodoStore.getState();
      addTodo({ title: '토글 반복', priority: 'medium', category: '일반' });

      const id = useTodoStore.getState().todos[0].id;
      toggleTodo(id);
      toggleTodo(id);

      expect(useTodoStore.getState().todos[0].completed).toBe(false);
    });

    it('토글 시 updatedAt이 갱신된다', async () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '시간 갱신 테스트', priority: 'medium', category: '일반' });

      const originalUpdatedAt = useTodoStore.getState().todos[0].updatedAt;
      await new Promise((r) => setTimeout(r, 5));

      const id = useTodoStore.getState().todos[0].id;
      useTodoStore.getState().toggleTodo(id);

      expect(useTodoStore.getState().todos[0].updatedAt > originalUpdatedAt).toBe(true);
    });

    it('다른 할 일의 상태에 영향을 주지 않는다', () => {
      const { addTodo, toggleTodo } = useTodoStore.getState();
      addTodo({ title: '항목 A', priority: 'medium', category: '일반' });
      addTodo({ title: '항목 B', priority: 'medium', category: '일반' });

      const todos = useTodoStore.getState().todos;
      toggleTodo(todos[0].id);

      expect(useTodoStore.getState().todos[0].completed).toBe(true);
      expect(useTodoStore.getState().todos[1].completed).toBe(false);
    });
  });

  describe('deleteTodo', () => {
    it('지정한 id의 할 일을 삭제한다', () => {
      const { addTodo, deleteTodo } = useTodoStore.getState();
      addTodo({ title: '삭제할 항목', priority: 'low', category: '일반' });
      addTodo({ title: '유지할 항목', priority: 'high', category: '일반' });

      // addTodo는 맨 앞에 추가하므로 todos[0]='유지할 항목', todos[1]='삭제할 항목'
      const idToDelete = useTodoStore.getState().todos.find((t) => t.title === '삭제할 항목')!.id;
      deleteTodo(idToDelete);

      const { todos } = useTodoStore.getState();
      expect(todos).toHaveLength(1);
      expect(todos[0].title).toBe('유지할 항목');
    });

    it('존재하지 않는 id로 삭제 시 목록이 변하지 않는다', () => {
      const { addTodo, deleteTodo } = useTodoStore.getState();
      addTodo({ title: '항목', priority: 'medium', category: '일반' });

      deleteTodo('non-existent-id');

      expect(useTodoStore.getState().todos).toHaveLength(1);
    });
  });

  describe('updateTodo', () => {
    it('지정한 id의 할 일 제목을 수정한다', () => {
      const { addTodo, updateTodo } = useTodoStore.getState();
      addTodo({ title: '원본 제목', priority: 'medium', category: '일반' });

      const id = useTodoStore.getState().todos[0].id;
      updateTodo(id, { title: '수정된 제목' });

      expect(useTodoStore.getState().todos[0].title).toBe('수정된 제목');
    });

    it('수정 시 updatedAt이 갱신된다', async () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '수정 시간 테스트', priority: 'medium', category: '일반' });

      const originalUpdatedAt = useTodoStore.getState().todos[0].updatedAt;
      await new Promise((r) => setTimeout(r, 5));

      const id = useTodoStore.getState().todos[0].id;
      useTodoStore.getState().updateTodo(id, { priority: 'high' });

      expect(useTodoStore.getState().todos[0].updatedAt > originalUpdatedAt).toBe(true);
    });

    it('수정하지 않은 필드는 그대로 유지된다', () => {
      const { addTodo, updateTodo } = useTodoStore.getState();
      addTodo({ title: '원본', priority: 'medium', category: '업무', description: '설명' });

      const id = useTodoStore.getState().todos[0].id;
      updateTodo(id, { title: '새 제목' });

      const updated = useTodoStore.getState().todos[0];
      expect(updated.priority).toBe('medium');
      expect(updated.category).toBe('업무');
      expect(updated.description).toBe('설명');
    });
  });

  describe('clearCompleted', () => {
    it('완료된 항목을 모두 삭제한다', () => {
      const { addTodo, toggleTodo, clearCompleted } = useTodoStore.getState();
      addTodo({ title: '미완료 항목', priority: 'medium', category: '일반' });
      addTodo({ title: '완료 항목 1', priority: 'medium', category: '일반' });
      addTodo({ title: '완료 항목 2', priority: 'medium', category: '일반' });

      const todos = useTodoStore.getState().todos;
      toggleTodo(todos[0].id);
      toggleTodo(todos[1].id);

      clearCompleted();

      const remaining = useTodoStore.getState().todos;
      expect(remaining).toHaveLength(1);
      expect(remaining[0].completed).toBe(false);
    });

    it('완료 항목이 없으면 아무것도 삭제하지 않는다', () => {
      const { addTodo, clearCompleted } = useTodoStore.getState();
      addTodo({ title: '항목 1', priority: 'medium', category: '일반' });
      addTodo({ title: '항목 2', priority: 'medium', category: '일반' });

      clearCompleted();

      expect(useTodoStore.getState().todos).toHaveLength(2);
    });
  });

  describe('getFilteredTodos', () => {
    beforeEach(() => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '미완료 업무', priority: 'high', category: '업무' });
      addTodo({ title: '미완료 개인', priority: 'low', category: '개인' });
      addTodo({ title: '완료 항목', priority: 'medium', category: '업무' });

      const todos = useTodoStore.getState().todos;
      useTodoStore.getState().toggleTodo(todos[0].id); // '완료 항목' 완료 처리
    });

    it('filter=all 이면 모든 항목을 반환한다', () => {
      useTodoStore.setState({ filter: 'all' });
      expect(useTodoStore.getState().getFilteredTodos()).toHaveLength(3);
    });

    it('filter=active 이면 미완료 항목만 반환한다', () => {
      useTodoStore.setState({ filter: 'active' });
      const result = useTodoStore.getState().getFilteredTodos();
      expect(result.every((t) => !t.completed)).toBe(true);
    });

    it('filter=completed 이면 완료 항목만 반환한다', () => {
      useTodoStore.setState({ filter: 'completed' });
      const result = useTodoStore.getState().getFilteredTodos();
      expect(result.every((t) => t.completed)).toBe(true);
    });

    it('priorityFilter로 우선순위가 일치하는 항목만 반환한다', () => {
      useTodoStore.setState({ priorityFilter: 'low' });
      const result = useTodoStore.getState().getFilteredTodos();
      expect(result.every((t) => t.priority === 'low')).toBe(true);
    });

    it('categoryFilter로 카테고리가 일치하는 항목만 반환한다', () => {
      useTodoStore.setState({ categoryFilter: '개인' });
      const result = useTodoStore.getState().getFilteredTodos();
      expect(result.every((t) => t.category === '개인')).toBe(true);
    });

    it('searchQuery로 제목이 포함된 항목만 반환한다', () => {
      useTodoStore.setState({ searchQuery: '개인' });
      const result = useTodoStore.getState().getFilteredTodos();
      expect(result).toHaveLength(1);
      expect(result[0].title).toBe('미완료 개인');
    });

    it('searchQuery는 대소문자를 구분하지 않는다', () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: 'TypeScript 학습', priority: 'medium', category: '공부' });

      useTodoStore.setState({ searchQuery: 'typescript' });
      const result = useTodoStore.getState().getFilteredTodos();
      expect(result.some((t) => t.title === 'TypeScript 학습')).toBe(true);
    });

    it('searchQuery로 설명에서도 검색된다', () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '항목 제목', description: '숨겨진 키워드', priority: 'medium', category: '일반' });

      useTodoStore.setState({ searchQuery: '숨겨진' });
      const result = useTodoStore.getState().getFilteredTodos();
      expect(result.some((t) => t.description === '숨겨진 키워드')).toBe(true);
    });

    it('복합 필터를 동시에 적용한다', () => {
      useTodoStore.setState({ filter: 'active', categoryFilter: '업무' });
      const result = useTodoStore.getState().getFilteredTodos();
      expect(result.every((t) => !t.completed && t.category === '업무')).toBe(true);
    });
  });

  describe('getCategories', () => {
    it('할 일이 없으면 빈 배열을 반환한다', () => {
      expect(useTodoStore.getState().getCategories()).toEqual([]);
    });

    it('중복 없는 카테고리 목록을 반환한다', () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '항목 1', priority: 'medium', category: '업무' });
      addTodo({ title: '항목 2', priority: 'medium', category: '업무' });
      addTodo({ title: '항목 3', priority: 'medium', category: '개인' });

      const categories = useTodoStore.getState().getCategories();
      expect(categories).toHaveLength(2);
      expect(categories).toContain('업무');
      expect(categories).toContain('개인');
    });
  });

  describe('getStats', () => {
    it('할 일이 없으면 모든 수치가 0이다', () => {
      const stats = useTodoStore.getState().getStats();
      expect(stats).toEqual({ total: 0, completed: 0, active: 0 });
    });

    it('할 일 추가 시 total과 active가 증가한다', () => {
      const { addTodo } = useTodoStore.getState();
      addTodo({ title: '항목 1', priority: 'medium', category: '일반' });
      addTodo({ title: '항목 2', priority: 'medium', category: '일반' });

      const stats = useTodoStore.getState().getStats();
      expect(stats.total).toBe(2);
      expect(stats.active).toBe(2);
      expect(stats.completed).toBe(0);
    });

    it('완료 토글 시 completed와 active 수치가 올바르게 갱신된다', () => {
      const { addTodo, toggleTodo } = useTodoStore.getState();
      addTodo({ title: '항목 1', priority: 'medium', category: '일반' });
      addTodo({ title: '항목 2', priority: 'medium', category: '일반' });

      const id = useTodoStore.getState().todos[0].id;
      toggleTodo(id);

      const stats = useTodoStore.getState().getStats();
      expect(stats.total).toBe(2);
      expect(stats.completed).toBe(1);
      expect(stats.active).toBe(1);
    });
  });

  describe('필터 상태 변경', () => {
    it('setFilter로 상태 필터를 변경한다', () => {
      useTodoStore.getState().setFilter('completed');
      expect(useTodoStore.getState().filter).toBe('completed');
    });

    it('setPriorityFilter로 우선순위 필터를 변경한다', () => {
      useTodoStore.getState().setPriorityFilter('high');
      expect(useTodoStore.getState().priorityFilter).toBe('high');
    });

    it('setCategoryFilter로 카테고리 필터를 변경한다', () => {
      useTodoStore.getState().setCategoryFilter('업무');
      expect(useTodoStore.getState().categoryFilter).toBe('업무');
    });

    it('setSearchQuery로 검색어를 변경한다', () => {
      useTodoStore.getState().setSearchQuery('테스트');
      expect(useTodoStore.getState().searchQuery).toBe('테스트');
    });
  });
});
