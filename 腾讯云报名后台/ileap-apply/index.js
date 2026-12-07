// iLEAP 官网报名表接收程序（腾讯云开发 · 云函数，经 HTTP 网关访问）
// 作用：接收官网报名表提交的数据，校验后写入文档型数据库的集合 ileap_applications。
'use strict';

const COLLECTION = 'ileap_applications';

// 允许向本接口提交数据的网站。官网搬到新网址时，在这里加一行，并在控制台“安全来源”里同步添加。
const ALLOW_ORIGINS = [
  'http://ie-school.sustech.edu.cn',
  'https://ie-school.sustech.edu.cn',
  'https://ileap.sustech.edu.cn',
  'https://suxiayang.github.io',
  'http://127.0.0.1:8791',
  'http://localhost:8791',
];

const FIELDS = { name: 50, phone: 30, company: 100, title: 50, email: 100, industry: 50, topic: 1000,
  // 申请表新增的选填项（多选题由网页用顿号拼成一段文字）
  wechat: 60, city: 50, role: 40, stage: 30, listed: 20, revenue: 30, staff: 30, labs: 300, focus: 300, channel: 50, referrer: 60 };
const REQUIRED = ['name', 'phone', 'company', 'title', 'industry'];

function header(headers, key) {
  if (!headers) return '';
  const k = Object.keys(headers).find((h) => h.toLowerCase() === key);
  return k ? String(headers[k]) : '';
}

function reply(status, data, origin) {
  const h = { 'Content-Type': 'application/json; charset=utf-8', 'Vary': 'Origin' };
  if (origin && ALLOW_ORIGINS.indexOf(origin) >= 0) {
    h['Access-Control-Allow-Origin'] = origin;
    h['Access-Control-Allow-Methods'] = 'POST, OPTIONS';
    h['Access-Control-Allow-Headers'] = 'Content-Type';
    h['Access-Control-Max-Age'] = '86400';
  }
  return { statusCode: status, headers: h, body: JSON.stringify(data) };
}

function beijing(d) {
  return new Date(d.getTime() + 8 * 3600 * 1000).toISOString().replace('T', ' ').slice(0, 19);
}

