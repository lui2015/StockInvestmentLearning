import { initDatabase } from './database';
import db from './database';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

// 初始化数据库
initDatabase();

console.log('开始初始化示例数据...');

// 创建管理员账户
const adminId = uuidv4();
const adminPassword = bcrypt.hashSync('admin123', 10);
db.prepare(`
  INSERT OR IGNORE INTO users (id, username, password_hash, nickname, role, level, total_points, avatar)
  VALUES (?, ?, ?, ?, 'admin', 5, 10000, '')
`).run(adminId, 'admin', adminPassword, '系统管理员');

// 创建示例用户
const users = [
  { username: 'user1', nickname: '投资小白' },
  { username: 'user2', nickname: '股市探索者' },
  { username: 'user3', nickname: '价值猎手' },
];

const userIds: string[] = [];
users.forEach(u => {
  const id = uuidv4();
  userIds.push(id);
  db.prepare(`
    INSERT OR IGNORE INTO users (id, username, password_hash, nickname, level, total_points)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(id, u.username, bcrypt.hashSync('123456', 10), u.nickname, Math.ceil(Math.random() * 3), Math.floor(Math.random() * 1000));
});

// 创建课程分类
const categories = [
  { name: '概念学堂', difficulty: 'beginner', description: '市场、术语与投资底层逻辑', icon: '💡' },
  { name: '看盘学堂', difficulty: 'beginner', description: 'K线、盘口与行情解读', icon: '📊' },
  { name: '技术学堂', difficulty: 'intermediate', description: '指标、形态与趋势分析', icon: '📈' },
  { name: '价值学堂', difficulty: 'intermediate', description: '财报、估值与基本面研究', icon: '🔍' },
  { name: '策略学堂', difficulty: 'advanced', description: '交易体系与投资策略', icon: '🎯' },
  { name: '风控学堂', difficulty: 'advanced', description: '仓位、止损与本金保护', icon: '🛡️' },
  { name: '复盘学堂', difficulty: 'intermediate', description: '交易日志与经验沉淀', icon: '📝' },
  { name: '心理学堂', difficulty: 'intermediate', description: '投资心态与行为偏差', icon: '🧠' },
];

const categoryIds: string[] = [];
categories.forEach((cat, index) => {
  const id = uuidv4();
  categoryIds.push(id);
  db.prepare('INSERT INTO categories (id, name, description, icon, difficulty, sort_order) VALUES (?, ?, ?, ?, ?, ?)')
    .run(id, cat.name, cat.description, cat.icon, cat.difficulty, index);
});

// 创建示例课程
const coursesData = [
  {
    category_index: 0,
    title: '零基础学股票',
    description: '从零开始，了解股票市场的基本概念和交易规则，适合完全没有投资经验的新手。',
    difficulty: 'beginner',
    chapters: [
      { title: '认识股票市场', lessons: [
        { title: '什么是股票？', type: 'text', content: '<h2>什么是股票？</h2><p>股票是股份公司发给股东的所有权凭证，是股东对公司享有权益的证明。</p><h3>股票的本质</h3><p>当你购买一家公司的股票时，你就成为了这家公司的股东（所有者之一）。作为股东，你有权分享公司的利润（通过分红），也要承担公司经营的风险。</p><h3>为什么公司要发行股票？</h3><p>公司发行股票的主要目的是<strong>融资</strong>。通过向公众出售股票，公司可以筹集到大量资金，用于扩大生产、研发新产品或偿还债务等。</p><h3>股票市场的作用</h3><ul><li>为企业提供融资渠道</li><li>为投资者提供投资机会</li><li>促进资源优化配置</li><li>反映经济运行状况</li></ul>' },
        { title: '股票交易的基本规则', type: 'text', content: '<h2>A股市场交易规则</h2><h3>交易时间</h3><p>周一至周五（法定节假日除外）</p><ul><li>上午：9:30 - 11:30</li><li>下午：13:00 - 15:00</li><li>集合竞价：9:15 - 9:25</li></ul><h3>涨跌停制度</h3><p>A股实行涨跌停板制度：</p><ul><li>主板：±10%</li><li>创业板/科创板：±20%</li><li>ST股票：±5%</li></ul><h3>T+1交易制度</h3><p>A股实行T+1交易制度，即当天买入的股票，下一个交易日才能卖出。</p>' },
        { title: '如何开户？', type: 'text', content: '<h2>股票开户指南</h2><h3>开户准备</h3><p>开立股票账户需要准备以下材料：</p><ul><li>本人有效身份证</li><li>银行卡（用于资金转入转出）</li><li>手机号码</li></ul><h3>开户方式</h3><ol><li><strong>线上开户</strong>：下载券商APP，按照提示完成身份认证即可，最快当天开通。</li><li><strong>线下开户</strong>：携带身份证和银行卡到证券公司营业部办理。</li></ol><h3>选择券商的建议</h3><ul><li>关注佣金费率（万2-万3较为合理）</li><li>APP使用体验</li><li>研究报告和资讯服务</li><li>客户服务质量</li></ul>' },
      ]},
      { title: '股票基本术语', lessons: [
        { title: '常用术语解读', type: 'text', content: '<h2>股票投资常用术语</h2><h3>基础概念</h3><table><tr><th>术语</th><th>含义</th></tr><tr><td>开盘价</td><td>每个交易日第一笔交易的价格</td></tr><tr><td>收盘价</td><td>每个交易日最后一笔交易的价格</td></tr><tr><td>最高价</td><td>当日交易中的最高成交价</td></tr><tr><td>最低价</td><td>当日交易中的最低成交价</td></tr><tr><td>成交量</td><td>当日成交的股票数量</td></tr><tr><td>换手率</td><td>当日成交量/流通股本×100%</td></tr></table><h3>行情术语</h3><ul><li><strong>牛市</strong>：股票市场持续上涨的行情</li><li><strong>熊市</strong>：股票市场持续下跌的行情</li><li><strong>震荡</strong>：股价在一定范围内反复波动</li><li><strong>利好</strong>：对股价上涨有利的消息</li><li><strong>利空</strong>：对股价下跌有利的消息</li></ul>' },
        { title: '市盈率与市净率', type: 'text', content: '<h2>估值指标入门</h2><h3>市盈率（PE）</h3><p>市盈率 = 股价 ÷ 每股收益</p><p>市盈率反映了投资者愿意为每1元利润支付多少价格。一般来说：</p><ul><li>PE < 15：相对低估</li><li>15 < PE < 25：合理估值</li><li>PE > 25：相对高估</li></ul><p>但不同行业的PE标准不同，需要结合行业特点分析。</p><h3>市净率（PB）</h3><p>市净率 = 股价 ÷ 每股净资产</p><p>PB反映股价相对于公司账面价值的溢价程度：</p><ul><li>PB < 1：股价低于账面价值（破净）</li><li>PB = 1-2：相对合理</li><li>PB > 3：溢价较高</li></ul>' },
      ]},
    ]
  },
  {
    category_index: 1,
    title: 'K线图看盘实战',
    description: '详细讲解K线图的含义和读法，帮助你快速学会看懂股票走势图。',
    difficulty: 'beginner',
    chapters: [
      { title: 'K线基础', lessons: [
        { title: '认识K线', type: 'text', content: '<h2>K线图入门</h2><p>K线图是股票技术分析中最基础的工具，每一根K线包含了四个重要价格信息：开盘价、收盘价、最高价、最低价。</p><h3>K线的组成</h3><ul><li><strong>实体</strong>：开盘价和收盘价之间的部分</li><li><strong>上影线</strong>：实体上方的细线，表示最高价</li><li><strong>下影线</strong>：实体下方的细线，表示最低价</li></ul><h3>阳线与阴线</h3><p><strong>阳线（红色/空心）</strong>：收盘价高于开盘价，表示上涨</p><p><strong>阴线（绿色/实心）</strong>：收盘价低于开盘价，表示下跌</p>' },
        { title: '常见K线形态', type: 'text', content: '<h2>常见K线形态</h2><h3>单根K线形态</h3><ul><li><strong>大阳线</strong>：强烈看涨信号，买方力量强大</li><li><strong>大阴线</strong>：强烈看跌信号，卖方力量强大</li><li><strong>十字星</strong>：多空平衡，可能变盘</li><li><strong>锤子线</strong>：下影线很长，可能触底反弹</li><li><strong>倒锤子线</strong>：上影线很长，上方压力大</li></ul><h3>组合K线形态</h3><ul><li><strong>早晨之星</strong>：底部反转信号（阴线+十字星+阳线）</li><li><strong>黄昏之星</strong>：顶部反转信号（阳线+十字星+阴线）</li><li><strong>红三兵</strong>：三根连续小阳线，看涨</li><li><strong>三只乌鸦</strong>：三根连续小阴线，看跌</li></ul>' },
      ]},
    ]
  },
  {
    category_index: 2,
    title: 'MACD指标精讲',
    description: '深入学习MACD指标的原理和使用方法，掌握趋势判断和买卖信号。',
    difficulty: 'intermediate',
    chapters: [
      { title: 'MACD基础原理', lessons: [
        { title: 'MACD指标构成', type: 'text', content: '<h2>MACD指标详解</h2><h3>什么是MACD？</h3><p>MACD（Moving Average Convergence Divergence）即移动平均线趋同/背离指标，是最常用的技术分析指标之一。</p><h3>MACD的构成</h3><ul><li><strong>DIF线（快线）</strong>：12日EMA - 26日EMA</li><li><strong>DEA线（慢线）</strong>：DIF的9日EMA</li><li><strong>MACD柱</strong>：(DIF - DEA) × 2</li></ul><h3>基本用法</h3><ol><li><strong>金叉</strong>：DIF从下向上穿越DEA，买入信号</li><li><strong>死叉</strong>：DIF从上向下穿越DEA，卖出信号</li><li><strong>零轴上方</strong>：多头市场</li><li><strong>零轴下方</strong>：空头市场</li></ol>' },
        { title: 'MACD背离实战', type: 'text', content: '<h2>MACD背离分析</h2><h3>顶背离</h3><p>当股价创新高，但MACD指标没有创新高时，称为顶背离。顶背离是卖出信号，预示股价可能见顶回落。</p><h3>底背离</h3><p>当股价创新低，但MACD指标没有创新低时，称为底背离。底背离是买入信号，预示股价可能触底反弹。</p><h3>注意事项</h3><ul><li>背离不代表立即反转，可能需要多次背离才会真正反转</li><li>大级别背离比小级别背离更可靠</li><li>配合成交量分析效果更佳</li><li>单独使用MACD容易产生误判，建议结合其他指标</li></ul>' },
      ]},
    ]
  },
  {
    category_index: 4,
    title: '价值投资入门',
    description: '学习巴菲特的价值投资理念，掌握选股和估值的核心方法。',
    difficulty: 'advanced',
    chapters: [
      { title: '价值投资理念', lessons: [
        { title: '什么是价值投资？', type: 'text', content: '<h2>价值投资核心理念</h2><h3>定义</h3><p>价值投资是一种投资策略，核心思想是以低于内在价值的价格买入优质企业的股票，并长期持有等待价值回归。</p><h3>核心原则</h3><ol><li><strong>安全边际</strong>：以足够便宜的价格买入，为判断错误留出余地</li><li><strong>能力圈</strong>：只投资自己理解的企业</li><li><strong>长期持有</strong>：做企业的合伙人，而非短期投机者</li><li><strong>护城河</strong>：寻找具有持久竞争优势的企业</li></ol><h3>代表人物</h3><ul><li>本杰明·格雷厄姆：价值投资之父</li><li>沃伦·巴菲特：最成功的价值投资实践者</li><li>查理·芒格：多元思维模型倡导者</li></ul>' },
      ]},
    ]
  },
];

coursesData.forEach((courseData, courseIndex) => {
  const courseId = uuidv4();
  db.prepare(`
    INSERT INTO courses (id, category_id, title, description, cover, difficulty, status, student_count, sort_order)
    VALUES (?, ?, ?, ?, '', ?, 'published', ?, ?)
  `).run(courseId, categoryIds[courseData.category_index], courseData.title, courseData.description, courseData.difficulty, Math.floor(Math.random() * 500) + 50, courseIndex);

  courseData.chapters.forEach((chapterData, chapterIndex) => {
    const chapterId = uuidv4();
    db.prepare('INSERT INTO chapters (id, course_id, title, sort_order) VALUES (?, ?, ?, ?)')
      .run(chapterId, courseId, chapterData.title, chapterIndex);

    chapterData.lessons.forEach((lessonData, lessonIndex) => {
      db.prepare(`
        INSERT INTO lessons (id, chapter_id, title, type, content, sort_order)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(uuidv4(), chapterId, lessonData.title, lessonData.type, lessonData.content, lessonIndex);
    });
  });
});

