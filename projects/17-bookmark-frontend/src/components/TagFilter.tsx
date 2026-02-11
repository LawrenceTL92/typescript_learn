/**
 * 项目 17：书签管理前端 - 标签过滤组件
 *
 * 展示所有可用标签，点击标签过滤书签列表
 * 支持选中和取消选中
 */

interface TagFilterProps {
  /** 所有可用的标签 */
  tags: string[];
  /** 当前选中的标签 */
  selectedTag: string | null;
  /** 选择标签的回调（传 null 表示取消过滤） */
  onSelectTag: (tag: string | null) => void;
}

export function TagFilter({ tags, selectedTag, onSelectTag }: TagFilterProps) {
  if (tags.length === 0) {
    return null;
  }

  return (
    <div className="tag-filter">
      <span className="tag-filter-label">标签过滤:</span>
      <button
        className={`tag-btn ${selectedTag === null ? 'active' : ''}`}
        onClick={() => onSelectTag(null)}
      >
        全部
      </button>
      {tags.map(tag => (
        <button
          key={tag}
          className={`tag-btn ${selectedTag === tag ? 'active' : ''}`}
          onClick={() => onSelectTag(selectedTag === tag ? null : tag)}
        >
          {tag}
        </button>
      ))}
    </div>
  );
}
