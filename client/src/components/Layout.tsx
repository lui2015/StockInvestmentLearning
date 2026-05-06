import { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useAuthStore } from '../store/auth';
import { useThemeStore, themes, ThemeName } from '../store/theme';
import './Layout.css';

export default function Layout() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [showThemePicker, setShowThemePicker] = useState(false);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="layout">
      <header className="header">
        <div className="container header-inner">
          <Link to="/" className="logo">
            <span className="logo-icon">📈</span>
            <span className="logo-text">股票学堂</span>
          </Link>
          <nav className="nav">
            <Link to="/courses" className="nav-link">课程中心</Link>
            <Link to="/community" className="nav-link">交流社区</Link>
            <Link to="/leaderboard" className="nav-link">排行榜</Link>
          </nav>
          <div className="header-actions">
            {/* Theme Switcher */}
            <div className="theme-switcher">
              <button className="btn btn-ghost btn-sm theme-btn" onClick={() => setShowThemePicker(!showThemePicker)}>
                {themes[theme].preview} 主题
              </button>
              {showThemePicker && (
                <div className="theme-dropdown">
                  {(Object.entries(themes) as [ThemeName, typeof themes[ThemeName]][]).map(([key, val]) => (
                    <button
                      key={key}
                      className={`theme-option ${theme === key ? 'active' : ''}`}
                      onClick={() => { setTheme(key); setShowThemePicker(false); }}
                    >
                      <span>{val.preview}</span>
                      <span>{val.label}</span>
                      {theme === key && <span className="theme-check">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {isAuthenticated && user ? (
              <div className="user-menu">
                {user.role === 'admin' && (
                  <Link to="/admin" className="btn btn-sm btn-outline">管理后台</Link>
                )}
                <Link to="/profile" className="user-info">
                  <span className="user-avatar">{user.avatar || user.nickname[0]}</span>
                  <span className="user-name">{user.nickname}</span>
                </Link>
                <button className="btn btn-ghost btn-sm" onClick={handleLogout}>退出</button>
              </div>
            ) : (
              <div className="auth-buttons">
                <Link to="/login" className="btn btn-outline btn-sm">登录</Link>
                <Link to="/register" className="btn btn-primary btn-sm">注册</Link>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="main">
        <Outlet />
      </main>
      <footer className="footer">
        <div className="container footer-inner">
          <p>© 2024 股票学堂 · 仅供学习交流，不构成投资建议</p>
        </div>
      </footer>
    </div>
  );
}
