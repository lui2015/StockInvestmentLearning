import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import './AdminLayout.css';

export default function AdminLayout() {
  const { user, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();

  if (!isAuthenticated || user?.role !== 'admin') {
    return (
      <div className="admin-unauthorized">
        <h2>无权访问</h2>
        <p>您需要管理员权限才能访问此页面</p>
        <Link to="/login" className="btn btn-primary">去登录</Link>
      </div>
    );
  }

  const menuItems = [
    { path: '/admin', label: '仪表盘', icon: '📊' },
    { path: '/admin/banners', label: 'Banner管理', icon: '🖼️' },
    { path: '/admin/courses', label: '课程管理', icon: '📚' },
    { path: '/admin/posts', label: '帖子管理', icon: '📝' },
    { path: '/admin/users', label: '用户管理', icon: '👥' },
    { path: '/admin/settings', label: '系统设置', icon: '⚙️' },
  ];

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">
          <Link to="/">📈 管理后台</Link>
        </div>
        <nav className="admin-nav">
          {menuItems.map(item => (
            <Link
              key={item.path}
              to={item.path}
              className={`admin-nav-item ${location.pathname === item.path ? 'active' : ''}`}
            >
              <span className="admin-nav-icon">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
        <div className="admin-sidebar-footer">
          <Link to="/" className="btn btn-outline btn-sm" style={{width: '100%'}}>返回前台</Link>
        </div>
      </aside>
      <div className="admin-main">
        <header className="admin-header">
          <h1 className="admin-page-title">
            {menuItems.find(i => i.path === location.pathname)?.label || '管理后台'}
          </h1>
          <div className="admin-user">
            <span>{user?.nickname}</span>
          </div>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
