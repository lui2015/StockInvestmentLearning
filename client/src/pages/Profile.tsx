import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../utils/api';
import { useAuthStore } from '../store/auth';
import './Profile.css';

export default function Profile() {
  const { id } = useParams();
  const { user: currentUser, isAuthenticated, fetchUser } = useAuthStore();
  const [profile, setProfile] = useState<any>(null);
  const [records, setRecords] = useState<any[]>([]);
  const [pointRecords, setPointRecords] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('learning');
  const [levels, setLevels] = useState<any[]>([]);

  const userId = id || currentUser?.id;
  const isOwn = !id || id === currentUser?.id;

  useEffect(() => {
    if (userId) {
      api.get(`/users/profile/${userId}`).then(res => setProfile(res.data)).catch(console.error);
    }
    api.get('/points/levels').then(res => setLevels(res.data)).catch(console.error);
    if (isOwn && isAuthenticated) {
      api.get('/users/learning-records').then(res => setRecords(res.data)).catch(console.error);
      api.get('/points/records').then(res => setPointRecords(res.data.records || [])).catch(console.error);
    }
  }, [userId, isOwn, isAuthenticated]);

  if (!profile) return <div className="container"><div className="empty"><p>加载中...</p></div></div>;

  const currentLevel = levels.find((l: any) => l.id === profile.level);
  const nextLevel = levels.find((l: any) => l.id === profile.level + 1);
  const progressToNext = nextLevel
    ? Math.round(((profile.total_points - (currentLevel?.min_points || 0)) / (nextLevel.min_points - (currentLevel?.min_points || 0))) * 100)
    : 100;

  return (
    <div className="container profile-page">
      <div className="profile-header">
        <div className="profile-avatar">{profile.nickname[0]}</div>
        <div className="profile-info">
          <h1>{profile.nickname}</h1>
          <p className="profile-bio">{profile.bio || '这个人很懒，什么都没写'}</p>
          <div className="profile-stats">
            <div className="profile-stat">
              <span className="profile-stat-value">{profile.total_points}</span>
              <span className="profile-stat-label">积分</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-value">{profile.post_count}</span>
              <span className="profile-stat-label">帖子</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-value">{profile.follower_count}</span>
              <span className="profile-stat-label">粉丝</span>
            </div>
            <div className="profile-stat">
              <span className="profile-stat-value">{profile.following_count}</span>
              <span className="profile-stat-label">关注</span>
            </div>
          </div>
        </div>
        <div className="profile-level-card">
          <div className="level-badge">
            <span className="level-icon">{currentLevel?.badge_icon || '📖'}</span>
            <span className="level-name">{currentLevel?.name || '书生'}</span>
          </div>
          <div className="level-progress">
            <div className="progress-info">
              <span>Lv.{profile.level}</span>
              {nextLevel && <span>Lv.{profile.level + 1} ({nextLevel.name})</span>}
            </div>
            <div className="progress-bar">
              <div className="progress-fill" style={{ width: `${progressToNext}%` }}></div>
            </div>
            {nextLevel && <p className="level-tip">还需 {nextLevel.min_points - profile.total_points} 积分升级</p>}
          </div>
        </div>
      </div>

      {isOwn && (
        <>
          <div className="tabs">
            <button className={`tab ${activeTab === 'learning' ? 'active' : ''}`} onClick={() => setActiveTab('learning')}>学习记录</button>
            <button className={`tab ${activeTab === 'points' ? 'active' : ''}`} onClick={() => setActiveTab('points')}>积分明细</button>
          </div>

          {activeTab === 'learning' && (
            <div className="profile-section">
              {records.length === 0 ? (
                <div className="empty"><p>暂无学习记录，快去学习吧！</p></div>
              ) : (
                <div className="learning-list">
                  {records.map((r: any) => (
                    <div key={r.id} className="learning-item">
                      <div className="learning-item-info">
                        <h4>{r.lesson_title}</h4>
                        <p>{r.course_title}</p>
                      </div>
                      <span className={`badge ${r.status === 'completed' ? 'badge-success' : 'badge-warning'}`}>
                        {r.status === 'completed' ? '已完成' : '学习中'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'points' && (
            <div className="profile-section">
              {pointRecords.length === 0 ? (
                <div className="empty"><p>暂无积分记录</p></div>
              ) : (
                <div className="point-list">
                  {pointRecords.map((r: any) => (
                    <div key={r.id} className="point-item">
                      <span className="point-desc">{r.description}</span>
                      <span className={`point-value ${r.points > 0 ? 'positive' : 'negative'}`}>
                        {r.points > 0 ? '+' : ''}{r.points}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