// store: { recentByPhone(phone, since), countByIp(ip, since), add(doc) }
async function handle(event, store, now) {
  now = now || new Date();
  const origin = header(event.headers, 'origin');
  const method = String(event.httpMethod || 'POST').toUpperCase();
  if (method === 'OPTIONS') return reply(204, {}, origin);
  if (method !== 'POST') return reply(405, { ok: false, error: 'method' }, origin);
  if (origin && ALLOW_ORIGINS.indexOf(origin) < 0) return reply(403, { ok: false, error: 'origin' }, origin);

  let raw = event.body || '';
  if (event.isBase64Encoded) raw = Buffer.from(raw, 'base64').toString('utf8');
  if (typeof raw === 'string' && raw.length > 8000) return reply(413, { ok: false, error: 'too_large' }, origin);
  let d;
  try { d = typeof raw === 'string' ? JSON.parse(raw) : raw; } catch (e) { return reply(400, { ok: false, error: 'json' }, origin); }
  if (!d || typeof d !== 'object') return reply(400, { ok: false, error: 'json' }, origin);

  // 导出全部报名记录：只给本机的“更新报名表”小工具用。需要带上口令（云函数环境变量 ILEAP_EXPORT_TOKEN），
  // 没配口令时此功能关闭；口令不对一律拒绝。从浏览器网页发来的请求（带 Origin）不允许导出。
  if (d.action === 'export') {
    const want = process.env.ILEAP_EXPORT_TOKEN || '';
    const got = String(d.token || '');
    const crypto = require('crypto');
    const same = want.length >= 24 && got.length === want.length && crypto.timingSafeEqual(Buffer.from(got), Buffer.from(want));
    if (origin || !same) return reply(403, { ok: false, error: 'forbidden' }, origin);
    return reply(200, { ok: true, rows: await store.list() }, '');
  }

  // 隐藏字段 website 是给自动程序设的陷阱：真人看不到、不会填；填了就当作成功但不入库。
  if (d.website) return reply(200, { ok: true }, origin);

  const doc = {};
  for (const k of Object.keys(FIELDS)) doc[k] = String(d[k] == null ? '' : d[k]).trim().slice(0, FIELDS[k]);
  const missing = REQUIRED.filter((k) => !doc[k]);
  if (missing.length) return reply(400, { ok: false, error: 'required', fields: missing }, origin);
  if (!/^\+?[0-9 ()\-]{6,20}$/.test(doc.phone)) return reply(400, { ok: false, error: 'phone' }, origin);
  if (doc.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(doc.email)) return reply(400, { ok: false, error: 'email' }, origin);
  if (!(d.agree === true || d.agree === 'on' || d.agree === 'true' || d.agree === 1)) return reply(400, { ok: false, error: 'agree' }, origin);

  const ip = (header(event.headers, 'x-forwarded-for').split(',')[0] || header(event.headers, 'x-real-ip') || '').trim();
  // 同一手机号 10 分钟内重复提交：不重复入库，直接返回成功。
  if (await store.recentByPhone(doc.phone, new Date(now.getTime() - 10 * 60 * 1000))) return reply(200, { ok: true, duplicate: true }, origin);
  // 同一来源 1 小时内超过 20 条：拒绝，防止被刷。
  if (ip && (await store.countByIp(ip, new Date(now.getTime() - 3600 * 1000))) >= 20) return reply(429, { ok: false, error: 'rate' }, origin);

  doc.lang = d.lang === 'en' ? 'en' : 'zh';
  doc.status = '新报名';
  doc.createdAt = now;
  doc.createdAtText = beijing(now);   // 北京时间，方便在控制台直接看
  doc.source = origin || header(event.headers, 'referer').slice(0, 200);
  doc.ip = ip;
  doc.userAgent = header(event.headers, 'user-agent').slice(0, 300);
  await store.add(doc);
  return reply(200, { ok: true }, origin);
}

// 新报名邮件通知。在云函数「环境变量」里配置下面几项后生效；没配就不发，不影响报名入库。
//   ILEAP_SMTP_HOST  发件邮箱的 SMTP 服务器，如 smtp.qq.com
//   ILEAP_SMTP_PORT  端口，默认 465（SSL）
//   ILEAP_SMTP_USER  发件邮箱地址
//   ILEAP_SMTP_PASS  发件邮箱的客户端授权码（不是登录密码）
//   ILEAP_NOTIFY_TO  收件邮箱，多个用英文逗号隔开
// 发信失败只记日志，不影响报名结果。
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }
function mailContent(doc) {
  const opt = [['微信号', doc.wechat], ['邮箱', doc.email], ['身份', doc.role], ['所在城市', doc.city], ['发展阶段', doc.stage], ['上市情况', doc.listed],
    ['年营业收入', doc.revenue], ['融资阶段', doc.staff], ['感兴趣的前沿方向', doc.labs], ['正在面对的关键抉择', doc.focus], ['想带进 iLEAP 的真问题', doc.topic],
    ['了解渠道', doc.channel], ['推荐人', doc.referrer]].filter((r) => r[1]);
  const rows = [['姓名', doc.name], ['手机', doc.phone], ['企业', doc.company], ['职务', doc.title], ['行业', doc.industry]]
    .concat(opt, [['提交时间', doc.createdAtText], ['来源', doc.source]]);
  return {
    subject: 'iLEAP 新报名：' + doc.name + '｜' + doc.company + '｜' + doc.title,
    text: rows.map((r) => r[0] + '：' + r[1]).join('\n'),
    html: '<table style="border-collapse:collapse;font-size:15px">' + rows.map((r) => '<tr><td style="padding:6px 14px 6px 0;white-space:nowrap;vertical-align:top"><b>' + esc(r[0]) + '</b></td><td style="padding:6px 0">' + esc(r[1]) + '</td></tr>').join('') + '</table>',
  };
}
async function notify(doc) {
  const e = process.env;
  if (!e.ILEAP_SMTP_HOST || !e.ILEAP_SMTP_USER || !e.ILEAP_SMTP_PASS || !e.ILEAP_NOTIFY_TO) return 'skipped';
  try {
    const port = parseInt(e.ILEAP_SMTP_PORT || '465', 10);
    const t = require('nodemailer').createTransport({ host: e.ILEAP_SMTP_HOST, port: port, secure: port === 465,
      auth: { user: e.ILEAP_SMTP_USER, pass: e.ILEAP_SMTP_PASS }, connectionTimeout: 5000, greetingTimeout: 5000, socketTimeout: 7000 });
    const m = mailContent(doc);
    await t.sendMail({ from: '"iLEAP 报名通知" <' + e.ILEAP_SMTP_USER + '>', to: e.ILEAP_NOTIFY_TO, subject: m.subject, text: m.text, html: m.html });
    return 'sent';
  } catch (err) {
    console.error('ileap-apply notify failed', err && err.message);
    return 'failed';
  }
}

