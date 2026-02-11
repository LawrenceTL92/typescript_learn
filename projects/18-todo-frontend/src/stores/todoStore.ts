/**
 * 项目 18：待办事项前端 - 待办状态管理 (Zustand)
 *
 * 管理列表和任务的 CRUD 操作
 * 类似 Java 的 @Service 单例 Bean
 */
import { create } from 'zustand';
import { listService } from '../services/listService';
import { taskService } from '../services/taskService';
import type { TodoList } from '../types/list';
import type { Task, TaskFilter, CreateTaskInput, UpdateTaskInput } from '../types/task';

interface TodoState {
  // ===== 列表状态 =====
  /** 所有列表 */
  lists: TodoList[];
  /** 当前选中的列表 ID */
  currentListId: string | null;
  /** 列表加载状态 */
  listsLoading: boolean;

  // ===== 任务状态 =====
  /** 当前列表的任务 */
  tasks: Task[];
  /** 任务加载状态 */
  tasksLoading: boolean;
  /** 过滤条件 */
  filter: TaskFilter;

  // ===== 错误 =====
  error: string | null;

  // ===== 列表操作 =====
  /** 加载所有列表 */
  fetchLists: () => Promise<void>;
  /** 创建列表 */
  createList: (name: string) => Promise<void>;
  /** 删除列表 */
  deleteList: (id: string) => Promise<void>;
  /** 选择列表 */
  selectList: (listId: string | null) => void;

  // ===== 任务操作 =====
  /** 加载任务 */
  fetchTasks: () => Promise<void>;
  /** 创建任务 */
  createTask: (title: string) => Promise<void>;
  /** 更新任务 */
  updateTask: (id: string, input: UpdateTaskInput) => Promise<void>;
  /** 删除任务 */
  deleteTask: (id: string) => Promise<void>;
  /** 切换任务完成状态 */
  toggleTask: (id: string) => Promise<void>;
  /** 设置过滤器 */
  setFilter: (filter: TaskFilter) => void;
}

export const useTodoStore = create<TodoState>((set, get) => ({
  // 初始状态
  lists: [],
  currentListId: null,
  listsLoading: false,
  tasks: [],
  tasksLoading: false,
  filter: 'all',
  error: null,

  // ===== 列表操作 =====
  fetchLists: async () => {
    try {
      set({ listsLoading: true, error: null });
      const lists = await listService.getAll();
      set({ lists, listsLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '加载列表失败',
        listsLoading: false,
      });
    }
  },

  createList: async (name) => {
    try {
      const newList = await listService.create({ name });
      set(state => ({ lists: [...state.lists, newList] }));
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '创建列表失败' });
    }
  },

  deleteList: async (id) => {
    try {
      await listService.delete(id);
      set(state => ({
        lists: state.lists.filter(l => l.id !== id),
        currentListId: state.currentListId === id ? null : state.currentListId,
      }));
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '删除列表失败' });
    }
  },

  selectList: (listId) => {
    set({ currentListId: listId });
    // 选择列表后加载任务
    get().fetchTasks();
  },

  // ===== 任务操作 =====
  fetchTasks: async () => {
    const { currentListId } = get();
    try {
      set({ tasksLoading: true, error: null });
      const tasks = currentListId
        ? await taskService.getByListId(currentListId)
        : await taskService.getAll();
      set({ tasks, tasksLoading: false });
    } catch (err) {
      set({
        error: err instanceof Error ? err.message : '加载任务失败',
        tasksLoading: false,
      });
    }
  },

  createTask: async (title) => {
    const { currentListId } = get();
    if (!currentListId) {
      set({ error: '请先选择一个列表' });
      return;
    }
    try {
      const input: CreateTaskInput = { title, listId: currentListId };
      const newTask = await taskService.create(input);
      set(state => ({ tasks: [...state.tasks, newTask] }));
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '创建任务失败' });
    }
  },

  updateTask: async (id, input) => {
    try {
      const updated = await taskService.update(id, input);
      set(state => ({
        tasks: state.tasks.map(t => (t.id === id ? updated : t)),
      }));
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '更新任务失败' });
    }
  },

  deleteTask: async (id) => {
    try {
      await taskService.delete(id);
      set(state => ({
        tasks: state.tasks.filter(t => t.id !== id),
      }));
    } catch (err) {
      set({ error: err instanceof Error ? err.message : '删除任务失败' });
    }
  },

  toggleTask: async (id) => {
    const task = get().tasks.find(t => t.id === id);
    if (!task) return;
    await get().updateTask(id, { completed: !task.completed });
  },

  setFilter: (filter) => {
    set({ filter });
  },
}));
