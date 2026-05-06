import { useState, useEffect } from 'react';
import api from '../utils/api';
import './Leaderboard.css';

export default function Leaderboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [type, setType] = useState('total');
  const [levels, setLevels] = useState<any[]>([]);

  useEffect(() => {
    api.get('/points/levels').then(res => setLevels(res.data)).catch(console.error);
  }, []);

  useEffect(() => {
    api.get('/users/leaderboard', { params: { type } })
      .then(res => setUsers(res.data || []))
      .catch(console.error);
  }, [type]);

  const getLevelInfo = (level: number) => levels.find(l => l.id === level);

  return (
    <div className="container leaderboard-page">
      <h1>🏆 排行榜</h1>
      <div className="leaderboard-tabs">
        <button className={`btn ${type === 'total' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setType('total')}>总积分</button>
        <button className={`btn ${type === 'weekly' ? 'btn-primary' : 'btn-outline'}`} onClick={() => setType('weekly')}>本周</button>
      </div>

      <div className="leaderboard-table">
        <div className="leaderboard-header-row">
          <span className="lb-rank">排名</span>
          <span className="lb-user">用户</span>
          <span className="lb-level">等级</span>
          <span className="lb-points">积分</span>
        </div>
        {users.map((user, index) => {
          const levelInfo = getLevelInfo(user.level);
          return (
            <div key={user.id} className={`leaderboard-row ${index < 3 ? 'top-' + (index + 1) : ''}`}>
              <span className="lb-rank">
                {index < 3 ? ['🥇', '🥈', '🥉'][index] : index + 1}
              </span>
              <span className="lb-user">
                <span className="lb-avatar">{user.nickname[0]}</span>
                {user.nickname}
              </span>
              <span className="lb-level">{levelInfo?.badge_icon} {levelInfo?.name}</span>
              <span className="lb-points">{type === 'total' ? user.total_points : user.period_points} 分</span>
            </div>
          );
        })}
        {users.length === 0 && <div className="empty"><p>暂无数据</p></div>}
      </div>
    </div>
  );
}
