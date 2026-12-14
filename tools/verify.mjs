// 仅依赖 Node.js。本地静态核验不联网、不启动服务器，也不改写任何文件。
// node tools/verify.mjs               验证当前配置、稿件与构建结果
// node tools/verify.mjs --publish     再与同级 publish/ 逐文件对照
// 加 --release 对照 2026-12-14 首发原稿和原图；日常更新无需此选项。
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const args = process.argv.slice(2);
assert(args.every(x => ['--release', '--publish'].includes(x)), '仅支持 --release 和 --publish');
const release = args.includes('--release');
const publish = args.includes('--publish');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const sign = value => sha(JSON.stringify(value));
const read = file => bytes(file).toString('utf8');
function bytes(file, base = root) {
  const name = path.resolve(base, file);
  assert(name.startsWith(path.resolve(base) + path.sep), '路径越界：' + file);
  assert(fs.realpathSync(name).startsWith(fs.realpathSync(base) + path.sep), '文件越界：' + file);
  assert(fs.statSync(name).isFile(), '不是普通文件：' + file);
  return fs.readFileSync(name);
}
function list(dir, relative = '') {
  return fs.readdirSync(path.join(dir, relative), {withFileTypes: true}).flatMap(d => {
    const child = path.posix.join(relative, d.name);
    assert(!d.isSymbolicLink(), '不支持符号链接：' + child);
    return d.isDirectory() ? list(dir, child) : [child];
  }).sort();
}