// 创建示例帖子
const postsData = [
  { title: '新手入市一个月，分享我的心得体会', category: 'experience', academy_index: 0, content: '<p>大家好，我是刚入市一个月的新手。分享一下这个月的学习和交易心得。</p><h3>学到的教训</h3><ol><li>不要追涨杀跌</li><li>一定要设置止损</li><li>不要全仓操作</li><li>多学习少操作</li></ol><p>希望对同为新手的朋友有帮助！</p>' },
  { title: '如何正确理解市盈率？', category: 'question', academy_index: 3, content: '<p>最近在学习估值方法，对市盈率有些疑惑：</p><ul><li>不同行业的市盈率标准差异很大，该怎么比较？</li><li>动态市盈率和静态市盈率用哪个更好？</li><li>亏损的公司没有市盈率，怎么估值？</li></ul><p>希望有经验的前辈指点一下，谢谢！</p>' },
  { title: '我的2024年投资复盘', category: 'record', academy_index: 6, content: '<p>2024年即将结束，做个投资复盘。</p><h3>整体收益</h3><p>今年整体收益约15%，跑赢大盘。</p><h3>成功操作</h3><ul><li>年初布局新能源板块，获利约20%</li><li>坚持价值投资策略，持有优质白马股</li></ul><h3>失误之处</h3><ul><li>追高了几只热门题材股，亏损约5%</li><li>卖出过早，错失了更大涨幅</li></ul><h3>明年计划</h3><p>继续坚持价值投资，降低交易频率，提高每笔交易的质量。</p>' },
  { title: '技术分析到底有没有用？我的思考', category: 'insight', academy_index: 2, content: '<p>关于技术分析有效性的争论一直存在。作为一个使用技术分析3年的投资者，分享我的看法：</p><h3>技术分析的优势</h3><ul><li>提供明确的买卖信号</li><li>帮助识别趋势方向</li><li>设定止损和止盈位</li></ul><h3>技术分析的局限</h3><ul><li>无法预测黑天鹅事件</li><li>在震荡市中频繁出错</li><li>历史不会简单重复</li></ul><h3>我的结论</h3><p>技术分析是工具，不是圣杯。应该结合基本面分析使用，并严格控制风险。</p>' },
];

postsData.forEach((postData, index) => {
  const userId = userIds[index % userIds.length];
  db.prepare(`
    INSERT INTO posts (id, user_id, title, content, category, category_id, status, view_count, like_count, comment_count)
    VALUES (?, ?, ?, ?, ?, ?, 'published', ?, ?, ?)
  `).run(uuidv4(), userId, postData.title, postData.content, postData.category, categoryIds[postData.academy_index], Math.floor(Math.random() * 200) + 20, Math.floor(Math.random() * 30), Math.floor(Math.random() * 10));
});

console.log('✅ 示例数据初始化完成！');
console.log('管理员账号: admin / admin123');
console.log('普通用户账号: user1 / 123456');
