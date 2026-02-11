/**
 * 项目 17：书签管理前端 - 书签表单组件
 *
 * 用于添加和编辑书签，通过 initialData 区分模式
 * 演示受控表单组件和类型安全的事件处理
 */
import { useState } from 'react';
import type { Bookmark, CreateBookmarkInput } from '../types/bookmark';

interface BookmarkFormProps {
  /** 初始数据（编辑模式时传入） */
  initialData?: Bookmark;
  /** 表单提交回调 */
  onSubmit: (input: CreateBookmarkInput) => Promise<void>;
  /** 取消回调 */
  onCancel?: () => void;
}

export function BookmarkForm({ initialData, onSubmit, onCancel }: BookmarkFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [url, setUrl] = useState(initialData?.url ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [tagsInput, setTagsInput] = useState(initialData?.tags.join(', ') ?? '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditMode = !!initialData;

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    // 简单验证
    if (!title.trim()) {
      setError('标题不能为空');
      return;
    }
    if (!url.trim()) {
      setError('URL 不能为空');
      return;
    }

    // 解析标签（逗号分隔）
    const tags = tagsInput
      .split(',')
      .map(t => t.trim())
      .filter(t => t.length > 0);

    const input: CreateBookmarkInput = {
      title: title.trim(),
      url: url.trim(),
      description: description.trim() || undefined,
      tags,
    };

    try {
      setSubmitting(true);
      await onSubmit(input);
    } catch (err) {
      setError(err instanceof Error ? err.message : '提交失败');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bookmark-form-container">
      <h2>{isEditMode ? '编辑书签' : '添加书签'}</h2>
      <form className="bookmark-form" onSubmit={handleSubmit}>
        {error && <div className="form-error">{error}</div>}

        <div className="form-group">
          <label htmlFor="title">标题 *</label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTitle(e.target.value)}
            placeholder="输入书签标题"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="url">URL *</label>
          <input
            id="url"
            type="url"
            value={url}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUrl(e.target.value)}
            placeholder="https://example.com"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">描述</label>
          <textarea
            id="description"
            value={description}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setDescription(e.target.value)
            }
            placeholder="输入书签描述（可选）"
            rows={3}
          />
        </div>

        <div className="form-group">
          <label htmlFor="tags">标签</label>
          <input
            id="tags"
            type="text"
            value={tagsInput}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setTagsInput(e.target.value)}
            placeholder="用逗号分隔，如: react, typescript, 前端"
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? '提交中...' : isEditMode ? '保存' : '添加'}
          </button>
          {onCancel && (
            <button type="button" className="btn" onClick={onCancel}>
              取消
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
