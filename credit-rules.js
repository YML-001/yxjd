(function (global) {
  var KEY = 'csu-credit-rules-v1';
  var DEFAULTS = {
    research: {
      cap: 4,
      paper: { SCI: 8, EI: 8, SSCI: 8, CSSCI: 8, '北大核心': 4, '普通期刊': 2 },
      project: { '国家级': 4, '省部级': 2, '厅局级': 2, '校级': 1, '院级': 0.5 }
    },
    external: {
      cap: 4,
      unit: { '省部级及以上': 4, '教育部专项培训班': 4 }
    },
    practice: { cap: 4, perTime: 0.5 },
    teach: { cap: 0, multiplier: 2 },
    intern: { cap: 4, perDay: 0.5 }
  };
  var GROUPS = [
    {
      key: 'research',
      title: '学术科研成果',
      note: '按所选期刊或项目级别记一次分。SCI、EI、SSCI、CSSCI 按 C 级以上记 8 分，北大核心记 4 分，普通期刊记 2 分。项目按级别记分。',
      rows: [
        ['paper.SCI', '论文 · SCI'],
        ['paper.EI', '论文 · EI'],
        ['paper.SSCI', '论文 · SSCI'],
        ['paper.CSSCI', '论文 · CSSCI'],
        ['paper.北大核心', '论文 · 北大核心'],
        ['paper.普通期刊', '论文 · 普通期刊'],
        ['project.国家级', '项目 · 国家级'],
        ['project.省部级', '项目 · 省部级'],
        ['project.厅局级', '项目 · 厅局级'],
        ['project.校级', '项目 · 校级'],
        ['project.院级', '项目 · 院级']
      ]
    },
    {
      key: 'external',
      title: '校外高阶培训',
      note: '单位学分乘以次数。',
      rows: [
        ['unit.省部级及以上', '省部级及以上（每次）'],
        ['unit.教育部专项培训班', '教育部专项培训班（每次）']
      ]
    },
    {
      key: 'practice',
      title: '校内培训实践',
      note: '专题培训、团体心理辅导、老带新研讨使用同一标准，单位学分乘以次数。',
      rows: [['perTime', '每次']]
    },
    {
      key: 'teach',
      title: '校内授课',
      note: '申请学分 = 课程学分 × 倍数 × 授课次数。',
      rows: [['multiplier', '课程学分倍数']]
    },
    {
      key: 'intern',
      title: '校外企业见习或挂职锻炼',
      note: '单位学分乘以天数。',
      rows: [['perDay', '每天']]
    }
  ];

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }
  function getPath(obj, path) {
    return path.split('.').reduce(function (cur, key) {
      return cur == null ? undefined : cur[key];
    }, obj);
  }
  function setPath(obj, path, value) {
    var parts = path.split('.');
    var cur = obj;
    for (var i = 0; i < parts.length - 1; i++) {
      if (cur[parts[i]] == null || typeof cur[parts[i]] !== 'object') cur[parts[i]] = {};
      cur = cur[parts[i]];
    }
    cur[parts[parts.length - 1]] = value;
  }
  function merge(base, saved) {
    if (!saved || typeof saved !== 'object') return base;
    Object.keys(base).forEach(function (key) {
      if (saved[key] == null) return;
      if (base[key] && typeof base[key] === 'object' && !Array.isArray(base[key])) {
        merge(base[key], saved[key]);
      } else {
        base[key] = saved[key];
      }
    });
    return base;
  }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return clone(DEFAULTS);
      return merge(clone(DEFAULTS), JSON.parse(raw));
    } catch (e) {
      return clone(DEFAULTS);
    }
  }
  function save(rules) {
    localStorage.setItem(KEY, JSON.stringify(rules));
  }
  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }
  function num(value) {
    var n = Number(value);
    return isFinite(n) && n >= 0 ? n : 0;
  }
  function half(n) {
    var steps = Math.round(n * 2);
    return steps < 0 ? 0 : steps / 2;
  }
  function capText(cap) {
    return !cap ? '不设年度上限' : '本类每年最多记 ' + cap + ' 分';
  }
  function hint(rules, kind) {
    var item = rules[kind];
    if (!item) return '';
    var tail = capText(item.cap);
    if (kind === 'research') return '按所选期刊或项目级别记分。' + tail + '。';
    if (kind === 'external') return '按主办单位级别记分，再乘以次数。' + tail + '。';
    if (kind === 'practice') return '每次记 ' + item.perTime + ' 分，再乘以次数。' + tail + '。';
    if (kind === 'teach') return '按课程学分的 ' + item.multiplier + ' 倍，再乘以授课次数。' + tail + '。';
    if (kind === 'intern') return '每天记 ' + item.perDay + ' 分，再乘以天数。' + tail + '。';
    return '';
  }
  function calc(rules, kind, fields) {
    var item = rules[kind];
    if (!item) return 0;
    var score = 0;
    if (kind === 'research') {
      score = fields.form === 'project' ? num(item.project[fields.level]) : num(item.paper[fields.journal]);
    } else if (kind === 'external') {
      score = num(item.unit[fields.host]) * num(fields.times || 0);
    } else if (kind === 'practice') {
      score = num(item.perTime) * num(fields.times || 0);
    } else if (kind === 'teach') {
      score = num(fields.course) * num(item.multiplier) * num(fields.times || 0);
    } else if (kind === 'intern') {
      score = num(item.perDay) * num(fields.days || 0);
    }
    return half(score);
  }
  function bindForm(root) {
    var type = root.querySelector('[data-apply="type"]');
    if (!type) return;
    var score = root.querySelector('#apply-score');
    var hintEl = root.querySelector('[data-apply-hint]');
    function valueOf(name) {
      var el = root.querySelector('[data-apply="' + name + '"]');
      return el ? el.value : '';
    }
    function refresh() {
      var rules = load();
      var kind = type.value;
      var form = root.querySelector('[data-apply="form"]');
      var sub = kind === 'research' ? (form && form.value === 'project' ? 'project' : 'paper') : kind;
      root.querySelectorAll('[data-apply-show]').forEach(function (el) {
        var flag = el.getAttribute('data-apply-show');
        el.style.display = (flag === sub || (kind === 'research' && flag === 'research')) ? '' : 'none';
      });
      if (hintEl) hintEl.textContent = hint(rules, kind);
      if (score) {
        score.value = String(calc(rules, kind, {
          form: valueOf('form'),
          journal: valueOf('journal'),
          level: valueOf('level'),
          host: valueOf('host'),
          times: kind === 'external' ? valueOf('ext-times') : (kind === 'practice' ? valueOf('prac-times') : valueOf('teach-times')),
          course: valueOf('course'),
          days: valueOf('days')
        }));
      }
    }
    root.querySelectorAll('[data-apply]').forEach(function (el) {
      el.addEventListener('change', refresh);
      el.addEventListener('input', refresh);
    });
    refresh();
  }
  function validScore(value) {
    var n = Number(value);
    if (value === '' || !isFinite(n) || n < 0) return null;
    var steps = Math.round(n * 2);
    if (Math.abs(steps / 2 - n) > 1e-6) return null;
    return steps / 2;
  }

  global.CSUCreditRules = {
    defaults: function () { return clone(DEFAULTS); },
    groups: GROUPS,
    load: load,
    save: save,
    clear: clear,
    hint: hint,
    calc: calc,
    bindForm: bindForm,
    getPath: getPath,
    setPath: setPath,
    validScore: validScore
  };
})(window);
