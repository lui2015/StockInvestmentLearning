import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/auth';
import './Community.css';

const categoryLabels: Record<string, string> = {
  all: '全部',
  experience: '经验分享',
  record: '实盘记录',
  question: '提问求助',
  insight: '投资心得',
  discussion: '热点讨论',
};

const categoryIcons: Record<string, string> = {
  all: '📋',
  experience: '💡',
  record: '📊',
  question: '❓',
  insight: '🧠',
  discussion: '🔥',
};

export default function Community() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [posts, setPosts] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const { isAuthenticated } = useAuthStore();

  const currentCategory = searchParams.get('category') || 'all';
  const currentSort = searchParams.get('sort') || 'latest';
  const currentPage = parseInt(searchParams.get('page') || '1');

  useEffect(() => {
    setLoading(true);
    const params: any = { page: currentPage, limit: 20, sort: currentSort };
    if (currentCategory !== 'all') params.category = currentCategory;

    api.get('/posts', { params })
      .then(res => { setPosts(res.data.posts || []); setTotal(res.data.total || 0); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [currentCategory, currentSort, currentPage]);

  return (
    <div className="container community-page">
      {/* Header */}
      <div className="community-hero">
        <div className="community-hero-text">
          <h1>交流社区</h1>
          <p>分享投资心得，碰撞智慧火花</p>
        </div>
        {isAuthenticated && (
          <Link to="/create-post" className="btn btn-primary">✏️ 发布帖子</Link>
        )}
      </div>

      {/* Category Pills */}
      <div className="community-categories">
        {Object.entries(categoryLabels).map(([key, label]) => (
          <button key={key}
            className={`category-pill ${currentCategory === key ? 'active' : ''}`}
            onClick={() => { searchParams.set('category', key); searchParams.set('page', '1'); setSearchParams(searchParams); }}>
            <span className="category-pill-icon">{categoryIcons[key]}</span>
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Sort + Content */}
      <div className="community-content">
        <div className="community-sort-bar">
          <div className="sort-tabs">
            {[['latest', '🕐 最新'], ['hot', '🔥 最热'], ['featured', '⭐ 精华']].map(([key, label]) => (
              <button key={key}
                className={`sort-tab ${currentSort === key ? 'active' : ''}`}
                onClick={() => { searchParams.set('sort', key); setSearchParams(searchParams); }}>
                {label}
              </button>
            ))}
          </div>
          <span className="community-total">共 {total} 篇帖子</span>
        </div>

        {loading ? (
          <div className="empty"><p>加载中...</p></div>
        ) : posts.length === 0 ? (
          <div className="community-empty">
            <div className="empty-icon">📭</div>
            <p>暂无帖子</p>
            {isAuthenticated && <Link to="/create-post" className="btn btn-primary btn-sm">来发第一篇</Link>}
          </div>
        ) : (
          <div className="post-list-community">
            {posts.map(post => (
              <Link to={`/posts/${post.id}`} key={post.id} className="post-card-v2">
                <div className="post-card-v2-left">
                  <div className="post-card-v2-badges">
                    {post.is_pinned ? <span className="pin-badge">📌 置顶</span> : null}
                    {post.is_featured ? <span className="featured-badge">⭐ 精华</span> : null}
                  </div>
                  <h3 className="post-card-v2-title">{post.title}</h3>
                  <div className="post-card-v2-meta">
                    <div className="post-card-v2-author">
                      <span className="post-card-v2-avatar">{post.nickname?.[0]}</span>
                      <span className="post-card-v2-nickname">{post.nickname}</span>
                    </div>
                    <span className="post-card-v2-category">{categoryIcons[post.category]} {categoryLabels[post.category]}</span>
                  </div>
                </div>
                <div className="post-card-v2-stats">
                  <div className="post-stat-item">
                    <span className="post-stat-value">{post.view_count}</span>
                    <span className="post-stat-label">浏览</span>
                  </div>
                  <div className="post-stat-item">
                    <span className="post-stat-value">{post.like_count}</span>
                    <span className="post-stat-label">点赞</span>
                  </div>
                  <div className="post-stat-item">
                    <span className="post-stat-value">{post.comment_count}</span>
                    <span className="post-stat-label">评论</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {total > 20 && (
          <div className="pagination">
            <button disabled={currentPage <= 1} onClick={() => { searchParams.set('page', String(currentPage - 1)); setSearchParams(searchParams); }}>← 上一页</button>
            <span style={{color:'var(--text-light)', fontSize:'14px'}}>第 {currentPage} / {Math.ceil(total / 20)} 页</span>
            <button disabled={currentPage * 20 >= total} onClick={() => { searchParams.set('page', String(currentPage + 1)); setSearchParams(searchParams); }}>下一页 →</button>
          </div>
        )}
      </div>
    </div>
  );
}
