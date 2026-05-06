import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './Admin.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>({});

  useEffect(() => {
    api.get('/admin/stats').then(res => setStats(res.data)).catch(console.error);
  }, []);

  const statCards = [
    { label: '用户总数', value: stats.user_count || 0, icon: '👥', color: '#457b9d' },
    { label: '课程总数', value: stats.course_count || 0, icon: '📚', color: '#2a9d8f' },
    { label: '帖子总数', value: stats.post_count || 0, icon: '📝', color: '#e9c46a' },
    { label: '评论总数', value: stats.comment_count || 0, icon: '💬', color: '#f4a261' },
    { label: '今日新增用户', value: stats.today_users || 0, icon: '🆕', color: '#e76f51' },
    { label: '今日新增帖子', value: stats.today_posts || 0, icon: '📰', color: '#264653' },
    { label: '待审核帖子', value: stats.pending_posts || 0, icon: '⏳', color: '#e63946' },
    { label: '待处理举报', value: stats.pending_reports || 0, icon: '🚨', color: '#c1121f' },
  ];

  return (
    <div className="admin-dashboard">
      <div className="stats-grid">
        {statCards.map((card, i) => (
          <div key={i} className="stat-card" style={{ borderLeftColor: card.color }}>
            <div className="stat-card-icon">{card.icon}</div>
            <div className="stat-card-info">
              <span className="stat-card-value">{card.value}</span>
              <span className="stat-card-label">{card.label}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
