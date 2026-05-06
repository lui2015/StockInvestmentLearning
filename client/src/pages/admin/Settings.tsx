import { useState, useEffect } from 'react';
import api from '../../utils/api';
import './Admin.css';

export default function AdminSettings() {
  const [rules, setRules] = useState<any[]>([]);
  const [levels, setLevels] = useState<any[]>([]);
  const [stages, setStages] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('stages');

  useEffect(() => {
    api.get('/points/rules').then(res => setRules(res.data)).catch(console.error);
    api.get('/points/levels').then(res => setLevels(res.data)).catch(console.error);
    api.get('/admin/stages').then(res => setStages(res.data)).catch(console.error);
  }, []);

  const updateRule = async (id: string, field: string, value: number) => {
    await api.put(`/admin/point-rules/${id}`, { [field]: value });
    setRules(rules.map(r => r.id === id ? { ...r, [field]: value } : r));
  };

  const updateLevel = async (id: number, field: string, value: any) => {
    await api.put(`/admin/levels/${id}`, { [field]: value });
    setLevels(levels.map(l => l.id === id ? { ...l, [field]: value } : l));
  };

  // Stage operations
  const updateStageLabel = (index: number, label: string) => {
    const newStages = [...stages];
    newStages[index] = { ...newStages[index], label };
    setStages(newStages);
  };

  const updateStageKey = (index: number, key: string) => {
    const newStages = [...stages];
    newStages[index] = { ...newStages[index], key };
    setStages(newStages);
  };

  const addStage = () => {
    setStages([...stages, { key: `stage_${Date.now()}`, label: '新阶段' }]);
  };

  const removeStage = (index: number) => {
    if (stages.length <= 1) return alert('至少保留一个阶段');
    if (!confirm('确定删除此阶段？')) return;
    setStages(stages.filter((_, i) => i !== index));
  };

  const saveStages = async () => {
    try {
      await api.put('/admin/stages', { stages });
      alert('阶段设置保存成功！');
    } catch (err: any) {
      alert(err.response?.data?.error || '保存失败');
    }
  };

  return (
    <div>
      <div className="tabs" style={{marginBottom: '20px'}}>
        <button className={`tab ${activeTab === 'stages' ? 'active' : ''}`} onClick={() => setActiveTab('stages')}>阶段设置</button>
        <button className={`tab ${activeTab === 'rules' ? 'active' : ''}`} onClick={() => setActiveTab('rules')}>积分规则</button>
        <button className={`tab ${activeTab === 'levels' ? 'active' : ''}`} onClick={() => setActiveTab('levels')}>等级设置</button>
      </div>

      {/* Stages Tab */}
      {activeTab === 'stages' && (
        <div>
          <div className="admin-toolbar" style={{marginBottom:'16px'}}>
            <p style={{fontSize:'13px', color:'var(--text-light)'}}>配置课程中心的阶段筛选项，修改后点击"保存"生效</p>
            <div className="admin-toolbar-right">
              <button className="btn btn-outline btn-sm" onClick={addStage}>+ 添加阶段</button>
              <button className="btn btn-primary" onClick={saveStages}>保存阶段设置</button>
            </div>
          </div>
          <div className="admin-table">
            <table>
              <thead>
                <tr>
                  <th>序号</th>
                  <th>标识（key）</th>
                  <th>显示名称</th>
                  <th>操作</th>
                </tr>
              </thead>
              <tbody>
                {stages.map((stage, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>
                      <input className="form-input" style={{width:'160px'}}
                        value={stage.key}
                        onChange={e => updateStageKey(index, e.target.value)}
                        placeholder="英文标识" />
                    </td>
                    <td>
                      <input className="form-input" style={{width:'160px'}}
                        value={stage.label}
                        onChange={e => updateStageLabel(index, e.target.value)}
                        placeholder="显示名称" />
                    </td>
                    <td>
                      <button className="btn btn-sm btn-danger" onClick={() => removeStage(index)}>删除</button>
                    </td>
                  </tr>
                ))}
                {stages.length === 0 && (
                  <tr><td colSpan={4} style={{textAlign:'center', padding:'30px', color:'var(--text-lighter)'}}>暂无阶段配置</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Rules Tab */}
      {activeTab === 'rules' && (
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>行为</th>
                <th>描述</th>
                <th>积分</th>
                <th>每日上限</th>
              </tr>
            </thead>
            <tbody>
              {rules.map(rule => (
                <tr key={rule.id}>
                  <td><code style={{color:'var(--primary)', fontSize:'12px'}}>{rule.action_type}</code></td>
                  <td style={{color:'var(--text)'}}>{rule.description}</td>
                  <td>
                    <input type="number" className="form-input" style={{width:'80px'}}
                      value={rule.points}
                      onChange={e => updateRule(rule.id, 'points', parseInt(e.target.value) || 0)} />
                  </td>
                  <td>
                    <input type="number" className="form-input" style={{width:'80px'}}
                      value={rule.daily_limit}
                      onChange={e => updateRule(rule.id, 'daily_limit', parseInt(e.target.value) || 0)} />
                    {rule.daily_limit === 0 && <span style={{fontSize:'11px',color:'var(--text-lighter)',marginLeft:'4px'}}>无限制</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Levels Tab */}
      {activeTab === 'levels' && (
        <div className="admin-table">
          <table>
            <thead>
              <tr>
                <th>等级</th>
                <th>名称</th>
                <th>图标</th>
                <th>所需积分</th>
              </tr>
            </thead>
            <tbody>
              {levels.map(level => (
                <tr key={level.id}>
                  <td style={{color:'var(--text)'}}>Lv.{level.id}</td>
                  <td>
                    <input className="form-input" style={{width:'100px'}}
                      value={level.name}
                      onChange={e => updateLevel(level.id, 'name', e.target.value)} />
                  </td>
                  <td>
                    <input className="form-input" style={{width:'60px'}}
                      value={level.badge_icon}
                      onChange={e => updateLevel(level.id, 'badge_icon', e.target.value)} />
                  </td>
                  <td>
                    <input type="number" className="form-input" style={{width:'100px'}}
                      value={level.min_points}
                      onChange={e => updateLevel(level.id, 'min_points', parseInt(e.target.value) || 0)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
