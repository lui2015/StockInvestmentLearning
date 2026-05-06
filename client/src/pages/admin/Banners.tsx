import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './Admin.css';

export default function AdminBanners() {
  const [banners, setBanners] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editBanner, setEditBanner] = useState<any>(null);
  const [form, setForm] = useState({
    title: '',
    subtitle: '',
    image_url: '',
    link_url: '',
    link_text: '',
    bg_gradient: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
    sort_order: 0,
    is_active: true,
  });

  const loadBanners = () => {
    api.get('/admin/banners').then(res => setBanners(res.data || [])).catch(console.error);
  };

  useEffect(() => { loadBanners(); }, []);

  const openCreate = () => {
    setEditBanner(null);
    setForm({
      title: '', subtitle: '', image_url: '', link_url: '', link_text: '',
      bg_gradient: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)',
      sort_order: banners.length, is_active: true,
    });
    setShowModal(true);
  };

  const openEdit = (banner: any) => {
    setEditBanner(banner);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle || '',
      image_url: banner.image_url || '',
      link_url: banner.link_url || '',
      link_text: banner.link_text || '',
      bg_gradient: banner.bg_gradient || '',
      sort_order: banner.sort_order,
      is_active: !!banner.is_active,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      if (editBanner) {
        await api.put(`/admin/banners/${editBanner.id}`, form);
      } else {
        await api.post('/admin/banners', form);
      }
      setShowModal(false);
      loadBanners();
    } catch (err: any) {
      alert(err.response?.data?.error || '操作失败');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定删除此Banner？')) return;
    await api.delete(`/admin/banners/${id}`);
    loadBanners();
  };

  const presetGradients = [
    { label: '赛博蓝紫', value: 'linear-gradient(135deg, #0f0c29 0%, #302b63 50%, #24243e 100%)' },
    { label: '深海蓝', value: 'linear-gradient(135deg, #000428 0%, #004e92 100%)' },
    { label: '霓虹紫', value: 'linear-gradient(135deg, #1a002e 0%, #6a0572 50%, #0f0c29 100%)' },
    { label: '暗夜红', value: 'linear-gradient(135deg, #1a0000 0%, #6b0000 50%, #1a0000 100%)' },
    { label: '科技绿', value: 'linear-gradient(135deg, #001510 0%, #00594f 50%, #001510 100%)' },
    { label: '日落橙', value: 'linear-gradient(135deg, #1a0a00 0%, #b44d00 50%, #1a0a00 100%)' },
  ];

  return (
    <div>
      <div className="admin-toolbar">
        <div className="admin-toolbar-left">
          <h2>Banner 管理</h2>
          <span style={{fontSize:'13px',color:'var(--text-light)'}}>配置首页轮播图</span>
        </div>
        <div className="admin-toolbar-right">
          <button className="btn btn-primary" onClick={openCreate}>+ 新建 Banner</button>
        </div>
      </div>

      <div className="banner-admin-list">
        {banners.map((banner, index) => (
          <div key={banner.id} className="banner-admin-item">
            <div className="banner-admin-preview" style={{ background: banner.bg_gradient }}>
              <div className="banner-admin-preview-text">
                <strong>{banner.title}</strong>
                <span>{banner.subtitle}</span>
              </div>
            </div>
            <div className="banner-admin-info">
              <div className="banner-admin-meta">
                <span className={`badge ${banner.is_active ? 'badge-success' : 'badge-danger'}`}>
                  {banner.is_active ? '启用' : '禁用'}
                </span>
                <span className="tag">排序: {banner.sort_order}</span>
                {banner.link_url && <span className="tag">链接: {banner.link_url}</span>}
              </div>
              <div className="banner-admin-actions">
                <button className="btn btn-sm btn-outline" onClick={() => openEdit(banner)}>编辑</button>
                <button className="btn btn-sm btn-danger" onClick={() => handleDelete(banner.id)}>删除</button>
              </div>
            </div>
          </div>
        ))}
        {banners.length === 0 && (
          <div className="empty"><p>暂无Banner，点击上方按钮添加</p></div>
        )}
      </div>

      {showModal && (
        <div className="admin-modal-overlay" onClick={() => setShowModal(false)}>
          <div className="admin-modal" onClick={e => e.stopPropagation()} style={{maxWidth:'650px'}}>
            <h3>{editBanner ? '编辑 Banner' : '新建 Banner'}</h3>
            <div className="form-group">
              <label className="form-label">标题 *</label>
              <input className="form-input" value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Banner主标题" />
            </div>
            <div className="form-group">
              <label className="form-label">副标题</label>
              <input className="form-input" value={form.subtitle} onChange={e => setForm({...form, subtitle: e.target.value})} placeholder="Banner副标题/描述" />
            </div>
            <div className="form-group">
              <label className="form-label">背景渐变</label>
              <div className="gradient-presets">
                {presetGradients.map(g => (
                  <button key={g.value} className={`gradient-preset ${form.bg_gradient === g.value ? 'active' : ''}`}
                    style={{background: g.value}} title={g.label}
                    onClick={() => setForm({...form, bg_gradient: g.value})} />
                ))}
              </div>
              <input className="form-input" value={form.bg_gradient} onChange={e => setForm({...form, bg_gradient: e.target.value})} placeholder="自定义CSS渐变" style={{marginTop:'8px'}} />
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px'}}>
              <div className="form-group">
                <label className="form-label">跳转链接</label>
                <input className="form-input" value={form.link_url} onChange={e => setForm({...form, link_url: e.target.value})} placeholder="/courses" />
              </div>
              <div className="form-group">
                <label className="form-label">按钮文字</label>
                <input className="form-input" value={form.link_text} onChange={e => setForm({...form, link_text: e.target.value})} placeholder="开始学习" />
              </div>
            </div>
            <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'12px'}}>
              <div className="form-group">
                <label className="form-label">排序（越小越靠前）</label>
                <input type="number" className="form-input" value={form.sort_order} onChange={e => setForm({...form, sort_order: parseInt(e.target.value) || 0})} />
              </div>
              <div className="form-group">
                <label className="form-label">状态</label>
                <select className="form-select" value={form.is_active ? 'true' : 'false'} onChange={e => setForm({...form, is_active: e.target.value === 'true'})}>
                  <option value="true">启用</option>
                  <option value="false">禁用</option>
                </select>
              </div>
            </div>
            {/* Preview */}
            <div className="form-group">
              <label className="form-label">预览</label>
              <div className="banner-preview-box" style={{background: form.bg_gradient}}>
                <strong>{form.title || 'Banner标题'}</strong>
                <span>{form.subtitle || '副标题描述'}</span>
              </div>
            </div>
            <div className="admin-modal-actions">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={handleSave}>保存</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
