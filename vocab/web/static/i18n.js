/* Lossless English <-> Simplified Chinese UI toggle for Vocab web workspace. */
(() => {
  'use strict';

  const STORAGE_KEY = 'vocab.lang';
  let lang = 'en';
  try {
    if (localStorage.getItem(STORAGE_KEY) === 'zh') lang = 'zh';
  } catch {}

  const STYLE_ID = 'vocab-i18n-style';
  if (!document.getElementById(STYLE_ID)) {
    const style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = `
      .lang-toggle-btn {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        min-width: 52px;
        white-space: nowrap;
        flex-shrink: 0;
        color: var(--muted, #5f6368) !important;
        border: 1px solid var(--line, #e2e4e1) !important;
        background: var(--eco-surface, #fff) !important;
        border-radius: 999px;
        padding: 6px 11px;
        font-size: 13px;
        font-weight: 500;
        cursor: pointer;
        transition: background 0.15s ease, color 0.15s ease, border-color 0.15s ease;
      }
      .lang-toggle-btn:hover {
        background: var(--eco-subtle, #f1f2ef) !important;
        color: var(--eco-text, #181a18) !important;
      }
      .lang-toggle-btn[aria-pressed="true"] {
        background: var(--eco-text, #181a18) !important;
        color: #fff !important;
        border-color: var(--eco-text, #181a18) !important;
      }
      html[lang="zh-CN"] .button,
      html[lang="zh-CN"] .table-wrap td button {
        white-space: nowrap;
      }
    `;
    document.head.appendChild(style);
  }

  // Exact string dictionary (UI chrome only — never applied inside user-data elements).
  const EXACT = {
    // Shell / sidebar / topbar / footer
    'Skip to content': '跳转到正文',
    'LEARNING WORKSPACE': '学习工作区',
    'WORKSPACE': '工作区',
    'Workspace': '工作区',
    'Live workspace': '实时同步中',
    'Offline': '已离线',
    'Realtime sync active': '实时同步已启用',
    'Reconnecting…': '正在重连…',
    'One library. Terminal + web.': '单一词库 · 终端与网页互通。',
    'Move set': '快捷键',
    'Move Set': '快捷键',
    'Research & methodology': '研究与方法',
    'Deck': '词书',
    'All decks': '全部词书',
    '+ Add word': '+ 添加单词',
    'Add a word': '添加单词',
    'Opening your workspace…': '正在打开工作区…',
    'Loading your workspace…': '正在加载工作区…',
    'Loading settings…': '正在加载设置…',
    'Built for deliberate practice.': '专为专注练习打造。',
    'SM-2 scheduling · Research notes': 'SM-2 调度算法 · 研究说明',
    'Settings': '设置',
    'Close dialog': '关闭窗口',
    'Collapse sidebar': '收起侧栏',
    'Expand sidebar': '展开侧栏',
    'Main navigation': '主导航',
    'Your learning workspace': '你的学习工作区',
    'Try again': '重试',
    'Connection unavailable': '连接不可用',
    'We couldn’t load this view.': '无法加载当前视图。',

    // Navigation & page titles
    'Overview': '概览',
    'Library': '词库',
    'Decks': '词书',
    'Insights': '统计',
    'Vocab check': '词汇测试',
    'Vocabulary check': '词汇测试',
    'Data & settings': '数据与设置',
    'Study session': '学习会话',
    'Study, progress, and your vocabulary library.': '学习、进度与个人词库。',

    // Overview
    'Vocabulary overview': '词汇概览',
    'Study': '学习',
    'Progress': '进度',
    'A practice session is in progress.': '当前有一个进行中的练习会话。',
    'Resume session': '继续会话',
    'Ready for review': '准备开始复习',
    'Keep your vocabulary growing': '持续积累你的词汇量',
    'Add new words or practice upcoming cards. Your progress stays in your library.': '添加新词或提前练习待复习卡片，学习进度会保存在你的词库中。',
    'Start review': '开始复习',
    'Session options': '会话设置',
    'Other ways to practice': '其他练习方式',
    'Typing practice': '拼写练习',
    'Recall the word from its meaning.': '根据释义回忆并拼写单词。',
    'Recognition quiz': '认读测验',
    'Choose the matching word. Practice only.': '选择匹配的单词（仅练习，不改复习计划）。',
    'Flashcards': '单词卡片',
    'Keyboard shortcuts': '键盘快捷键',
    'Cheatsheet': '速查表',
    'Quiz': '测验',
    'Typing': '拼写',
    'Add': '添加',
    'Check': '测试',
    'Data': '数据',
    'Your decks': '我的词书',
    'View all decks': '查看全部词书',
    'Your library is empty. Create a deck to get started.': '词库还是空的，先创建一个词书吧。',

    // Metrics & forecast & pace
    'Due for review': '待复习',
    'Ready when you are': '随时可以开始',
    'Words in library': '词库总数',
    'Recall accuracy': '回忆正确率',
    'Recognition accuracy': '认读正确率',
    'Last 7 days · recall reviews': '近 7 天 · 回忆复习',
    'Study streak': '连续学习',
    'days': '天',
    'A little practice, every day': '每天坚持一点点',
    'Review forecast': '复习预测',
    'Next 7 days': '未来 7 天',
    'Scheduled reviews, by due date.': '按到期日期统计的计划复习量。',
    'Review activity': '复习热力图',
    'Each square shows your rated recall attempts for that day.': '每个方格代表当日完成的有效回忆次数。',
    'Less': '少',
    'More': '多',
    'Mon': '一',
    'Wed': '三',
    'Fri': '五',
    'Today’s review pace': '今日复习进度',
    "Today's review pace": '今日复习进度',
    'Daily pace met': '今日目标已达成',
    '7-day interval milestone': '7 天间隔里程碑',
    'Keep pace with new words': '新词复习节奏',
    'Target = trailing 7-day word-addition rate × average reviews to first reach a 7-day interval, rounded up. Each day uses the history available by that day in Beijing/Shanghai time (UTC+8). Quizzes and introductions are excluded.': '目标值 = 近 7 天日均新增词数 × 首次达到 7 天间隔的平均复习次数（向上取整）。每日按北京时间（UTC+8）历史记录计算，不含测验和首次浏览。',
    'This estimates reviews to reach that milestone; later maintenance reviews are additional.': '该数值仅估算达到 7 天间隔所需的复习量，后续巩固复习另计。',
    'Waiting for a word in this deck selection to reach a 7-day review interval.': '等待当前所选词书中出现首个达到 7 天复习间隔的单词。',
    'Add words or complete reviews to start tracking your pace.': '添加单词或完成复习后即可开始追踪节奏。',

    // Library
    'Your word library.': '我的词库。',
    'Collect, organize, and refine the words you want to remember.': '收集、整理并完善你想记住的单词。',
    'Search words or definitions… (/)': '搜索单词或释义… (/)',
    'Search words': '搜索单词',
    'All states': '全部状态',
    'Card state': '卡片状态',
    'Part of speech': '词性',
    'Tag': '标签',
    'Sort by': '排序字段',
    'Sort order': '排序方式',
    'Ascending': '升序',
    'Descending': '降序',
    'Due only': '仅看已到期',
    'Apply': '筛选',
    'Word': '单词',
    'Meaning': '释义',
    'State': '状态',
    'Next review': '下次复习',
    'New': '新词',
    'Learning': '学习中',
    'Review': '复习中',
    'Relearning': '重学中',
    'Retired': '已归档',
    'retired': '已归档',
    'new': '新词',
    'learning': '学习中',
    'review': '复习中',
    'relearning': '重学中',
    'mastered': '已归档',
    'Edit': '编辑',
    'View': '查看',
    'Delete': '删除',
    'Previous': '上一页',
    'Next': '下一页',
    'No matching words': '没有匹配的单词',
    'Add a word or adjust your filters to see more of your library.': '添加新词或调整筛选条件以查看更多单词。',
    'navigate': '移动',
    'edit': '编辑',
    'retire': '归档',
    'delete': '删除',
    'page': '翻页',
    'search': '搜索',

    // Decks
    'A place for every word.': '每个词都有去处。',
    'Build a collection around a subject, a book, or your next goal.': '按主题、书籍或学习目标整理词书。',
    '+ Create deck': '+ 新建词书',
    'Create a deck': '新建词书',
    'Edit deck': '编辑词书',
    'Study deck': '学习此词书',
    'Browse': '浏览',
    'Your personal vocabulary collection.': '你的个人词汇合集。',
    'Your first collection starts here.': '从这里创建你的第一本词书。',
    'Create a deck or load the curated starter decks in Data & settings.': '新建一本词书，或在“数据与设置”中载入内置示例词书。',
    'select deck': '选择词书',
    'study': '学习',
    'browse': '浏览',

    // Insights
    'Observe your progress.': '观察你的学习进展。',
    'The full learning dashboard from the terminal app, with counts, timing, retention, and library structure.': '完整同步终端版统计面板，包含复习量、耗时、记忆率与词库结构。',
    'Review attempts': '累计回忆次数',
    'All-time rated recall attempts': '历史所有有效回忆评分次数',
    'Attempts · 7 days': '近 7 天回忆次数',
    'Excludes quizzes and introductions': '不含测验和首次浏览',
    'Learning cards': '学习中卡片',
    'New + lapsed cards still consolidating': '尚在巩固的新词与遗忘词',
    'Average response': '平均作答耗时',
    'sec': '秒',
    'Library composition': '词库构成',
    'New cards': '新词卡片',
    'Learning / lapsed': '学习中 / 遗忘重学',
    'Young review (<21 days)': '短期复习（<21 天）',
    'Mature review (≥21 days)': '成熟复习（≥21 天）',
    'Activity by time of day': '分时段学习活跃度',
    'Last 30 days · local time': '近 30 天 · 本地时间',
    'These are observed review patterns. They do not establish an optimal study time or diagnose focus or fatigue.': '以下仅反映实际复习分布，不代表最佳学习时段，也不用于诊断专注度或疲劳。',
    'Period': '时段',
    'Active time': '活跃时长',
    'Attempts': '次数',
    'Avg latency': '平均耗时',
    'Recall': '回忆率',
    'Sample': '样本状态',
    'No review activity yet.': '暂无复习记录。',
    '24-hour review distribution': '24 小时复习分布',
    'Last 30 days': '近 30 天',
    'Recorded response times': '作答耗时分布',
    'Up to 3 seconds': '3 秒以内',
    '3 to 7 seconds': '3 到 7 秒',
    'Over 7 seconds': '7 秒以上',
    'Complete recall sessions to see timing bands.': '完成回忆练习后即可查看耗时分布。',
    'Words that need a moment': '需要多想一会儿的词',
    'Terms with the longest recorded average retrieval times.': '平均回忆耗时最长的单词。',
    'Complete a few recall sessions to see patterns here.': '完成几次复习后即可查看趋势。',
    'Vocabulary decks': '词书负载',
    'Words and current workload': '词数与当前待复习量',
    'Due now': '当前待复习',
    'Not due': '未到期',
    'No decks yet.': '暂无词书。',
    'Recall accuracy is Hard, Good, or Easy divided by rated recall attempts in the last 7 days. Quizzes and introductions are excluded. Mature means an interval of at least 21 days; it is not a claim of permanent mastery.': '回忆正确率 = 近 7 天内评为“困难 / 良好 / 简单”的次数 ÷ 有效回忆总次数（不含测验和首次浏览）。成熟词指复习间隔 ≥21 天，不代表永久掌握。',
    'Morning Focus': '早晨专注',
    'Afternoon Flow': '午后心流',
    'Evening Consolidation': '晚间巩固',
    'Night Owl / Late': '深夜复习',
    'Peak Flow': '高峰状态',
    'Steady Focus': '稳定专注',
    'New Acquisition': '新词习得',
    'Fatigue Zone': '疲劳区间',
    'Low Sample': '样本较少',
    'Small sample': '样本较少',
    'No activity': '暂无记录',
    'No Data': '暂无数据',
    'Words': '词数',
    'words': '词',
    'Today': '今天',
    'Keyboard controls': '键盘快捷键',
    '. Only word and definition are required.': '。仅需 word 和 definition 两列。',
    'Jan': '1月', 'Feb': '2月', 'Mar': '3月', 'Apr': '4月', 'May': '5月', 'Jun': '6月',
    'Jul': '7月', 'Aug': '8月', 'Sep': '9月', 'Oct': '10月', 'Nov': '11月', 'Dec': '12月',

    // Vocab check
    'Check what you know.': '测一测你的词汇量。',
    'A short vocabulary exercise to find useful directions for your next practice.': '通过简短练习了解当前词汇掌握情况。',
    'A fresh set of questions.': '开启一组新题目。',
    'Choose curated offline questions, book trivia, or synonym practice.': '可选择内置离线题库、书籍常识或近义词练习。',
    'Question source': '题库来源',
    'Curated vocabulary · offline': '精选词汇 · 离线题库',
    'OpenTDB · books & general trivia': 'OpenTDB · 书籍与综合知识',
    'Datamuse · synonyms': 'Datamuse · 近义词练习',
    'Questions': '题数',
    'Curated item level': '内置题目难度',
    'Mixed A1–C2': '混合 A1–C2',
    'Begin vocabulary check': '开始词汇测试',
    'Interpreting your score': '如何解读成绩',
    'Useful feedback, with context.': '结合参考范围看待分数。',
    'Your score describes accuracy on the questions you answered. The result includes a 95% Wilson interval and a breakdown by the question bank’s level labels.': '成绩反映已答题目的正确率，同时提供 95% Wilson 置信区间与题库难度分级统计。',
    'These questions are not calibrated to certify a CEFR level or estimate vocabulary size. Guessing and item selection affect the results.': '这些题目未经标准化校准，不能用于认证 CEFR 等级或精确估算词汇量；猜测和抽题会影响结果。',
    'Online sources fall back to curated questions when unavailable. Each question displays its actual category.': '在线题库不可用时会自动回退到离线题库，每题都会标注实际来源分类。',
    'Read the methodology ↗': '阅读方法说明 ↗',
    'Previous checks': '历史测试记录',
    'Latest 100 results': '最近 100 条',
    'Date': '日期',
    'Source': '来源',
    'Accuracy': '正确率',
    'Responses': '答对 / 总题',
    'Details': '详情',
    'Your completed checks will appear here.': '已完成的测试记录会显示在这里。',
    'Vocabulary-check result': '词汇测试结果',
    'Practice result': '练习结果',
    'A snapshot of your vocabulary.': '当前词汇表现概览。',
    'Item level': '题目难度',
    'Correct': '答对',
    'Answered': '已答',
    'This historical result has no detailed breakdown.': '该历史记录没有详细分级数据。',

    // Settings
    'Learning preferences and your vocabulary data.': '管理学习偏好与个人词库数据。',
    'Preferences': '偏好设置',
    'Export': '导出',
    'Import': '导入',
    'Maintenance': '维护',
    'Vocabulary settings': '词汇设置',
    'Learning preferences': '学习偏好',
    'Use number keys, arrows, j/k navigation, Space to reveal, and p to pronounce.': '支持数字键、方向键、j/k 移动、空格翻面、p 发音等快捷键。',
    'On': '开启',
    'Off': '关闭',
    'Response-time threshold (seconds)': '作答耗时阈值（秒）',
    'Exclude slower responses from timing summaries. Raw history remains saved until you explicitly clean it.': '超过该阈值的记录不计入耗时统计；除非手动清理，原始记录会保留。',
    'Save threshold': '保存阈值',
    'Export vocabulary': '导出词库',
    'Download a deck or your entire library. Files are compatible with terminal imports.': '下载单本词书或整个词库，格式兼容终端版导入。',
    'Format': '格式',
    'Download export': '下载导出文件',
    'Vocabulary imports start with new schedules. CSV exports include a UTF-8 BOM for Excel.': '导入词库时会重置为新学习计划；导出的 CSV 已内置 UTF-8 BOM，方便 Excel 直接打开。',
    'Full database backup': '完整数据库备份',
    'Download a consistent SQLite snapshot (': '下载完整的 SQLite 数据库快照（',
    ') including all decks, words, review history, schedules, and settings.': '），包含全部词书、单词、复习历史、学习计划与设置。',
    'Download backup (.db)': '下载完整备份 (.db)',
    'Full database backup downloaded.': '完整数据库备份已开始下载。',
    'Import vocabulary': '导入词库',
    'Upload a UTF-8 CSV or JSON file, up to 50 MB. Existing words in the same deck are skipped.': '上传 UTF-8 编码的 CSV 或 JSON 文件（最大 50 MB），同一词书中已存在的词会自动跳过。',
    'CSV headers are case-insensitive:': 'CSV 表头不区分大小写：',
    '(aliases like': '（也兼容别名',
    'also work). Only word and definition are required.': '）。仅需 word 和 definition 两列。',
    'File exceeds the 50 MB upload limit.': '文件超过 50 MB 上传上限。',
    'Vocabulary file': '词库文件',
    'Import words': '导入单词',
    'CSV columns:': 'CSV 列名：',
    'Only word and definition are required.': '仅需 word 和 definition 两列。',
    'Library maintenance': '词库维护',
    'Curated starter decks': '内置示例词书',
    'Add the bundled vocabulary collections. Existing starter words are preserved.': '添加内置精选词书，已存在的单词会保留。',
    'Load starter decks': '载入示例词书',
    'Rebuild schedules from review history': '根据复习记录重建计划',
    'Replay saved review events through the shared scheduler. This replaces stored schedules.': '通过统一调度算法重放历史复习记录，会覆盖当前保存的复习计划。',
    'Rebuild schedules': '重建计划',
    'Clean response-time outliers': '清理异常耗时记录',
    'Clear timing values above your threshold and recalculate word averages. This changes saved timing history.': '清除超过阈值的耗时数据并重新计算单词平均耗时（会修改历史耗时记录）。',
    'Clean timing history': '清理异常耗时',

    // Research
    'Grounded in retrieval.': '基于提取练习研究。',
    'The research, implementation choices, and limits behind this workspace.': '本应用背后的理论依据、实现细节与局限说明。',
    'Core references': '核心参考文献',
    'Woźniak · The original SM-2 algorithm ↗': 'Woźniak · 原始 SM-2 算法 ↗',
    'Karpicke & Roediger (2008) · Retrieval practice ↗': 'Karpicke & Roediger (2008) · 提取练习 ↗',
    'Wilson (1927) · Score intervals ↗': 'Wilson (1927) · 置信区间 ↗',

    // Study session
    'Finish session': '结束会话',
    'Pronounce word (p or r)': '朗读发音（p 或 r）',
    'Recall the definition, context, and usage.': '先回想释义、语境与用法。',
    'Type the matching word… (Tab for hint)': '输入对应的英文单词…（Tab 提示）',
    'Type the matching word': '输入对应的单词',
    'Check answer': '检查答案',
    'Keep this one in mind': '再记一下这个词',
    'Ready for recall': '已加入回忆队列',
    'Close spelling · Hard': '拼写接近 · 困难',
    'Again': '重来',
    'Hard': '困难',
    'Good': '良好',
    'Easy': '简单',
    'Learn this word · continue': '记下此词 · 继续',
    'Reveal answer': '显示答案',
    'Continue →': '继续 →',
    'Shuffle': '打乱顺序',
    'Skip card': '跳过卡片',
    'Session complete': '会话完成',
    'A little progress, well earned.': '又完成了一次扎实的练习。',
    'Every completed review has been saved to your library.': '本次所有已完成的复习记录均已保存。',
    'reviews': '次复习',
    'Average response time': '平均作答耗时',
    'Back to overview': '返回概览',
    'Practice again': '再来一组',
    'Terminal-style keyboard controls are off. Buttons remain active.': '键盘快捷键已关闭，仍可直接使用按钮操作。',
    'choose': '选择',
    'continue': '继续',
    'finish': '结束',
    'shuffle': '打乱',
    'audio': '发音',
    'hint': '提示',
    'reveal': '翻面',
    'rate': '评分',
    'Type answer': '输入答案',

    // Modals: Shortcuts, Session Options, Word Editor, Quick Add, Deck Editor
    'Workspace Move Set & Shortcuts': '工作区快捷键说明',
    'Master your vocabulary workspace with fluid keyboard navigation and tactile shortcuts.': '用流畅的键盘操作高效使用工作区。',
    '🌍 Navigation & Global': '🌍 全局导航',
    'Jump to Views': '切换页面',
    'Quick Search': '快速搜索',
    'Move Set Help': '快捷键帮助',
    'Close / Dismiss': '关闭 / 取消',
    '📇 Library Move Set': '📇 词库快捷键',
    'Navigate Rows': '上下移动行',
    'Edit Focused Word': '编辑当前单词',
    'Toggle Mastery / Retire': '切换归档状态',
    'Delete Word': '删除单词',
    'Previous / Next Page': '上一页 / 下一页',
    'Continuous Add': '连续添加单词',
    '🃏 Study Move Set': '🃏 学习快捷键',
    'Flip / Reveal Answer': '翻面 / 显示答案',
    'Rate Card (Again/Hard/Good/Easy)': '卡片评分（重来/困难/良好/简单）',
    'Arrow Key Rating': '方向键评分',
    'Pronounce Word (Audio)': '朗读发音',
    'Shuffle Queue': '打乱队列',
    'Edit / Delete Word': '编辑 / 删除单词',
    '⌨️ Typing & Quiz Moves': '⌨️ 拼写与测验快捷键',
    'Choose Option (Quiz/Check)': '选择选项（测验/测试）',
    'Peek Word Hint (Typing)': '拼写字母提示',
    'Submit Answer': '提交答案',
    'Typing Commands': '拼写命令',
    'quit': '退出',
    'Close (Esc)': '关闭 (Esc)',
    'Done (Esc)': '完成 (Esc)',

    'Set up your session': '设置学习会话',
    'Practice mode': '练习模式',
    'Maximum words': '最大单词数',
    'Mix card order': '打乱卡片顺序',
    'Fill short sessions with upcoming cards': '数量不足时用即将到期的卡片补齐',
    'Cram: include words before their due date': '强化模式：包含尚未到期的单词',
    'Each session uses a fixed batch within your workload budget. Difficult words may repeat; start another session for more words. Successful early reviews preserve their schedule. Quizzes record practice without changing SM-2 intervals.': '每次会话会在负载预算内选取固定批次。较难的单词可能会重复出现；如需更多单词可再开启一轮。提前复习成功会保留原有计划。测验仅作练习，不改变 SM-2 间隔。',
    'Begin session': '开始学习',

    'Edit vocabulary': '编辑单词',
    'Definition': '释义',
    'Phonetic': '音标',
    'Example': '例句',
    'Memory cue': '记忆线索',
    'Tags (comma-separated)': '标签（英文逗号分隔）',
    'Look up dictionary & Chinese': '查询词典与中文释义',
    'Looking up…': '正在查询…',
    'Dictionary details loaded.': '词典信息已加载。',
    'Retire this word from scheduled study': '归档此词（暂停计划复习）',
    'Keep adding words': '保存后继续添加',
    'Delete word': '删除单词',
    'Cancel': '取消',
    'Save word': '保存单词',

    'Add words continuously': '连续添加单词',
    'Word or word with definition': '输入单词或“单词: 释义”',
    'e.g. salient: most noticeable': '例如 salient: 显著的',
    'Press Enter after every word. Use': '每输入一个词按回车。可使用',
    'or': '或',
    'for custom meanings. Words without one enrich in realtime.': '自定义释义；未填释义的单词会在后台自动补全。',
    'Ready for your first word.': '准备好输入第一个单词了。',
    'Words added in this session': '本次会话添加的单词',
    'Detailed editor': '详细编辑',
    'Duplicate skipped.': '已跳过重复单词。',
    'Saved · fetching definitions in background…': '已保存 · 后台正在获取释义…',
    'Saved to deck.': '已保存到词书。',
    'Already in this deck': '该词书中已存在',
    'Fetching meaning…': '正在获取释义…',
    'Saved': '已保存',
    '✓ Enriched': '✓ 已补全',
    'Enrichment complete! Definitions and phonetics loaded.': '后台补全完成！释义与音标已更新。',

    'Deck name': '词书名称',
    'Description': '简介',
    'Terminal accent color': '终端主题色',
    'Delete deck': '删除词书',
    'Save deck': '保存词书',

    // Select option values
    'word': '单词',
    'due': '到期时间',
    'state': '状态',
    'ease': '难度系数',
    'interval': '复习间隔',
    'reps': '复习次数',
    'lapses': '遗忘次数',
    'created': '创建时间',
    'deck': '词书',
    'cyan': '青色',
    'green': '绿色',
    'blue': '蓝色',
    'magenta': '洋红',
    'yellow': '黄色',
    'red': '红色',
    'white': '白色',

    // Toasts & confirmations
    'Word saved.': '单词已保存。',
    'Word deleted.': '单词已删除。',
    'Deck saved.': '词书已保存。',
    'Deck deleted.': '词书已删除。',
    'Queue shuffled.': '队列已打乱。',
    'Enter a word first.': '请先输入单词。',
    'Create a deck first, then add your words.': '请先创建词书，再添加单词。',
    'Choose a deck with arrow keys, then press Enter.': '用方向键选择词书，然后按回车确认。',
    'Keyboard controls & move set are on.': '键盘快捷键已开启。',
    'Keyboard controls & move set are off.': '键盘快捷键已关闭。',
    'Finish this session? Completed responses are saved.': '确定结束本次会话吗？已完成的记录均已保存。',
    'Delete this word and its review history?': '确定删除这个单词及其复习记录吗？',
    'Delete this deck, all its words, and their review history?': '确定删除这本词书及其中所有单词和复习记录吗？',
    'Add the curated starter decks to your library?': '确定将内置示例词书添加到词库吗？',
    'Rebuild all schedules from saved reviews? This replaces stored schedules.': '确定根据历史复习记录重建所有计划吗？这会覆盖当前复习计划。',
    'Clear response-time values above your threshold? This changes saved timing history.': '确定清除超过阈值的作答耗时吗？这会修改历史耗时记录。',
    'Delete this vocabulary-check result?': '确定删除这条词汇测试记录吗？',
    'Start a new session? Completed reviews are already saved.': '确定开始新会话吗？已完成的复习记录均已保存。',
    'Start the local server with': '请先运行',
    ', then reload this page.': '启动本地服务，然后刷新此页面。',
    'Session verification failed. Reload the page and try again.': '会话校验失败，请刷新页面后重试。',
    'Session expired. Saved reviews are safe; start a new session.': '会话已过期，已保存的复习记录不受影响，请重新开始会话。',
  };

  const PATTERNS = [
    [/^(.+) · Vocab$/, (_, t) => `${translateExact(t)} · Vocab`],
    [/^(\d+) words are ready\. Begin a focused review session\.$/, '$1 个单词已就绪，开始一次专注复习吧。'],
    [/^(\d+) new · (\d+) mature$/, '$1 新词 · $2 成熟词'],
    [/^(\d+) words?$/, '$1 个词'],
    [/^(\d+) due$/, '$1 待复习'],
    [/^(\d+) words? added$/, '已添加 $1 个词'],
    [/^(\d+)–(\d+) of (\d+)$/, '第 $1–$2 项 / 共 $3 项'],
    [/^(\d+) remaining · (\d+) reviews$/, '剩余 $1 · 已复习 $2'],
    [/^(\d+) of (\d+) answered$/, '已答 $1 / $2 题'],
    [/^(\d+) of (\d+) target reviews complete$/, '已完成 $1 / $2 次目标复习'],
    [/^(\d+) reviews? complete · estimating target$/, '已完成 $1 次复习 · 正在估算目标'],
    [/^(\d+) reviews? complete · no additions to pace today$/, '已完成 $1 次复习 · 今日无新增需追赶'],
    [/^(\d+) to go$/, '还差 $1 次'],
    [/^Last (\d+) days · (\d+) attempts$/, '近 $1 天 · $2 次回忆'],
    [/^Last (\d+) days · (\d+) \/ (\d+) target reviews$/, '近 $1 天 · $2 / $3 次目标复习'],
    [/^Last (\d+) days · (\d+) completed reviews$/, '近 $1 天 · 已完成 $2 次复习'],
    [/^(\d+) \/ (\d+) reviews · (\d+)%$/, '$1 / $2 次复习 · $3%'],
    [/^(\d+) reviews? · estimating target$/, '$1 次复习 · 正在估算目标'],
    [/^(\d+) reviews? · no additions to pace$/, '$1 次复习 · 无需追赶'],
    [/^(\d+) timed responses$/, '$1 次有效计时'],
    [/^(\d+) timing outlier\(s\) excluded from latency averages\. Response time does not change SM-2 intervals\.$/, '已排除 $1 条异常耗时记录。作答耗时不会改变 SM-2 间隔。'],
    [/^Valid response times are grouped descriptively; values above (\d+)s are excluded from averages\.$/, '有效耗时按区间统计；超过 $1 秒的记录不计入平均值。'],
    [/^(\d+)% not due$/, '$1% 未到期'],
    [/^(\d+)% · (\d+) of (\d+) correct$/, '$1% · 答对 $2 / $3 题'],
    [/^(\d+) correct out of (\d+) responses$/, '共 $2 题，答对 $1 题'],
    [/^95% Wilson interval: ([\d.]+)–([\d.]+)%$/, '95% Wilson 置信区间：$1–$2%'],
    [/^(\d+) new · (\d+) review$/, '$1 新学 · $2 复习'],
    [/^([\d.]+)% established$/, '熟练词 $1%'],
    [/^(\d+) min$/, '$1 分钟'],
    [/^([\d.]+) min$/, '$1 分钟'],
    [/^([☼☀◆☾]\s*)Morning Focus$/, '$1早晨专注'],
    [/^([☼☀◆☾]\s*)Afternoon Flow$/, '$1午后心流'],
    [/^([☼☀◆☾]\s*)Evening Consolidation$/, '$1晚间巩固'],
    [/^([☼☀◆☾]\s*)Night Owl \/ Late$/, '$1深夜复习'],
    [/^\+(\d+)d$/, '+$1天'],
    [/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun), (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})$/, (_, wd, mo, d) => `${WEEKDAY_ZH[wd]} ${MONTH_ZH[mo]}${d}日`],
    [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2})$/, (_, mo, d) => `${MONTH_ZH[mo]}${d}日`],
    [/^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) (\d{1,2}), (\d{1,2}:\d{2}(?: [AP]M)?)$/, (_, mo, d, t) => `${MONTH_ZH[mo]}${d}日 ${t}`],
    [/^Review history · (\d+) events$/, '复习记录 · $1 条'],
    [/^No verified match\. Try “(.+)”\. You can add the word manually\.$/, '未找到匹配词，可尝试 “$1”，也可手动添加。'],
    [/^No verified match\. You can add the word manually\.$/, '未找到匹配词，可手动添加。'],
    [/^Timing threshold saved: (\d+) seconds\.$/, '耗时阈值已保存：$1 秒。'],
    [/^Imported (\d+) words into (\d+) new decks\.$/, '已导入 $1 个单词到 $2 个新词书。'],
    [/^"(.+)" is now (retired|active)\.$/, (_, w, st) => `“${w}” 已设为${st === 'retired' ? '已归档' : '学习中'}。`],
    [/^Delete "(.+)" from your library\?$/, '确定从词库中删除 “$1” 吗？'],
    [/^"(.+)" deleted\.$/, '已删除 “$1”。'],
    [/^Hint: (.+)…$/, '提示：$1…'],
    [/^Keyboard move set \(\?\)$/, '键盘快捷键 (?)'],
    [/^View keyboard move set \(\?\)$/, '查看键盘快捷键 (?)'],
    [/^([\d.]+) words\/day × ([\d.]+) reviews\/word ≈ (\d+) reviews\/day \(rounded up\)\. Based on (\d+) words that first reached a 7-day interval\.$/, '近 7 天日均新增 $1 词 × 首次达 7 天间隔平均需 $2 次复习 ≈ $3 次/天（向上取整），基于 $4 个已达标词。'],
    [/^(\d{4}-\d{2}-\d{2}) · (\d+) attempts?$/, '$1 · $2 次回忆'],
    [/^(\d{4}-\d{2}-\d{2}): (\d+) attempts?$/, '$1：$2 次回忆'],
    [/^(.+) · item (A1|A2|B1|B2|C1|C2)$/, '$1 · 难度 $2'],
    [/^(.+) · (First look|new|learning|review|relearning|mastered|retired)$/, (_, group, st) => `${group} · ${STATE_LABELS[st] || st}`],
    [/^(.+): (\d+) · current local hour$/, '$1：$2 次 · 当前本地时段'],
    [/^Memory cue: ([\s\S]+)$/, '记忆线索：$1'],
    [/^words added: (\d+)$/, '已新增词数：$1'],
    [/^words updated: (\d+)$/, '已更新词数：$1'],
    [/^cleaned logs count: (\d+) · updated words count: (\d+)$/, '已清理记录：$1 条 · 已更新单词：$2 个'],
    [/^(Again|Hard|Good|Easy): (\d+)(?: · (Again|Hard|Good|Easy): (\d+))*$/, (m) => m.replace(/Again/g, '重来').replace(/Hard/g, '困难').replace(/Good/g, '良好').replace(/Easy/g, '简单')],
    [/^(\d+) days?$/, '$1 天'],
    [/^(\d+) hours?$/, '$1 小时'],
    [/^(\d+) mins?$/, '$1 分钟'],
    [/^(\d+) secs?$/, '$1 秒'],
    [/^<(\d+)m$/, '<$1 分钟'],
    [/^(\d+)m$/, '$1 分钟'],
    [/^(\d+)h$/, '$1 小时'],
    [/^(\d+)d$/, '$1 天'],
    [/^(\d+)mo$/, '$1 个月'],
    [/^(\d+)y$/, '$1 年'],
  ];

  const STATE_LABELS = {
    'First look': '首次学习',
    new: '新词',
    learning: '学习中',
    review: '复习中',
    relearning: '重学中',
    mastered: '已归档',
    retired: '已归档',
  };

  const MONTH_ZH = {
    Jan: '1月', Feb: '2月', Mar: '3月', Apr: '4月', May: '5月', Jun: '6月',
    Jul: '7月', Aug: '8月', Sep: '9月', Oct: '10月', Nov: '11月', Dec: '12月',
  };

  const WEEKDAY_ZH = {
    Mon: '周一', Tue: '周二', Wed: '周三', Thu: '周四', Fri: '周五', Sat: '周六', Sun: '周日',
  };

  function translateExact(str) {
    if (Object.prototype.hasOwnProperty.call(EXACT, str)) return EXACT[str];
    return str;
  }

  function translateString(raw) {
    if (raw == null || raw === '') return raw;
    const leadMatch = raw.match(/^\s*/);
    const trailMatch = raw.match(/\s*$/);
    const lead = leadMatch ? leadMatch[0] : '';
    const trail = trailMatch ? trailMatch[0] : '';
    const core = raw.slice(lead.length, raw.length - trail.length);
    if (!core) return raw;

    if (Object.prototype.hasOwnProperty.call(EXACT, core)) {
      return lead + EXACT[core] + trail;
    }
    for (const [re, rep] of PATTERNS) {
      if (re.test(core)) {
        return lead + core.replace(re, rep) + trail;
      }
    }
    return raw;
  }

  // Never translate user-authored vocabulary words, definitions, examples, deck names, or raw docs.
  const SKIP_SELECTOR = [
    'script', 'style', 'pre', 'code', 'input', 'textarea',
    '.prompt', '.answer', '.phonetic', '.example', '.mnemonic',
    '.choice', '.word-definition', '.deck-info strong',
    '.deck-card h2', '.deck-card > p',
    '#library-table-container td:nth-child(1)',
    '#library-table-container td:nth-child(2)',
    '#library-table-container td:nth-child(3)',
    '#quick-add-log li strong',
    '.deck-row strong.grow',
  ].join(',');

  const ATTR_PATTERNS = [
    [/^Study (.+)$/, '学习 $1'],
  ];

  function translateAttrString(raw) {
    const out = translateString(raw);
    if (out !== raw) return out;
    for (const [re, rep] of ATTR_PATTERNS) {
      if (re.test(raw)) return raw.replace(re, rep);
    }
    return raw;
  }

  function shouldSkipNode(node) {
    const el = node.nodeType === 1 ? node : node.parentElement;
    if (!el) return true;
    if (el.closest(SKIP_SELECTOR)) {
      // Allow translating the enrich badge inside quick-add log items.
      if (el.closest('.enrich-badge')) return false;
      return true;
    }
    // Skip deck names in the 4-column "Vocabulary decks" analytics table,
    // while keeping circadian period names translated in the 6-column table.
    const tableRow = el.closest('.analytics-table tbody tr');
    if (tableRow && tableRow.children.length === 4 && el.closest('td:first-child')) {
      return true;
    }
    // Skip deck name options inside deck dropdowns, keeping only "All decks" (value="").
    if (el.tagName === 'OPTION') {
      const sel = el.parentElement;
      if (sel && (sel.id === 'deck-scope' || sel.name === 'group_id') && el.value !== '') {
        return true;
      }
    }
    return false;
  }

  const origTextMap = new WeakMap();
  const origAttrMap = new WeakMap();
  const ATTRS = ['placeholder', 'title', 'aria-label', 'data-tooltip'];

  function translateInContext(node, raw) {
    if (raw == null || raw === '') return raw;
    const el = node.parentElement;
    const leadMatch = raw.match(/^\s*/);
    const trailMatch = raw.match(/\s*$/);
    const lead = leadMatch ? leadMatch[0] : '';
    const trail = trailMatch ? trailMatch[0] : '';
    const core = raw.slice(lead.length, raw.length - trail.length);
    if (el) {
      if (core === 'due' && el.closest('.deck-card .counts')) return lead + '待复习' + trail;
      if (core === 'new' && el.closest('.terminal-shortcuts')) return lead + '新建' + trail;
    }
    return translateString(raw);
  }

  function processTextNode(node) {
    if (!node || node.nodeType !== 3) return;
    if (shouldSkipNode(node)) return;
    const current = node.nodeValue;
    let rec = origTextMap.get(node);
    if (!rec || (current !== rec.en && current !== rec.zh)) {
      rec = { en: current, zh: translateInContext(node, current) };
      origTextMap.set(node, rec);
    }
    const desired = lang === 'zh' ? rec.zh : rec.en;
    if (current !== desired) {
      node.nodeValue = desired;
    }
  }

  function processElementAttrs(el) {
    if (!el || el.nodeType !== 1 || el.id === 'lang-toggle') return;
    if (el.matches('script, style, pre, code')) return;
    let recMap = origAttrMap.get(el);
    for (const attr of ATTRS) {
      if (!el.hasAttribute(attr)) continue;
      if (attr === 'aria-label' && el.closest('.choice')) continue;
      const current = el.getAttribute(attr);
      if (!recMap) { recMap = {}; origAttrMap.set(el, recMap); }
      let rec = recMap[attr];
      if (!rec || (current !== rec.en && current !== rec.zh)) {
        rec = { en: current, zh: attr === 'aria-label' ? translateAttrString(current) : translateString(current) };
        recMap[attr] = rec;
      }
      const desired = lang === 'zh' ? rec.zh : rec.en;
      if (current !== desired) {
        el.setAttribute(attr, desired);
      }
    }
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      processTextNode(root);
      return;
    }
    if (root.nodeType !== 1 && root !== document) return;
    if (root.nodeType === 1) processElementAttrs(root);
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT | NodeFilter.SHOW_TEXT);
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeType === 3) processTextNode(n);
      else if (n.nodeType === 1) processElementAttrs(n);
    }
  }

  function updateToggleButton() {
    const btn = document.getElementById('lang-toggle');
    if (!btn) return;
    const isZh = lang === 'zh';
    const nextText = isZh ? 'EN' : '中文';
    const nextPressed = String(isZh);
    const nextTitle = isZh ? 'Switch to English' : '切换为中文';
    const nextLabel = isZh ? 'Switch interface language to English' : '将界面切换为中文';
    if (btn.textContent !== nextText) btn.textContent = nextText;
    if (btn.getAttribute('aria-pressed') !== nextPressed) btn.setAttribute('aria-pressed', nextPressed);
    if (btn.getAttribute('title') !== nextTitle) btn.setAttribute('title', nextTitle);
    if (btn.getAttribute('aria-label') !== nextLabel) btn.setAttribute('aria-label', nextLabel);
  }

  let origTitle = document.title;
  let lastWrittenTitle = null;
  function applyTitle() {
    const current = document.title;
    if (current !== lastWrittenTitle && current !== origTitle) {
      origTitle = current;
    }
    const desired = lang === 'zh' ? translateString(origTitle) : origTitle;
    if (document.title !== desired) {
      lastWrittenTitle = desired;
      document.title = desired;
    }
  }

  let observer = null;
  let applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      const nextLang = lang === 'zh' ? 'zh-CN' : 'en';
      if (document.documentElement.lang !== nextLang) document.documentElement.lang = nextLang;
      updateToggleButton();
      applyTitle();
      walk(document.body);
    } finally {
      if (observer) observer.takeRecords();
      applying = false;
    }
  }

  function setLang(next) {
    lang = next === 'zh' ? 'zh' : 'en';
    try { localStorage.setItem(STORAGE_KEY, lang); } catch {}
    applyAll();
  }

  // Wrap window.confirm so native confirmation dialogs follow the active UI language.
  const origConfirm = window.confirm.bind(window);
  window.confirm = (message) => origConfirm(lang === 'zh' ? translateString(String(message ?? '')) : message);

  // Observe dynamic DOM renders, text updates, attribute updates, and <title>.
  observer = new MutationObserver((records) => {
    if (applying) return;
    applying = true;
    try {
      const titleEl = document.querySelector('title');
      for (const record of records) {
        if (record.type === 'childList') {
          if (record.target === titleEl) {
            applyTitle();
            continue;
          }
          for (const node of record.addedNodes) walk(node);
        } else if (record.type === 'characterData') {
          if (record.target.parentElement?.tagName === 'TITLE') applyTitle();
          else processTextNode(record.target);
        } else if (record.type === 'attributes') {
          processElementAttrs(record.target);
        }
      }
    } finally {
      observer.takeRecords();
      applying = false;
    }
  });

  document.addEventListener('click', (event) => {
    if (event.target.closest?.('#lang-toggle')) {
      event.preventDefault();
      event.stopPropagation();
      setLang(lang === 'zh' ? 'en' : 'zh');
    }
  });

  function start() {
    applyAll();
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS,
    });
    const titleEl = document.querySelector('title');
    if (titleEl) {
      observer.observe(titleEl, { childList: true, characterData: true, subtree: true });
    }
  }

  // Expose tiny helper for testing/debugging if needed.
  window.VocabI18n = { getLang: () => lang, setLang, translate: translateString };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
