/**
 * 项目 17：书签管理前端
 * 根组件 - 组合所有子组件，管理应用状态
 */
import { useState } from 'react';
import { useBookmarks } from './hooks/useBookmarks';
import { BookmarkCard } from './components/BookmarkCard';
import { BookmarkForm } from './components/BookmarkForm';
import { SearchBar } from './components/SearchBar';
import { TagFilter } from './components/TagFilter';
import type { Bookmark, CreateBookmarkInput } from './types/bookmark';

function App() {
  const {
    bookmarks,
    loading,
    error,
    addBookmark,
    updateBookmark,
    deleteBookmark,
    refresh,
  } = useBookmarks();

  // 搜索关键词
  const [searchKeyword, setSearchKeyword] = useState('');
  // 选中的过滤标签
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  // 正在编辑的书签（null 表示新建模式）
  const [editingBookmark, setEditingBookmark] = useState<Bookmark | null>(null);
  // 是否显示表单
  const [showForm, setShowForm] = useState(false);

  // 提取所有不重复的标签
  const allTags = [...new Set(bookmarks.flatMap(b => b.tags))].sort();

  // 过滤书签：搜索 + 标签过滤
  const filteredBookmarks = bookmarks.filter(bookmark => {
    // 搜索过滤
    const matchSearch =
      !searchKeyword ||
      bookmark.title.toLowerCase().includes(searchKeyword.toLowerCase()) ||
      bookmark.url.toLowerCase().includes(searchKeyword.toLowerCase());

    // 标签过滤
    const matchTag = !selectedTag || bookmark.tags.includes(selectedTag);

    return matchSearch && matchTag;
  });

  // 处理表单提交
  const handleFormSubmit = async (input: CreateBookmarkInput) => {
    if (editingBookmark) {
      await updateBookmark(editingBookmark.id, input);
    } else {
      await addBookmark(input);
    }
    setShowForm(false);
    setEditingBookmark(null);
  };

  // 处理编辑
  const handleEdit = (bookmark: Bookmark) => {
    setEditingBookmark(bookmark);
    setShowForm(true);
  };

  // 处理删除
  const handleDelete = async (id: string) => {
    if (window.confirm('确定要删除这个书签吗？')) {
      await deleteBookmark(id);
    }
  };

  // 处理取消
  const handleCancel = () => {
    setShowForm(false);
    setEditingBookmark(null);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>书签管理</h1>
        <button
          className="btn btn-primary"
          onClick={() => {
            setEditingBookmark(null);
            setShowForm(true);
          }}
        >
          添加书签
        </button>
      </header>

      <div className="app-toolbar">
        <SearchBar onSearch={setSearchKeyword} />
        <TagFilter
          tags={allTags}
          selectedTag={selectedTag}
          onSelectTag={setSelectedTag}
        />
      </div>

      {/* 添加/编辑表单 */}
      {showForm && (
        <BookmarkForm
          initialData={editingBookmark ?? undefined}
          onSubmit={handleFormSubmit}
          onCancel={handleCancel}
        />
      )}

      {/* 加载状态 */}
      {loading && <div className="loading">加载中...</div>}

      {/* 错误状态 */}
      {error && (
        <div className="error-message">
          <p>加载失败: {error}</p>
          <button onClick={refresh}>重试</button>
        </div>
      )}

      {/* 书签列表 */}
      {!loading && !error && (
        <>
          <p className="result-count">
            共 {filteredBookmarks.length} 个书签
            {selectedTag && `（标签: ${selectedTag}）`}
            {searchKeyword && `（搜索: ${searchKeyword}）`}
          </p>
          {filteredBookmarks.length === 0 ? (
            <div className="empty-state">
              <p>暂无书签</p>
              {(searchKeyword || selectedTag) && (
                <p>尝试清除搜索条件或标签过滤</p>
              )}
            </div>
          ) : (
            <div className="bookmark-grid">
              {filteredBookmarks.map(bookmark => (
                <BookmarkCard
                  key={bookmark.id}
                  bookmark={bookmark}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
