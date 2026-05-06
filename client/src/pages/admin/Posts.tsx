import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './Admin.css';

export default function AdminPosts() {
  const [posts, setPosts] = useState<any[]>([]);
  const [status, setStatus] = useState('all');
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const loadPosts = () => {
    api.get('/admin/posts', { params: { status, page, limit: 20 } })
      .then(res => { setPosts(res.data.posts || []); setTotal(res.data.total || 0); })
      .catch(console.error);
  };

  useEffect(() => { loadPosts(); }, [status, page]);

  const handleStatus = async (id: string, newStatus: string) => {
    await api.put(`/admin/posts/${id}/status`, { status: newStatus });
    loadPosts();
  };

  const handleFeatured = async (id: string, is_featured: boolean) => {
    await api.put(`/admin/posts/${id}/status`, { is_featured });
    loadPosts();
  };

  const handlePinned = async (id: string, is_pinned: boolean) => {
    await api.put(`/admin/posts/${id}/status`, { is_pinned });
    loadPosts();
  };

  const categoryLabels: Record<string, string> = {
    experience: '经验分享', record: '实盘记录', question: '提问求助', insight: '投资心得', discussion: '热点讨论',
  };
  const statusLabels: Record<string, string> = { pending: '待审核', published: '已发布', rejected: '已拒绝', deleted: '已删除' };

  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          {['all', 'pending', 'published', 'rejected'].map(s => (
            <button key={s} className={`btn btn-sm ${status === s ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => { setStatus(s); setPage(1); }}>
              {s === 'all' ? '全部' : statusLabels[s]}
            </button>
          ))}
        </div>
      </div>

      <div className="admin-table">
        <table>
          <thead>
            <tr>
              <th>标题</th>
              <th>作者</th>
              <th>分类</th>
              <th>状态</th>
              <th>互动</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {posts.map(post => (
              <tr key={post.id}>
                <td>
                  <div style={{maxWidth: '300px'}}>
                    {post.is_pinned ? '📌 ' : ''}{post.is_featured ? '⭐ ' : ''}
                    <strong>{post.title}</strong>
                  </div>
                </td>
                <td>{post.nickname}</td>
                <td>{categoryLabels[post.category] || post.category}</td>
                <td>
                  <span className={`badge ${post.status === 'published' ? 'badge-success' : post.status === 'pending' ? 'badge-warning' : 'badge-danger'}`}>
                    {statusLabels[post.status]}
                  </span>
                </td>
                <td>👍{post.like_count} 💬{post.comment_count}</td>
                <td>
                  <div style={{display:'flex',gap:'4px',flexWrap:'wrap'}}>
                    {post.status === 'pending' && (
                      <>
                        <button className="btn btn-sm btn-success" onClick={() => handleStatus(post.id, 'published')}>通过</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleStatus(post.id, 'rejected')}>拒绝</button>
                      </>
                    )}
                    {post.status === 'published' && (
                      <>
                        <button className="btn btn-sm btn-outline" onClick={() => handleFeatured(post.id, !post.is_featured)}>
                          {post.is_featured ? '取消精华' : '设为精华'}
                        </button>
                        <button className="btn btn-sm btn-outline" onClick={() => handlePinned(post.id, !post.is_pinned)}>
                          {post.is_pinned ? '取消置顶' : '置顶'}
                        </button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleStatus(post.id, 'deleted')}>删除</button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {total > 20 && (
        <div className="pagination">
          <button disabled={page <= 1} onClick={() => setPage(page - 1)}>上一页</button>
          <span>第 {page} 页</span>
          <button disabled={page * 20 >= total} onClick={() => setPage(page + 1)}>下一页</button>
        </div>
      )}
    </div>
  );
}
