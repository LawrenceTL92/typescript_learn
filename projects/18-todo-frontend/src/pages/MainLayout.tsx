/**
 * 项目 18：待办事项前端 - 主布局页面
 *
 * 包含侧边栏（列表导航）和主内容区（任务列表）
 * 类似 Java Swing 的 BorderLayout
 */
import { useEffect, useState } from 'react';
import { useAuthStore } from '../stores/authStore';
import { useTodoStore } from '../stores/todoStore';
import type { TaskFilter } from '../types/task';

export function MainLayout() {
  const user = useAuthStore(state => state.user);
  const logout = useAuthStore(state => state.logout);

  const lists = useTodoStore(state => state.lists);
  const currentListId = useTodoStore(state => state.currentListId);
  const tasks = useTodoStore(state => state.tasks);
  const filter = useTodoStore(state => state.filter);
  const fetchLists = useTodoStore(state => state.fetchLists);
  const createList = useTodoStore(state => state.createList);
  const selectList = useTodoStore(state => state.selectList);
  const createTask = useTodoStore(state => state.createTask);
  const toggleTask = useTodoStore(state => state.toggleTask);
  const deleteTask = useTodoStore(state => state.deleteTask);
  const setFilter = useTodoStore(state => state.setFilter);

  const [newListName, setNewListName] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');

  // 加载列表
  useEffect(() => {
    fetchLists();
  }, [fetchLists]);

  // 过滤任务
  const filteredTasks = tasks.filter(task => {
    if (filter === 'active') return !task.completed;
    if (filter === 'completed') return task.completed;
    return true;
  });

  // 统计
  const activeCount = tasks.filter(t => !t.completed).length;
  const completedCount = tasks.filter(t => t.completed).length;

  // 创建列表
  const handleCreateList = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    createList(newListName.trim());
    setNewListName('');
  };

  // 创建任务
  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    createTask(newTaskTitle.trim());
    setNewTaskTitle('');
  };

  // 过滤按钮配置
  const filterButtons: Array<{ key: TaskFilter; label: string; count: number }> = [
    { key: 'all', label: '全部', count: tasks.length },
    { key: 'active', label: '未完成', count: activeCount },
    { key: 'completed', label: '已完成', count: completedCount },
  ];

  return (
    <div className="main-layout">
      {/* ===== 侧边栏 ===== */}
      <aside className="sidebar">
        {/* 用户信息 */}
        <div className="sidebar-header">
          <span className="username">{user?.username ?? '用户'}</span>
          <button className="btn btn-small" onClick={logout}>
            退出
          </button>
        </div>

        {/* 列表导航 */}
        <nav className="list-nav">
          <h3>我的列表</h3>
          <ul>
            {lists.map(list => (
              <li
                key={list.id}
                className={`list-item ${currentListId === list.id ? 'active' : ''}`}
                onClick={() => selectList(list.id)}
              >
                <span>{list.name}</span>
                <span className="list-count">{list.taskCount}</span>
              </li>
            ))}
          </ul>

          {/* 新建列表 */}
          <form onSubmit={handleCreateList} className="new-list-form">
            <input
              value={newListName}
              onChange={e => setNewListName(e.target.value)}
              placeholder="新建列表..."
            />
          </form>
        </nav>
      </aside>

      {/* ===== 主内容区 ===== */}
      <main className="content">
        {currentListId ? (
          <>
            {/* 新任务输入 */}
            <form onSubmit={handleCreateTask} className="task-input">
              <input
                value={newTaskTitle}
                onChange={e => setNewTaskTitle(e.target.value)}
                placeholder="添加新任务，按回车提交..."
                autoFocus
              />
            </form>

            {/* 过滤器 */}
            <div className="task-filter">
              {filterButtons.map(({ key, label, count }) => (
                <button
                  key={key}
                  className={`filter-btn ${filter === key ? 'active' : ''}`}
                  onClick={() => setFilter(key)}
                >
                  {label} ({count})
                </button>
              ))}
            </div>

            {/* 任务列表 */}
            <ul className="task-list">
              {filteredTasks.map(task => (
                <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task.id)}
                  />
                  <span className="task-title">{task.title}</span>
                  <button
                    className="btn btn-small btn-danger"
                    onClick={() => deleteTask(task.id)}
                  >
                    删除
                  </button>
                </li>
              ))}
            </ul>

            {filteredTasks.length === 0 && (
              <p className="empty-state">暂无任务</p>
            )}
          </>
        ) : (
          <div className="empty-state">
            <p>请从左侧选择一个列表，或创建新列表</p>
          </div>
        )}
      </main>
    </div>
  );
}
