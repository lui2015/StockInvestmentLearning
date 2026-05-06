import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './Admin.css';

export default function AdminUsers() {
  const [users, setUsers] = useState<any[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showPointsModal, setShowPointsModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [pointsAdjust, setPointsAdjust] = useState({ points: 0, description: '' });

  const loadUsers = () => {
    api.get('/admin/users', { params: { page, limit: 20, search: search || undefined } })
      .then(res => { setUsers(res.data.users || []); setTotal(res.data.total || 0); })
      .catch(console.error);
  };

  useEffect(() => { loadUsers(); }, [page, search]);

  const handleStatus = async (userId: string, status: string) => {
    const label = status === 'banned' ? '封禁' : status === 'muted' ? '禁言' : '激活';
    if (!confirm(`确定${label}此用户？`)) return;
    await api.put(`/admin/users/${userId}/status`, { status });
    loadUsers();
  };

  const openPointsModal = (user: any) => {
    setSelectedUser(user);
    setPointsAdjust({ points: 0, description: '' });
    setShowPointsModal(true);
  };

  const handleAdjustPoints = async () => {
    if (!pointsAdjust.points) return alert('请输入积分数');
    await api.put(`/admin/users/${selectedUser.id}/points`, pointsAdjust);
    setShowPointsModal(false);
    loadUsers();
  };

  const statusLabels: Record<string, string> = { active: '正常', banned: '已封禁', muted: '已禁言' };
  const roleLabels: Record<string, string> = { user: '用户', admin: '管理员' };

  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <input className="admin-search" placeholder="搜索用户..." value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
      </div>

      <div className="admin-table">
        <table>
          <thead>
            <tr>
              <th>用户</th>
              <th>邮箱</th>
              <th>角色</th>
              <th>等级</th>
              <th>积分</th>
              <th>状态</th>
              <th>注册时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td><strong>{user.nickname}</strong></td>
                <td>{user.email}</td>
                <td><span className={`badge ${user.role === 'admin' ? 'badge-primary' : 'badge-secondary'}`}>{roleLabels[user.role]}</span></td>
                <td>Lv.{user.level}</td>
                <td>{user.total_points}</td>
                <td>
                  <span className={`badge ${user.status === 'active' ? 'badge-success' : 'badge-danger'}`}>
                    {statusLabels[user.status]}
                  </span>
                </td>
                <td>{new Date(user.created_at).toLocaleDateString('zh-CN')}</td>
                <td>
                  <div style={{display:'flex',gap:'4px'}}>
                    <button className="btn btn-sm btn-outline" onClick={() => openPointsModal(user)}>调整积分</button>
                    {user.status === 'active' ? (
                      <>
                        <button className="btn btn-sm btn-outline" onClick={() => handleStatus(user.id, 'muted')}>禁言</button>
                        <button className="btn btn-sm btn-danger" onClick={() => handleStatus(user.id, 'banned')}>封禁</button>
                      </>
                    ) : (
                      <button className="btn btn-sm btn-success" onClick={() => handleStatus(user.id, 'active')}>解封</button>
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

      {showPointsModal && (
        <div className="admin-modal-overlay" onClick={() => setShowPointsModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()}>
            <h3>调整积分 - {selectedUser?.nickname}</h3>
            <p style={{fontSize:'13px',color:'var(--text-light)',marginBottom:'16px'}}>当前积分：{selectedUser?.total_points}</p>
            <div className="form-group">
              <label className="form-label">积分变动（正数加分，负数减分）</label>
              <input type="number" className="form-input" value={pointsAdjust.points} onChange={e => setPointsAdjust({...pointsAdjust, points: parseInt(e.target.value) || 0})} />
            </div>
            <div className="form-group">
              <label className="form-label">原因</label>
              <input className="form-input" value={pointsAdjust.description} onChange={e => setPointsAdjust({...pointsAdjust, description: e.target.value})} placeholder="请输入调整原因" />
            </div>
            <div className="admin-modal-actions">
              <button className="btn btn-outline" onClick={() => setShowPointsModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={handleAdjustPoints}>确认调整</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
