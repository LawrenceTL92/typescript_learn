/**
 * 项目 17：书签管理前端 - 书签卡片组件
 *
 * 展示单个书签的信息，提供编辑和删除操作
 */
import type { Bookmark } from '../types/bookmark';

interface BookmarkCardProps {
  /** 书签数据 */
  bookmark: Bookmark;
  /** 点击编辑时的回调 */
  onEdit: (bookmark: Bookmark) => void;
  /** 点击删除时的回调 */
  onDelete: (id: string) => void;
}

export function BookmarkCard({ bookmark, onEdit, onDelete }: BookmarkCardProps) {
  // 格式化日期
  const formattedDate = new Date(bookmark.createdAt).toLocaleDateString('zh-CN');

  return (
    <div className="bookmark-card">
      <div className="bookmark-card-header">
        <h3 className="bookmark-title">
          <a href={bookmark.url} target="_blank" rel="noopener noreferrer">
            {bookmark.title}
          </a>
        </h3>
        <div className="bookmark-actions">
          <button
            className="btn btn-small"
            onClick={() => onEdit(bookmark)}
            title="编辑"
          >
            编辑
          </button>
          <button
            className="btn btn-small btn-danger"
            onClick={() => onDelete(bookmark.id)}
            title="删除"
          >
            删除
          </button>
        </div>
      </div>

      <p className="bookmark-url">{bookmark.url}</p>

      {bookmark.description && (
        <p className="bookmark-description">{bookmark.description}</p>
      )}

      <div className="bookmark-footer">
        {bookmark.tags.length > 0 && (
          <div className="bookmark-tags">
            {bookmark.tags.map(tag => (
              <span key={tag} className="tag">
                {tag}
              </span>
            ))}
          </div>
        )}
        <span className="bookmark-date">{formattedDate}</span>
      </div>
    </div>
  );
}