// 独立计算的内容指纹，构建时不自动更新。照片按稿件内引用顺序排列。
// 已经公开的日记原话和标点始终受到保护；增补照片不影响日记锁。
const original = {
  "manuscripts": {
    "after-58b-tokens": "b92da2572f5b89a71db0e5652e4d861148c8462e6ca4cb5c953280e794e67dc8",
    "solar-first-power": "4a48e8d12f43ad53f5d61102c3c0231764f1f186cbcf7740da4fa43539f095c9",
    "bank-kpi": "2e1ea058add422cf31e987d39d02c913d67a4d4529654351965caa56ddfe5e1c",
    "ai-and-coachmen": "bb250ee043bda62a3aab6f8a8cd72926914583d8eb34c4e9fb295ef2a2482947",
    "on-taste": "e96ff08dc5bb6e95aae8e46da9724674e7943701963bb33c678485676bc63b05",
    "the-odyssey": "855ad6b0deb7a1bb980ded6f4d26b5bb181b475b1e679a9a968b2c41a7fc42f9",
    "delegation-and-care-study": "0ea38b6a8b546fd21eb04f128bd27f9fbb8b16edb966a7d76a595fc318a1347a",
    "personal-system-build": "916fbd68890b2b3c4586b321b55e4c1fffcbd7b9b398d85110988a6dcae863a2",
    "everest": "dfe15273a83c123cc13b1bd7c0971a6c871df498edc35c97cf7b9ef91979f9c0",
    "venice": "dc4d28bd0635116b85fdec9fd3fa5284ab371accdd0409f963d8b612ac24bc8a"
  },
  "images": {
    "after-58b-tokens": [
      "9eda954e36712a616533a848369a9dd7a019b17c20a103cd9e334bfaabde0b5e",
      "4cd22df605b3ad6aa3c0601538651159b7931134843fb32e2bf81a03c557aba8",
      "02904d73fb355de5457f30b6602dc5bfe776a029e2a013e87949845e1d9648ab",
      "d15364ea504e1b78876ee3a706347985c442b2f23610dbe10a47a7045db1888f",
      "6b790972a227a5a0d9f4470d12d85ffe7d4b53338ef7bc5261b15ba141df51b2",
      "2e5897ba8b490d18cfe4f7b4729a63a7f3689a20138c9e0e6d22e58d9acf3483",
      "1f4785a3e7b16eae4be128f10b06e6506b4fa46f7d3b11248e1bc222d96052d6",
      "344202448ef3eb45a497afa416b931db5f6c572707c61c15bbafbef02d2e5645",
      "0adcb331c7c64688036547cbb4f7f3516b866e74ffafcef7e233ec057508740e"
    ],
    "delegation-and-care-study": [
      "ed20699dc86826edec080cb1631c654428283086e579146e7575e26cb252550f",
      "e7dc71355bb96498d143bb951777f2ff817f3440ff9a568f5062603f082be48d",
      "e1e22e7c07f7cbdf9cafeefa812a82d510b25cdc29ff2bb38dd29eb2887a6e0a"
    ],
    "personal-system-build": [
      "02904d73fb355de5457f30b6602dc5bfe776a029e2a013e87949845e1d9648ab",
      "4cd22df605b3ad6aa3c0601538651159b7931134843fb32e2bf81a03c557aba8",
      "0adcb331c7c64688036547cbb4f7f3516b866e74ffafcef7e233ec057508740e",
      "344202448ef3eb45a497afa416b931db5f6c572707c61c15bbafbef02d2e5645"
    ],
    "everest": [
      "e2fc41a9c4785c988453ef5cce23eecbb3af744a3999a0f75b260762b7f11893"
    ],
    "new-zealand": [
      "14b6001cad5af2d3557f402290ef8ca212966f38d374316f139b543db772f881",
      "21303d7cebc3aa738e47318d6e844173700b0c85229232fb7b9e9d243addcb6c",
      "106362c7a4efbe41d1d67fa1826f8a9c089566a1d582776812669412fe7f89f4",
      "f106b9b878356af23cfc6c211043b02365a32ebddfcc333a06b2878e44154e27",
      "b847bb11d3e2edd811ebbf94874e3b0844b64b47d33de7a87470765e2829b272",
      "1c505e06f04490478e52809b503cb13535379e47810de9e17c450958482908b4",
      "5013a47e31e68f9ad5d53e70b70827bcaad198f0fd046d53f578b9e232db53da",
      "0913f3cc7e0b0c20117e449f4798163d3334288649f37e1cfc611176a0b6e399"
    ]
  },
  "downloads": {
    "daily-homepage.md": "40c691358e934e9da43fe431ce3a0d642739c8d9648fa03a9998999664248a7f",
    "decision-note.md": "bfc29ee79df5630775f4a1afa8076d597449293e2a4b556a5c3c99949c3a9eaf",
    "friction-checklist.md": "da813ad0a62837246c1270c6f1e7ee4837ced48472b8367de929638c27fec207"
  },
  "diaries": {
    "new-zealand": "a5a67faa3b8c16c69a3212a153514c80b3de96ade83bbd5076e4dfede87b384c",
    "everest": "0b2c4f2dd0f838a4818519999b477635a2ecd3e126b29715dc0716bd8b47c362",
    "venice": "f5e88804428a1debefe3faef79475f4dbab9717806b7813ec213b8b9bba5047e"
  },
  "nz_excerpts": "731cb1802808083f9b6d05e31e14b952a0df3cd85c0aeac7befb531dccb7de81",
  "bodies": {
    "after-58b-tokens": "2bc504315b6f397914dbcffe764184d525bc576f3a04fb7cfb1ec10b77f817eb",
    "solar-first-power": "3586ce1644f298e659e847f331884208525fcc2b09f2a80b0668112b02f74df0",
    "bank-kpi": "3ce54d1b8af94d4b07d77a24a1be32f826cdadd7d35982068b161f12665ed059",
    "ai-and-coachmen": "2688406f4ab370e2c37916855415f68c3296e714d89f310eb240e890b6d506f4",
    "on-taste": "25c65bda226c8df74bbd078834707b699afee9f15015606399674263d685d56b",
    "the-odyssey": "32b79fc2c3e046a17d61015319b84289cd5391ff5b2566ed2e3fea35057adbd7",
    "delegation-and-care-study": "c18571dcf1ce21a044de079242e781366cb536f76d336b81a61beef8b942184c",
    "personal-system-build": "ba75c847a6b95183a9ee2a7f118fc45bbab77686e120f47d53c61889fd44e9be",
    "new-zealand": "1ece9f07587acf6bb6f47bd902447be4cc0de5d98477d9c6a175c91b26d77941",
    "everest": "fde3934e362c02e2047cb9242c458f87a3ff9a2001b0be6177dbc19b81c86ce8",
    "venice": "e98000fc6706a6b6af7a29a0a337d9211d6401f1d092560cd11a540cd40f9911"
  }
};

