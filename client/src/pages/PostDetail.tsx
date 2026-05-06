import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/auth';
import './PostDetail.css';

const categoryLabels: Record<string, string> = {
  experience: '经验分享', record: '实盘记录', question: '提问求助', insight: '投资心得', discussion: '热点讨论',
};

export default function PostDetail() {
  const { id } = useParams();
  const [post, setPost] = useState<any>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [commentText, setCommentText] = useState('');
  const [liked, setLiked] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const { isAuthenticated, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    api.get(`/posts/${id}`).then(res => setPost(res.data)).catch(console.error);
    api.get(`/comments/post/${id}`).then(res => setComments(res.data.comments || [])).catch(console.error);
    if (isAuthenticated) {
      api.get(`/posts/${id}/interactions`).then(res => {
        setLiked(res.data.liked);
        setFavorited(res.data.favorited);
      }).catch(() => {});
    }
  }, [id, isAuthenticated]);

  const handleLike = async () => {
    if (!isAuthenticated) return navigate('/login');
    const res = await api.post(`/posts/${id}/like`);
    setLiked(res.data.liked);
    setPost((p: any) => ({ ...p, like_count: p.like_count + (res.data.liked ? 1 : -1) }));
  };

  const handleFavorite = async () => {
    if (!isAuthenticated) return navigate('/login');
    const res = await api.post(`/posts/${id}/favorite`);
    setFavorited(res.data.favorited);
    setPost((p: any) => ({ ...p, favorite_count: p.favorite_count + (res.data.favorited ? 1 : -1) }));
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    try {
      const res = await api.post('/comments', { post_id: id, content: commentText });
      setComments([...comments, res.data]);
      setCommentText('');
      setPost((p: any) => ({ ...p, comment_count: p.comment_count + 1 }));
    } catch (err: any) {
      alert(err.response?.data?.error || '评论失败');
    }
  };

  if (!post) return <div className="container"><div className="empty"><p>加载中...</p></div></div>;

  return (
    <div className="container post-detail-page">
      <button className="btn btn-ghost" onClick={() => navigate(-1)}>← 返回社区</button>
      
      <article className="post-article">
        <div className="post-article-header">
          <div className="post-badges">
            {post.is_featured ? <span className="badge badge-warning">精华</span> : null}
            <span className="badge badge-secondary">{categoryLabels[post.category]}</span>
          </div>
          <h1>{post.title}</h1>
          <div className="post-author-info">
            <span className="post-author-avatar">{post.nickname?.[0]}</span>
            <div className="post-author-detail">
              <span className="post-author-name">{post.nickname}</span>
              <span className="post-author-meta">
                {post.level_info?.badge_icon} {post.level_info?.name} · {new Date(post.created_at).toLocaleDateString('zh-CN')}
              </span>
            </div>
          </div>
        </div>

        <div className="post-article-content" dangerouslySetInnerHTML={{ __html: post.content }} />

        <div className="post-interactions">
          <button className={`interaction-btn ${liked ? 'active' : ''}`} onClick={handleLike}>
            👍 {post.like_count}
          </button>
          <button className={`interaction-btn ${favorited ? 'active' : ''}`} onClick={handleFavorite}>
            ⭐ {post.favorite_count}
          </button>
          <span className="interaction-btn">👁 {post.view_count}</span>
        </div>
      </article>

      <div className="comments-section">
        <h3>评论 ({post.comment_count})</h3>
        
        {isAuthenticated && (
          <form className="comment-form" onSubmit={handleComment}>
            <textarea className="form-textarea" placeholder="写下你的评论..." value={commentText} onChange={e => setCommentText(e.target.value)} rows={3} />
            <button type="submit" className="btn btn-primary" disabled={!commentText.trim()}>发表评论</button>
          </form>
        )}

        <div className="comment-list">
          {comments.map(comment => (
            <div key={comment.id} className="comment-item">
              <div className="comment-header">
                <span className="comment-avatar">{comment.nickname?.[0]}</span>
                <div className="comment-author">
                  <span className="comment-name">{comment.nickname}</span>
                  <span className="comment-badge">{comment.level_info?.badge_icon} {comment.level_info?.name}</span>
                </div>
                <span className="comment-time">{new Date(comment.created_at).toLocaleDateString('zh-CN')}</span>
              </div>
              <div className="comment-body">{comment.content}</div>
            </div>
          ))}
          {comments.length === 0 && <div className="empty"><p>暂无评论，来说两句吧</p></div>}
        </div>
      </div>
    </div>
  );
}