let _store;
function cloudStore() {
  if (_store) return _store;
  const cloudbase = require('@cloudbase/node-sdk');
  // 当前运行环境不会自动提供数据库凭证：需在云函数「环境变量」里配置 ILEAP_DB_KEY（服务端 API Key）。
  // 注意 CLOUDBASE_APIKEY 是系统保留名，控制台不允许手动添加，所以用自定义名字。
  const key = process.env.ILEAP_DB_KEY || process.env.CLOUDBASE_APIKEY;
  const opt = { env: cloudbase.SYMBOL_CURRENT_ENV };
  if (key) opt.accessKey = key;
  const app = cloudbase.init(opt);
  const db = app.database(), _ = db.command, col = db.collection(COLLECTION);
  _store = {
    recentByPhone: async (phone, since) => ((await col.where({ phone: phone, createdAt: _.gte(since) }).count()).total || 0) > 0,
    countByIp: async (ip, since) => (await col.where({ ip: ip, createdAt: _.gte(since) }).count()).total || 0,
    list: async () => {
      const out = [];
      for (let skip = 0; skip < 20000; skip += 500) {
        const r = await col.orderBy('createdAt', 'desc').skip(skip).limit(500).get();
        const rows = (r && r.data) || [];
        out.push.apply(out, rows);
        if (rows.length < 500) break;
      }
      return out;
    },
    add: async (doc) => { const r = await col.add(doc); await notify(doc); return r; },
  };
  return _store;
}

// 腾讯云开发的 HTTP 网关调用普通云函数时：event 是已解析好的请求内容（JSON 对象），
// 请求方法、请求头在 context.httpContext 里，来源 IP 在 context.environment.TCB_SOURCE_IP。
// 这里统一整理成 handle() 使用的格式；同时兼容 event 自带 httpMethod/headers/body 的旧格式。
function normalize(event, context) {
  event = event || {};
  if (event.httpMethod || event.headers || typeof event.body === 'string') return event;
  const hc = (context && context.httpContext) || {};
  const headers = Object.assign({}, hc.headers || {});
  const env = (context && context.environment) || {};
  const ip = typeof env === 'object' ? env.TCB_SOURCE_IP : '';
  if (ip && !header(headers, 'x-forwarded-for')) headers['x-forwarded-for'] = ip;
  return { httpMethod: hc.httpMethod || 'POST', headers: headers, body: event };
}

exports.main = async (event, context) => {
  let ev = {};
  try {
    ev = normalize(event, context);
    return await handle(ev, cloudStore());
  } catch (e) {
    console.error('ileap-apply error', e);
    return reply(500, { ok: false, error: 'server' }, header(ev.headers, 'origin'));
  }
};
exports._handle = handle;
exports._normalize = normalize;
exports._mailContent = mailContent;
exports._notify = notify;