const cfg = JSON.parse(read('content/site.json'));
const {site, articles, projects, travels} = cfg;
const all = [...articles, ...projects, ...travels];
const pages = ['index.html', ...all.map(x => 'pages/' + x.slug + '.html')];
const origin = 'https://kirkyang.cn/';
const mail = 'mailto:kirk@kirkyang.cn';
const boundary = '此站只代表我个人，与任何机构无关；不出现具体项目、客户与数据。';
const forbidden = ['待'+'补', '准备'+'开放', '敬请'+'期待', '暂无'+'照片', '随手'+'清单'];
const nav = ['书房', '研究与建造', '远方', '关于'];
const protectedDates = ['2026-12-13', '2026-09-02', '2026-08-22', '2026-09-06', '2026-12-14', '2026-08-29'];
const protectedMinutes = [11, 7, 7, 8, 6, 8];
const protectedTimeline = [
  ['研究观察窗', '2026-10-11', '2026-11-30'], ['第一版基线', '2026-10-30'],
  ['第三稿定稿', '2026-12-01'], ['公开归档于 kirkyang.cn', '2026-12-14']
];
assert.equal(site.name, 'Kirk Yang');
assert.equal(site.boundary, boundary, '个人声明与原话不同');
assert.equal('mailto:' + site.email, mail);
assert.equal('https://' + site.domain + '/', origin);
assert.equal(new Set(pages).size, pages.length, '页面重名');
assert(all.every(x => /^[a-z0-9-]+$/.test(x.slug)), '页面名含不兼容字符');
assert.equal(articles[0]?.slug, 'after-58b-tokens', '置顶稿不正确');
assert.deepEqual(list(root, 'pages').filter(x => x.endsWith('.html')), pages.slice(1).sort(), '生成页与配置不符，请检查旧文件');
assert.deepEqual(projects.find(x => x.slug === 'delegation-and-care-study')?.timeline, protectedTimeline, '研究时间线不正确');
if (release) {
  assert.deepEqual([articles.length, projects.length, travels.length], [6, 2, 3]);
  assert.deepEqual(articles.map(x => x.date), protectedDates);
  assert.deepEqual(articles.map(x => x.minutes), protectedMinutes);
  assert.deepEqual(all.map(x => x.slug), [...Object.keys(original.manuscripts).slice(0, 8), 'new-zealand', 'everest', 'venice']);
  assert.equal(site.sitting, '把想透的事写下来，把造过的东西留个底。');
}

const entity = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = value => value.replace(/&(#x[0-9a-f]+|#\d+|\w+);/gi, (m, x) => {
  if (x.startsWith('#')) return String.fromCodePoint(x[1] === 'x' ? parseInt(x.slice(2), 16) : Number(x.slice(1)));
  return entity[x] ?? m;
});
const attrs = s => Object.fromEntries(Array.from(s.matchAll(/\s([:\w-]+)=(["'])(.*?)\2/gs), m => [m[1], decode(m[3])]));
const text = html => decode(html.replace(/<!--.*?-->/gs, '').replace(/<[^>]+>/g, '')).trim();
const flat = s => s.replace(/\s+/gu, '');
const visible = html => flat(text(html));
const section = (html, re, label) => {
  const match = html.match(re);
  assert(match, '缺少 ' + label);
  return match[1];
};
function ordered(haystack, parts, label) {
  let cursor = 0;
  for (const segment of parts) {
    const need = flat(segment);
    if (!need) continue;
    const found = haystack.indexOf(need, cursor);
    assert(found >= 0, label + '：缺文或顺序错误「' + segment.slice(0, 32) + '」');
    cursor = found + need.length;
  }
}
function safeContent(html, file) {
  assert(!/(?:file:\/+|\/(?:Users|workspace|home\/agent|private\/var)\/|[a-z]:\\Users\\)/i.test(html), file + '：出现本机路径');
  assert(!forbidden.some(w => visible(html).includes(w) || html.includes(w)), file + '：有非正式用语或旧栏目');
}
const stats = {pages: pages.length, articles: articles.length, projects: projects.length, travels: travels.length,
  anchors: 0, localReferences: 0, quotes: {}, manuscripts: 0, imageUses: 0, tableCells: 0, downloads: 0};
const assets = new Set();
function local(file, target) {
  assert(target && target !== '#' && !/^(?:[a-z][\w+.-]*:|[\\/])|[\\\u0000-\u001f]/i.test(target.trim()), file + '：不是相对路径 ' + target);
  const url = new URL(target, origin + file);
  assert.equal(url.origin, new URL(origin).origin, file + '：非本站资源');
  const pathname = decodeURIComponent(url.pathname).replace(/^\//, '') || 'index.html';
  assert(pages.includes(pathname) || /^(?:assets\/|downloads\/|styles\.css$|script\.js$)/.test(pathname), file + ' 关联了非发布文件 ' + pathname);
  if (!assets.has(pathname)) { assert(bytes(pathname).length, pathname + ' 是空文件'); assets.add(pathname); }
  if (url.hash && pathname.endsWith('.html')) {
    assert(read(pathname).includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'), file + '：锚点不存在 ' + target);
    stats.anchors++;
  }
  stats.localReferences++;
  return pathname;
}
function coverSize(file, width, height) {
  const img = bytes(file);
  assert(img.length > 10 && img.readUInt16BE(0) === 0xffd8 && img.readUInt16BE(img.length - 2) === 0xffd9, file + '：不是完整 JPEG');
  for (let i = 2; i + 9 < img.length;) {
    if (img[i] !== 255 || img[i+1] === 255) { i++; continue; }
    const marker = img[i+1];
    if (marker === 0xda || marker === 0xd9) break;
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      assert.deepEqual([img.readUInt16BE(i+7), img.readUInt16BE(i+5)], [width, height], file + '：封面尺寸不符');
      return;
    }
    const size = img.readUInt16BE(i+2);
    assert(size >= 2, 'JPEG 段长度不正确');
    i += size + 2;
  }
  assert.fail(file + '：JPEG 尺寸不可读');
}
coverSize(site.share.image, 1200, 630);
coverSize(site.share.square, 600, 600);
function inspectPage(file) {
  const html = read(file);
  safeContent(html, file);
  const home = file === 'index.html';
  const canonical = origin + (home ? '' : file);
  const prefix = home ? '' : '../';
  assert.equal((html.match(/<h1\b/g) || []).length, 1, file + '：应有且仅有一个主标题');
  const ids = Array.from(html.matchAll(/\sid="([^"]+)"/g), m => m[1]);
  assert(ids.includes('main') && ids.length === new Set(ids).size, file + '：正文锚点缺失或 ID 重复');
  const menu = section(html, /<nav\b[^>]*class="[^"]*\bsite-nav\b[^"]*"[^>]*>(.*?)<\/nav>/s, file + ' 导航');
  assert.deepEqual(Array.from(menu.matchAll(/<a\b[^>]*>(.*?)<\/a>/gs), m => visible(m[1])), nav, file + '：主导航不正确');
  const metas = Array.from(html.matchAll(/<meta\b[^>]*>/g), m => attrs(m[0]));
  function meta(key) {
    const rows = metas.filter(m => (m.property || m.name) === key);
    assert.equal(rows.length, 1, file + '：元信息 ' + key + ' 数量异常');
    assert(rows[0].content?.trim(), file + '：空元信息 ' + key);
    return rows[0].content;
  }
  for (const [k,v] of Object.entries({
    'author': site.name, 'og:site_name': site.name, 'og:url': canonical,
    'og:image': origin + site.share.image, 'og:image:secure_url': origin + site.share.image,
    'og:image:type': 'image/jpeg', 'og:image:width': '1200', 'og:image:height': '630',
    'twitter:image': origin + site.share.image, 'twitter:card': 'summary_large_image'
  })) assert.equal(meta(k), v, file + '：' + k + ' 不正确');
  assert.equal(meta('og:image:alt'), meta('twitter:image:alt'));
  assert.equal(meta('og:title'), meta('twitter:title'));
  assert.equal(meta('description'), meta('og:description'));
  assert.equal(meta('og:description'), meta('twitter:description'));
  const first = attrs(html.match(/<img\b[^>]*>/i)?.[0] || '');
  assert(first.src === prefix + site.share.square && first.alt === '' && first['aria-hidden'] === 'true', file + '：缺少方版分享图');
  for (const fileName of ['styles.css','script.js'])
    assert(html.includes('="' + prefix + fileName + '?v=' + sha(bytes(fileName)).slice(0, 12) + '"'), file + '：资源缓存版本过期，请重新生成');
  let canonicalCount = 0;
  assert(!/<(?:base|iframe|embed|object|form)\b|\bhttp-equiv=['"]?refresh/i.test(html), file + '：出现未配置的外部入口');
  for (const [tag,name] of html.matchAll(/<([a-z][a-z0-9-]*)\b[^>]*>/gi)) {
    const a = attrs(tag);
    for (const key of ['href','src','poster','action','formaction','xlink:href','data-src']) {
      if (!(key in a)) continue;
      const target = a[key];
      if (name === 'link' && key === 'href' && a.rel === 'canonical') {
        assert.equal(target, canonical);canonicalCount++;continue;
      }
      if (name === 'a' && key === 'href' && target === mail) continue;
      local(file,target);
    }
    if (a.srcset) for (const item of a.srcset.split(',')) local(file, item.trim().split(/\s+/)[0]);
  }
  assert.equal(canonicalCount, 1, file + '：canonical 必须唯一');
  return html;
}

const home = inspectPage('index.html');
assert.equal(text(section(home, /<h1\b[^>]*>(.*?)<\/h1>/s, '首页署名')), site.name);
const about = section(home, /<section\b[^>]*\bid="about"[^>]*>(.*?)<\/section>/s, '会客室');
assert(visible(about).includes(site.sitting) && visible(about).split(boundary).length === 2, '会客室主句或声明缺失');
assert(about.includes('href="' + mail + '"') && visible(about).replaceAll(site.email,'').includes(site.domain), '会客室联系信息不完整');
assert(!/<a\b[^>]*\bdownload\b/i.test(home), '下载仅放入建造实录');
assert(visible(home).includes(flat(articles[0].summary)), '首页缺置顶稿开头');
ordered(home, all.map(item => 'href="pages/' + item.slug + '.html"'), '首页作品顺序');

function checkDates(item, html) {
  const h = section(html, /<header\b[^>]*\bdetail-header\b[^>]*>(.*?)<\/header>/s, item.slug + ' 页头');
  assert.equal(visible(section(h, /<h1\b[^>]*>(.*?)<\/h1>/s, item.slug + ' 标题')), flat(item.title));
  const card = Array.from(home.matchAll(/<a\b[^>]*href="pages\/([^"]+)\.html"[^>]*>(.*?)<\/a>/gs))
    .find(m => m[1] === item.slug)?.[2];
  assert(card, item.slug + '：缺首页入口');
  if (item.dateline) assert(visible(h).includes(flat(item.dateline)), item.slug + '：详情页缺写作时间');
  if (item.slug === 'delegation-and-care-study') {
    const front = read(item.manuscript).split(/\r?\n/).filter(x => /^\*\*(作者|写作与归档时间线|研究观察窗)\*\*：/.test(x));
    assert.equal(front.length, 3, '研究元信息不全');
    ordered(visible(h), front.map(x => x.replace(/\*/g,'')), '研究页头');
  }
  if (travels.includes(item)) for (const day of item.dateRange ?? [item.date]) assert(card.includes(day), item.slug + '：游记日期不全');
  if (articles.includes(item)) {
    const [y,m,d] = item.date.split('-').map(Number);
    assert(visible(h).includes(y+'年'+m+'月'+d+'日'), item.slug + '：首页与内页日期不一致');
    assert(visible(card).includes(flat(item.category)), item.slug + '：首页未标明栏目');
  }
  for (const fragment of [h, card]) {
    if (articles.includes(item)) {
      assert(Number.isInteger(item.minutes) && item.minutes > 0, item.slug + '：阅读时长不正确');
      const originalLength = fragment === h && item.slug === 'after-58b-tokens' ?
        (html.match(/<p\b[^>]*class="reading-length"[^>]*>(.*?)<\/p>/s)?.[1] || '') : '';
      assert(visible(fragment + originalLength).includes(item.minutes + '分钟'), item.slug + '：缺阅读时长');
      if (fragment === card) assert(fragment.includes(item.date) || visible(fragment).includes(item.date.replaceAll('-','.')), item.slug + '：缺日期');
    }
    if (fragment === card && item.timeline) for (const [label, ...dates] of item.timeline) {
      assert(visible(fragment).includes(flat(label)), item.slug + '：缺 ' + label);
      for (const date of dates) assert(fragment.includes(date) || fragment.includes(date.replaceAll('-','.')), item.slug + '：缺 ' + date);
    }
  }
}
// 当前稿件使用的 Markdown 子集。标题与时间放在独立页眉，逐段校验正文而非页面摘要。
// 外部引用只展示原始链接文字；站内脚注、列表号和格式标记不是正文字符。
const proseLines = (md, item) => {
  const lines = [];
  for (let s of md.split(/\r?\n/).map(x => x.trim())) {
    if (!s || s === '---' || s.startsWith('# ') || s.startsWith('![')) continue;
    if (/^\*\*(作者|写作与归档时间线|研究观察窗)\*\*：/.test(s) || s === '> ' + item.dateline) continue;
    if (/^\|[-:|\s]+\|$/.test(s)) continue;
    const parts = s.startsWith('|') ? s.slice(1,-1).split('|') : [s.replace(/^(?:#{2,4} |> |- |\d+\. |\[\^\d+\]: )/,'')];
    for (const part of parts) {
      const plain = part.replace(/\[([^\]]+)\]\(https?:\/\/[^\s]*?\)(?=[^\w]|$)/g,'$1')
        .replace(/\[\^\d+\]/g,'').replace(/[*\x60]/g, '').trim();
      if (plain) lines.push(plain);
    }
  }
  return lines;
};
const protectedQuotes = {};
for (const item of all) {
  const { slug } = item;
  const html = inspectPage('pages/' + slug + '.html');
  checkDates(item, html);
  const body = section(html, /<article\b[^>]*class="[^"]*\bprose\b[^"]*"[^>]*>(.*?)<\/article>/s, slug + ' 正文');
  const pure = body.replace(/<(dialog|script|template|style)\b[^>]*>.*?<\/\1>/gs,'').replace(/<button\b[^>]*>[^<>]*<\/button>/gs,'');
  if (release) {
    // 标题、段落、表格、列表、题注、出处的逐字符顺序基线；忽略排版标签和脚注的跳转按钮。
    const content = pure.replace(/<sup\b[^>]*class="fn-ref"[^>]*>.*?<\/sup>/gs,'')
      .replace(/<a\b[^>]*class="fn-back"[^>]*>.*?<\/a>/gs,'');
    const units = Array.from(content.matchAll(/<(p|cite|h2|h3|li|th|td|figcaption)\b[^>]*>(.*?)<\/\1>/gs), m => text(m[2])).filter(Boolean);
    assert.equal(sign(units), original.bodies[slug], slug + '：正文内容、空格、标点或分段与本次原件不同');
    stats.textUnits = (stats.textUnits || 0) + units.length;
  }
  const photos = item.photos || [];
  const photoHashes = photos.map(pic => {
    assert(pic.alt?.trim() && body.includes('src="../' + pic.src + '"'), slug + '：正文图片或说明缺失 ' + pic.src);
    return sha(bytes(pic.src));
  });
  if (release) assert.deepEqual(photoHashes, original.images[slug] || [], slug + '：图片或顺序与原件不同');
  stats.imageUses += photos.length;

  if (item.manuscript) {
    const md = read(item.manuscript);
    if (release) assert.equal(sha(bytes(item.manuscript)), original.manuscripts[slug], slug + '：原稿指纹不同');
    const title = md.match(/^# (.+)$/m)?.[1]?.trim();
    assert.equal(title, item.title, slug + '：原稿与配置标题不一致');
    if (item.dateline) assert(md.includes('> ' + item.dateline), slug + '：日期与原稿不一致');
    const prose = visible(pure);
    ordered(prose, proseLines(md, item), slug);
    const inlinePhotos = Array.from(md.matchAll(/^!\[[^\]]*\]\(([^)]+)\)/gm), m => m[1]);
    let at = 0;
    for (const ref of inlinePhotos) {
      const pic = photos.find(p => p.ref === ref);
      assert(pic, slug + '：没有为 ' + ref + ' 配图');
      const src = 'src="../' + pic.src + '"';
      const found = pure.indexOf(src, at);
      assert(found >= 0, slug + '：插图位置次序有误 ' + ref);
      at = found + src.length;
    }
    const caps = Array.from(md.matchAll(/^!\[[^\]]*\]\([^)]+\)\s*\n\*([^*\n]+)\*/gm), m => m[1]);
    const marks = Array.from(pure.matchAll(/<figcaption\b[^>]*>(.*?)<\/figcaption>/gs), m => m[1]);
    for (const caption of caps) assert(marks.some(m => /<(?:em|i)\b/.test(m) && visible(m).includes(flat(caption))), slug + '：图注未完整保留或未标斜体');
    stats.manuscripts++;
  } else {
    const segments = item.blocks.flatMap(b => b.text ? [b.text, b.cite || ''] : b.items || []);
    ordered(visible(pure), [...segments, ...(item.gaps || []), item.note || ''], slug);
    if (slug === 'new-zealand') assert.equal(sign([item.blocks,item.gaps,item.note]), original.nz_excerpts, '新西兰原稿、出处或事实说明发生变化');
  }
  if (original.diaries[slug]) {
    const quotes = Array.from(pure.matchAll(/<blockquote\b[^>]*>(.*?)<\/blockquote>/gs), m => m[1])
      .filter(q => /<cite\b/.test(q)).map(q => {
        const line = text(section(q, /<p\b[^>]*>(.*?)<\/p>/s, slug + ' 日记原话'));
        const cite = text(section(q, /<cite\b[^>]*>(.*?)<\/cite>/s, slug + ' 日记出处'));
        return [slug === 'new-zealand' ? line : line.replace(/^「(.*)」$/s,'$1'), cite.replace(/^——\s*/, '')];
      });
    assert.equal(sign(quotes), original.diaries[slug], slug + '：逐字摘录或出处与原文不一致');
    protectedQuotes[slug] = quotes.length;
    stats.quotes[slug] = quotes.length;
  }
  if (slug === 'delegation-and-care-study') {
    const tables = Array.from(pure.matchAll(/<table\b[^>]*>(.*?)<\/table>/gs), m => m[1]);
    const cells = tables.map(t => Array.from(t.matchAll(/<t[hd]\b[^>]*>(.*?)<\/t[hd]>/gs), m => visible(m[1])));
    const fromMd = read(item.manuscript).split(/\r?\n/).filter(s => s.startsWith('|') && !/^\|[-:|\s]+\|$/.test(s))
      .flatMap(s => s.trim().slice(1,-1).split('|').map(c => flat(c.replace(/[*\x60]/g,''))));
    assert.deepEqual(cells.flat(), fromMd, '研究表格数据变化');
    assert.equal(tables.length, 4, '应有 4 张表（含开关时间表）');
    stats.tableCells = fromMd.length;
    const toc = section(html, /<aside\b[^>]*class="[^"]*\btoc\b[^"]*"[^>]*>(.*?)<\/aside>/s, '研究目录');
    for (const [,id] of pure.matchAll(/<h2\b[^>]*\bid="([^"]+)"/g)) assert(toc.includes('href="#' + id + '"'), '研究目录未收录 ' + id);
  }
  const files = Array.from(body.matchAll(/<a\b[^>]*\sdownload(?=[\s=>])[^>]*>/gs), m => attrs(m[0]));
  const links = files.map(link => link.href);
  const downloads = item.downloads || [];
  assert.deepEqual(links, downloads.map(name => '../downloads/' + name), slug + '：下载入口与配置不符');
  for (const name of downloads) {
    const file = 'downloads/' + name;
    assert(read(file).startsWith('# '), file + '：清单格式异常');
    const link = files.find(entry => entry.href === '../' + file);
    assert.equal(link?.download, name, file + '：下载文件名不同');
    assert.equal(link?.['data-offline'], bytes(file).toString('base64'), file + '：双击预览时的离线副本不一致，请重新构建');
    if (release) assert.equal(sha(bytes(file)), original.downloads[name], file + '：下载文件与原件不符');
    stats.downloads++;
  }
}
assert.deepEqual(Object.keys(protectedQuotes).sort(), Object.keys(original.diaries).sort(), '缺少游记');
if (release) {
  assert.equal(stats.downloads, 3);
  assert.equal(stats.tableCells, 96);
  assert.equal(stats.manuscripts, 10);
}
const css = read('styles.css');
assert(/prefers-reduced-motion\s*:\s*reduce/.test(css), '缺少降低动态效果的样式');
assert(!/@import\b/i.test(css), '样式不应远程引入');
for (const [, ,url] of css.matchAll(/url\(\s*(["']?)(.*?)\1\s*\)/gi)) local('styles.css', url);
for (const file of assets) {
  if (file.endsWith('.woff2')) assert(bytes(file).subarray(0,4).toString() === 'wOF2', file + '：字体不可读');
  if (file.endsWith('.svg')) assert(!/(?:href\s*=\s*["']|url\(\s*["']?)(?:https?:)?\/\//i.test(read(file)), file + '：图形有外部地址');
}
stats.uniqueLocalFiles = assets.size;
if (publish) {
  const dest = path.resolve(root, '../publish');
  const wanted = [...pages, 'styles.css', 'script.js', ...list(root, 'downloads'), ...list(root, 'assets')].sort();
  assert.deepEqual(list(dest), wanted, 'publish/ 中有遗漏或额外文件');
  for (const file of wanted) assert(bytes(file, dest).equals(bytes(file)), file + '：发布版与源文件不一致');
  stats.publishFiles = wanted.length;
}
console.log(JSON.stringify({passed: true, release, publish, ...stats}, null, 2));

