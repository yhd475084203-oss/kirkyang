import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const root = fileURLToPath(new URL('../', import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(root, 'content/site.json'), 'utf8'));
const assetVersion = filename => createHash('sha256').update(fs.readFileSync(path.join(root, filename))).digest('hex').slice(0,12);
const cssVersion = assetVersion('styles.css');
const jsVersion = assetVersion('script.js');
const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localAsset = value => {
  if (!/^assets\/[\w\-./]+$/.test(value) || value.includes('..')) throw Error(`Invalid asset: ${value}`);
  if (!fs.existsSync(path.join(root, value))) throw Error(`Missing asset: ${value}`);
  return value;
};
const image = (src, alt, prefix = '', extra = '') => `<img src="${prefix}${esc(localAsset(src))}" alt="${esc(alt)}" decoding="async" ${extra}>`;
// 从 JPEG 文件头读真实像素尺寸，避免写死的 width/height 把竖图按横图比例裁掉
function jpegSize(file) {
  const buf = fs.readFileSync(path.join(root, file));
  if (buf.readUInt16BE(0) !== 0xFFD8) return null;
  let i = 2;
  while (i + 9 < buf.length) {
    if (buf[i] !== 0xFF) { i++; continue; }
    const marker = buf[i + 1];
    if (marker >= 0xC0 && marker <= 0xCF && ![0xC4, 0xC8, 0xCC].includes(marker))
      return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    if (marker === 0xD8 || (marker >= 0xD0 && marker <= 0xD9)) { i += 2; continue; }
    i += 2 + buf.readUInt16BE(i + 2);
  }
  return null;
}
function sizeOf(src) {
  if (/\.jpe?g$/i.test(src)) return jpegSize(src);
  if (/\.png$/i.test(src)) {
    const buf=fs.readFileSync(path.join(root,src));
    if (buf.toString('ascii',1,4)==='PNG') return {w:buf.readUInt32BE(16),h:buf.readUInt32BE(20)};
  }
  return null;
}
function pictureSize(src) {
  const s = sizeOf(localAsset(src));
  return s ? `width="${s.w}" height="${s.h}" style="--image-ratio:${(s.w/s.h).toFixed(8)}"` : '';
}

const {site} = data;
const links = [['writing','书房'],['workshop','研究与建造'],['travel','远方'],['about','关于']];
const allPages = [...data.articles, ...data.projects, ...data.travels];
const pageIds = new Set(allPages.map(p => p.slug));
if(pageIds.size !== allPages.length || allPages.some(p=> !/^[a-z0-9-]+$/.test(p.slug))) throw Error('Invalid or duplicate slug.');
const cardId = item => 'card-' + item.slug;
const number = index => String(index + 1).padStart(2, '0');
const nextIn = (list, i) => list.length > 1 ? list[(i+1) % list.length] : null;
const indexUrl = prefix => prefix + 'index.html';
function header(prefix, current) {
  const labels = links.map(([id, label]) => {
    const active = current === id ? ' aria-current="location"' : '';
    return `<li><a href="${prefix ? indexUrl(prefix) : ''}#${id}"${active}>${label}</a></li>`;
  });
  return `<a class="skip-link" href="#main">跳到正文</a>
  <header class="masthead">
    <a class="wordmark" href="${indexUrl(prefix)}" aria-label="${esc(site.domain)}，${esc(site.name)}，返回首页">${esc(site.domain)}</a>
    <nav class="site-nav" aria-label="首页栏目"><ul>${labels.join('')}</ul></nav>
  </header>`;
}
// 发布地址只供 canonical 和分享元信息使用。站内导航、资源与下载保持相对路径，解压后也能打开。
function shell(content, page = null, section = '') {
  const prefix = page ? '../' : '';
  const canonical = `https://${site.domain}/${page ? 'pages/' + page.slug + '.html' : ''}`;
  const title = page ? `${page.title} · ${site.name}` : site.title;
  const description = page?.summary || site.description;
  const cover = `https://${site.domain}/${localAsset(site.share.image)}`;
  const square = localAsset(site.share.square);
  return `<!doctype html>
<html lang="zh-Hans"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#F3F4F6" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#131519" media="(prefers-color-scheme: dark)">
  <meta name="author" content="${esc(site.name)}">
  <meta name="format-detection" content="telephone=no,email=no,address=no">
  <meta name="description" content="${esc(description)}">
  <title>${esc(title)}</title>
  <link rel="canonical" href="${esc(canonical)}">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:type" content="${page ? 'article' : 'website'}">
  <meta property="og:title" content="${esc(title)}">
  <meta property="og:description" content="${esc(description)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(cover)}">
  <meta property="og:image:secure_url" content="${esc(cover)}">
  <meta property="og:image:type" content="image/jpeg">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="${esc(site.share.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(title)}">
  <meta name="twitter:description" content="${esc(description)}">
  <meta name="twitter:image" content="${esc(cover)}">
  <meta name="twitter:image:alt" content="${esc(site.share.alt)}">
  <link rel="icon" href="${prefix}assets/favicon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="${prefix}styles.css?v=${cssVersion}">
</head>
<body data-section="${section}" data-page="${page?.slug||"home"}">
  ${header(prefix,section)}
  ${image(square,'',prefix,'width="600" height="600" aria-hidden="true" hidden fetchpriority="low"')}
  ${content}
  <footer class="site-footer">
    <a href="${indexUrl(prefix)}" class="footer-name">${esc(site.name)}</a>
    <p><a href="${prefix ? indexUrl(prefix) : ''}#about" aria-label="${esc(site.domain)}，前往会客室">${esc(site.domain)}</a></p>
    <a class="back-top" href="#main">回到顶部 <span aria-hidden="true">↑</span></a>
  </footer>
  <script src="${prefix}script.js?v=${jsVersion}"></script>
</body></html>`;
}
const sectionHead = title => `<header class="section-head"><h2>${esc(title)}</h2></header>`;

// 正文锚点、返回落点和整行链接共用同一把键，读完可回到刚点过的那一篇。
const card = (item, cls, label) => `<a id="${cardId(item)}" class="${cls}" href="pages/${item.slug}.html" aria-label="${esc([item.cardTitle || item.title,item.subtitle].filter(Boolean).join(' · '))}"><article>${label}</article></a>`;
const dateTag = value => `<time datetime="${esc(value)}">${esc(value)}</time>`;
const interval = values => values.map(dateTag).join(' – ');
// 每组断点都必须能逐字还原原题；编辑原稿后，未命中的新作交由浏览器自然换行。
const wraps = new Map([
  '一项个人多智能体系统的|单案例开关追踪',
  '拨得动的委托，|拨不动的操心',
  '光伏成为我国第一大电源|意味着什么',
  '银行员工自己掏1万买业绩：|他成了自己本月最后一个客户',
  '银行员工自己掏 1 万买业绩：|他成了自己本月最后一个客户',
  '品味：在无限可能性中|做减法的判断力',
  '新西兰 · 南岛自驾|与一场事故',
  '威尼斯与意大利：|抱团走过的一条线',
  '一、被拆掉的过滤器：|提需求一寸没涨，|翻倍的全是按确认',
  '二、草坪上的十八座墓碑，|与比打游戏更隐蔽的麻药',
  '三、AI 从不拉平差距，|它只放大你原本是谁',
  '5.3 追进度在增加，|但不是在追派出去的活',
  '6.1 系统行为指标|不能替代人的负担指标',
  '一、统一驾驶舱：|把分散的状态收进同一页',
  '二、星枢与灵枢：|试图消灭中间摩擦',
  '四、大浪淘沙之后，|留下来还在用的三张纸',
  '4. 案例：Rick Rubin|——品味的极端样本',
].map(rule=>[rule.split('|').join(''),rule.split('|')]));
const typography = text => wraps.has(text)
  ? wraps.get(text).map(unit=>`<span class="phrase">${esc(unit)}</span>`).join('')
  : esc(text);
const phrase = text => text.replace(/AI 用量：460 亿 token。|（20 天基线 ＋ 31 天自然开关追踪）|个人选择与期望。|踏实得多。/g,'<span class="phrase">$&</span>');
function titleParts(text) {
  const at = text.indexOf('：');
  if (at<0) return esc(text);
  return `<span class="title-main">${typography(text.slice(0,at))}</span><span class="title-joint">：</span><span class="title-sub">${typography(text.slice(at+1))}</span>`;
}
const titleMarkup = p => ['after-58b-tokens','delegation-and-care-study','personal-system-build'].includes(p.slug) ? titleParts(p.title) : typography(p.title);
const timeRows = p => `<dl class="time-rows">${p.timeline.map(([title,...dates])=>`<div><dt>${esc(title)}</dt><dd>${interval(dates)}</dd></div>`).join('')}</dl>`;
function writingCard(p,i) {
  const main = i===0;
  const text=`<h3>${main ? titleMarkup(p) : typography(p.cardTitle||p.title)}</h3>
      ${main?`<p class="card-summary">${phrase(esc(p.summary))}</p>`:''}
      <p class="card-bottom"><span>${esc(p.category)}</span><span>${dateTag(p.date)}</span><span>约 ${p.minutes} 分钟</span><span aria-hidden="true">→</span></p>`;
  return `<li>${card(p,'article-card'+(main?' lead-card':''),text)}</li>`;
}
function projectCard(p) {
  const text=`<figure class="media project-media">${image(p.asset,p.caption,'','width="1200" height="800" loading="lazy"')}</figure>
      <p class="project-kind">${p.downloads ? '系统建造实录 · 附三张留用清单' : esc(p.category)}</p>
      <h3>${titleMarkup(p)}</h3>
      ${timeRows(p)}`;
  return `<li class="rail-card">${card(p,'project-card',text)}</li>`;
}
function travelPlate(p) {
  if(p.blocks || p.coverPhoto!==undefined) {
    const photo=p.photos[p.coverPhoto??0];
    if(!photo) throw Error('找不到指定的游记封面：'+p.slug);
    return {src:photo.src,alt:photo.alt,size:pictureSize(photo.src),real:true};
  }
  return {src:p.asset,alt:p.caption,size:'width="1600" height="1000"',real:false};
}
function travelCard(p) {
  const cover = travelPlate(p);
  const meta = p.dateRange ? interval(p.dateRange) : `${esc(p.period)} · ${dateTag(p.date)} 成篇`;
  const text=`<figure class="media travel-media${cover.real?' is-photo':''}">${image(cover.src,cover.alt,'',`loading="lazy" ${cover.size}`)}</figure>
      <div class="travel-caption"><h3>${esc(p.cardTitle)}</h3>
      <p class="travel-subtitle">${esc(p.subtitle)}</p>
      <p class="meta">${meta}</p></div>`;
  return `<li class="rail-card">${card(p,'travel-card',text)}</li>`;
}
function home() {
  const content = `<main id="main">
  <section class="hero" aria-labelledby="hero-name">
    <h1 id="hero-name">${esc(site.name)}</h1>
    ${image('assets/orbit.svg','','','class="orbit" width="1200" height="520" aria-hidden="true" fetchpriority="high"')}
  </section>
  <section class="writing" id="writing">
    ${sectionHead('书房')}
    <ul class="writing-list">${data.articles.map(writingCard).join('\n    ')}</ul>
  </section>
  <section class="workshop" id="workshop">
    ${sectionHead('研究与建造')}
    <div class="rail-wrap"><ul class="rail" id="projects-rail" aria-label="研究与建造">${data.projects.map(projectCard).join('\n    ')}</ul></div>
  </section>
  <section class="travel" id="travel">
    ${sectionHead('远方')}
    <div class="rail-wrap"><ul class="rail" id="travel-rail" aria-label="旅行记录">${data.travels.map(travelCard).join('\n    ')}</ul></div>
  </section>
  <section class="about" id="about">
    ${sectionHead('会客室')}
    <div class="about-body">
      <figure class="portrait">${image(data.portrait.src,data.portrait.alt,'',`width="900" height="1200" loading="lazy" style="object-position:${esc(data.portrait.position||'50% 50%')}"`)}<figcaption>${esc(site.name)}</figcaption></figure>
      <div class="about-copy">
        <p class="about-now">${site.sitting.split(/(?<=，)/).map(s=>`<span class="phrase">${esc(s)}</span>`).join('')}</p>
        <div class="connect-list">
          <a href="#main"><span>个人主页</span><span>${esc(site.domain)} <span aria-hidden="true">↑</span></span></a>
          <a href="mailto:${esc(site.email)}"><span>给我写信</span><span>${esc(site.email)} <span aria-hidden="true">↗</span></span></a>
        </div>
        <p class="source-note">${esc(site.boundary).replace('；','；<br>')}</p>
      </div>
    </div>
  </section>
</main>`;
  return shell(content);
}

// 图文直接在静态 HTML 中开放；查看器使用页面已有的本地图源。
function lightbox(photos) {
  if(!photos.length) return '';
  return `<div id="gallery-data" hidden>${photos.map(p=>`<span data-src="../${esc(localAsset(p.src))}" data-alt="${esc(p.alt)}"></span>`).join('')}</div>
  <dialog class="lightbox" aria-label="影像查看器">
    <div class="lightbox-toolbar"><span class="lightbox-counter"></span>
      <button data-actual aria-pressed="false">原尺寸</button>
      <button data-close aria-label="关闭影像查看器">关闭 ×</button>
    </div>
    <div class="lightbox-viewport" tabindex="0" aria-label="图片，原尺寸下可移动查看细节"><img class="lightbox-image" alt=""></div>
    <div class="lightbox-toolbar"><button data-photo-step="-1" aria-label="上一张照片">← 上一张</button><p class="lightbox-caption"></p><button data-photo-step="1" aria-label="下一张照片">下一张 →</button></div>
  </dialog>`;
}
function plate(p,i,caption='',kind='inline-photo',eager=false) {
  const item=p.photos[i];
  if (!item) throw Error(`${p.slug} 缺少图片 ${i}`);
  const img=image(item.src,item.alt,'../',`${eager?'fetchpriority="high"':'fetchpriority="low"'} ${pictureSize(item.src)}`);
  const button=`<button class="zoom-button" aria-label="放大第 ${i+1} 张：${esc(item.alt)}" data-lightbox="${i}" hidden></button>`;
  return `<figure class="${kind}${caption?'':' no-caption'}" data-photo="${i}">${img}<figcaption data-frame="${number(i)} / ${number(p.photos.length-1)}">${caption?`<span>${caption}</span>`:''}${button}</figcaption></figure>`;
}
function nzStory(t) {
  let chapter=0;
  const cover=plate(t,0,esc(t.photos[0].caption).replace(/。(?=.)/g,'。<br>'),'detail-image story-cover',true);
  const blocks=t.blocks.map(b=>{
    if(b.type==='h2') return `<h2 id="part-${++chapter}">${esc(b.text)}</h2>`;
    if(b.type==='quote') return `<blockquote class="diary-quote"><p>${esc(b.text)}</p><cite>${esc(b.cite)}</cite></blockquote>`;
    if(b.type==='list') return `<ul>${b.items.map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`;
    if(b.type==='note') return `<p class="source-note">${esc(b.text)}</p>`;
    if(b.type==='photo') {
      const caption=t.photos[b.index].caption.split(/(?<=[。，])/).map(part=>`<span class="phrase">${esc(part)}</span>`).join('');
      return plate(t,b.index,caption);
    }
    if(b.type==='p') return `<p>${esc(b.text)}</p>`;
    throw Error('未知记录：'+b.type);
  }).join('\n');
  const end = `<div class="record-notes"><h2 id="notes">关于记录</h2><ul>${t.gaps.map(g=>`<li>${esc(g)}</li>`).join('')}</ul></div>`;
  // 8 张原片始终可见；浏览器不支持对话框时，仍可沿原始地址查看大图。
  const grid=`<div class="photo-grid contact-sheet">${t.photos.map((p,i)=>`<a href="../${esc(localAsset(p.src))}" data-lightbox="${i}" aria-label="放大查看：${esc(p.caption)}">${image(p.src,p.alt,'../',`fetchpriority="low" ${pictureSize(p.src)}`)}</a>`).join('')}</div>`;
  return cover+blocks+end+grid+`<p class="source-note endnote">${esc(t.note)}</p>`;
}


// 专门处理这套稿件的可审计 Markdown 子集，不开放 HTML 注入或站外加载。
// 来源链接只留下原文标签；论文文末原有的纯文字网址继续以纯文字排印。
function inline(s,study=false) {
  let text=esc(s.replace(/\[([^\]]+)\]\(https?:\/\/[^)]+\)/g,'$1'))
    .replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g,'<em>$1</em>')
    .replace(/`([^`]+)`/g,'<code>$1</code>');
  if(study) text=text.replace(/\[(\d+)\]/g,'<a class="ref-link" href="#ref-$1">[$1]</a>');
  return text.replace(/\[\^(\d+)\]/g,'<sup class="fn-ref"><a id="cite-$1" href="#note-$1" aria-label="注 $1">[$1]</a></sup>');
}
// 表头与指标按语义分组。仅在窄列发生软断行，纯文本和复制结果与原稿相同。
const tablePhrases = new Map([
  '已编码非 X |消息（日均）','核心与拍板 |C+D','派单数|（有回执）',
  '每次派单|平均追问','24 小时内|确认返工率','开|（22 日晨关）',
  '非 M 摩擦|（R+L+T+S+F）','指标（主口径，|占比 · 日均条数）',
  '派单重活／|全部重活'
].map(rule=>[rule.replace('|',''),rule.split('|')]));
function tableText(cell) {
  if(tablePhrases.has(cell)) {
    return tablePhrases.get(cell).map(s=>`<span class="cell-word${s.startsWith('（R+')?' formula':''}">${inline(s)}</span>`).join('');
  }
  return inline(cell)
    .replace(/^(\d,\d{3})(（[\d.]+）)$/,'$1<span class="per-day">$2</span>')
    .replace(/^(\d\d-\d\d–\d\d-\d\d)$/,'<span class="date-pair">$1</span>');
}
function paperTable(lines,n,caption) {
  const rows=lines.map(line=>line.slice(1,-1).split('|').map(cell=>cell.trim()));
  const [head,align,...body]=rows;
  if(!body.length || rows.some(row=>row.length!==head.length) || align.some(s=>!/^:?-+:?$/.test(s))) throw Error('表格行列不匹配：'+n);
  const tr=(row,header)=>`<tr>${row.map((cell,i)=>{
    const tag=header||i===0?'th':'td';
    const scope=header?' scope="col"':i===0?' scope="row"':'';
    const numeric=align[i].endsWith(':')?' class="num"':'';
    return `<${tag}${scope}${numeric}>${tableText(cell)}</${tag}>`;
  }).join('')}</tr>`;
  const name=esc(caption?caption.split('：')[0].replace(/\*/g,''):'派单闸时间线');
  return `<figure class="paper-table cols-${head.length}"><div class="table-scroll" role="region" aria-label="${name}" tabindex="0">
    <table aria-label="${name}"><thead>${tr(head,true)}</thead><tbody>${body.map(row=>tr(row,false)).join('')}</tbody></table>
  </div>${caption?`<figcaption>${inline(caption)}</figcaption>`:''}</figure>`;
}
function downloadLine(text,p) {
  const hit=text.match(/^(.*?)(→ 下载 `([\w-]+\.md)`)$/);
  if (!hit || !p.downloads?.includes(hit[3]) || !fs.existsSync(path.join(root,'downloads',hit[3]))) throw Error('下载指向的清单不存在：'+text);
  const offline=fs.readFileSync(path.join(root,'downloads',hit[3])).toString('base64');
  return `<a href="../downloads/${esc(hit[3])}" download="${esc(hit[3])}" data-offline="${offline}"><span>${inline(hit[1])}</span><span class="download-file">${inline(hit[2])}</span></a>`;
}
function manuscript(p) {
  if(!/^content\/[\w\-]+\.md$/.test(p.manuscript)) throw Error('稿件地址须为 content/英文文件名.md');
  const src=fs.readFileSync(path.join(root,p.manuscript),'utf8').replace(/^\uFEFF/,'');
  const lines=src.split(/\r?\n/).map(x=>x.trim()).filter(Boolean);
  const paper=p.slug==='delegation-and-care-study';
  const images=new Set();
  const md=x=>inline(x,paper);
  const title=lines.findIndex(l=>l.startsWith('# '));
  if(title<0 || lines[title].slice(2)!==p.title) throw Error(`请核对 ${p.manuscript} 与 site.json 中的标题`);
  lines.splice(title,1);
  let front='';
  if(paper) {
    const meta=lines.splice(0,3);
    if(!meta[0].startsWith('**作者**') || !meta[1].startsWith('**写作与归档时间线**') || !meta[2].startsWith('**研究观察窗**') || lines.shift()!=='---') throw Error('无法识别论文的署名、归档和研究观察窗。');
    const milestones=meta[1].split('：');
    const history=milestones.slice(1).join('：').split(' · ').map(item=>{
      const m=item.match(/^(.+?)(\d{4} 年 \d+ 月 \d+ 日)$/);
      if(!m) return inline(item);
      const iso=m[2].match(/\d+/g).map(x=>x.padStart(2,'0')).join('-');
      return `<span class="milestone"><span>${esc(m[1])}</span><time datetime="${iso}">${esc(m[2])}</time></span>`;
    }).join('<span class="timeline-dot"> · </span>');
    front=`<div class="study-front"><p>${md(meta[0])}</p><p class="study-history">${md(milestones[0])}：${history}</p><p class="observation">${phrase(md(meta[2]))}</p></div>`;
  } else {
    if(lines.shift()!=='> '+p.dateline) throw Error(`请核对 ${p.manuscript} 与 site.json 中的日期行`);
    front=dateline(p);
  }
  let i=0,chapter=0,sub=0,tables=0,refs=false,afterRule=false;
  const html=[];
  const isCaption=()=>/^\*[^*]+\*$/.test(lines[i]||'');
  while(i<lines.length) {
    const s=lines[i++];
    if(s==='---') { html.push('<hr>'); afterRule=true; continue; }
    if(s.startsWith('## ')) {
      const label=s.slice(3);
      refs=label==='参考文献';
      afterRule=false;
      html.push(`<h2 id="part-${++chapter}">${wraps.has(label)?typography(label):md(label)}</h2>`); continue;
    }
    if(s.startsWith('### ')) {
      html.push(`<h3 id="sub-${++sub}">${wraps.has(s.slice(4))?typography(s.slice(4)):md(s.slice(4))}</h3>`); continue;
    }
    if(s.startsWith('![')) {
      const key=s.match(/^!\[.*?\]\(([^)]+)\)$/)?.[1];
      const index=p.photos.findIndex(img=>img.ref===key);
      if(index<0) throw Error(`${p.manuscript} 图引用未登记：${s}`);
      images.add(index);
      const caption=isCaption()?md(lines[i++]):'';
      html.push(plate(p,index,caption,'inline-photo',i<=3)); continue;
    }
    if(s.startsWith('|')) {
      const table=[s];
      while(lines[i]?.startsWith('|')) table.push(lines[i++]);
      html.push(paperTable(table,++tables,isCaption()?lines[i++]:''));
      continue;
    }
    if(s.startsWith('> ')) {
      const text=s.slice(2);
      if(lines[i]?.startsWith('> —— ')) {
        html.push(`<blockquote class="diary-quote quoted"><p>${md(text)}</p><cite>${md(lines[i++].slice(2))}</cite></blockquote>`);
      } else html.push(`<blockquote class="citation"><p>${md(text)}</p></blockquote>`);
      continue;
    }
    if(/^\[\^\d+\]: /.test(s)) {
      const [,n,text]=s.match(/^\[\^(\d+)\]: (.+)$/);
      html.push(`<p class="footnote" id="note-${n}"><a class="fn-back" href="#cite-${n}" aria-label="返回注 ${n} 在正文的位置">[${n}]</a> ${md(text)}</p>`);
      continue;
    }
    if(/^(?:-|\d+\.) /.test(s)) {
      const ordered=s[0]!=='-',pat=ordered?/^(\d+)\. (.+)$/:/^(-) (.+)$/;
      const list=[s]; while(pat.test(lines[i]||'')) list.push(lines[i++]);
      const download=!!p.downloads && ordered && list.some(x=>x.includes('→ 下载 `'));
      const tag=ordered?'ol':'ul';
      const cls=refs?' class="references"':download?' class="download-list"':'';
      const li=list.map(t=>{
        const [,n,text]=t.match(pat);
        const attrs=(ordered?` value="${n}"`:'')+(refs?` id="ref-${n}"`:'');
        return `<li${attrs}>${download?downloadLine(text,p):md(text)}</li>`;
      }).join('');
      html.push(`<${tag}${cls}>${li}</${tag}>`);continue;
    }
    let cls='';
    if(s.startsWith('*（全文约')) cls='reading-length';
    else if(/^\*[^*]/.test(s) || afterRule && ('（*'.includes(s[0])||s.startsWith('token 用量'))) cls='source-note';
    else if(paper && s.startsWith('**关键词')) cls='keywords';
    html.push(`<p${cls?' class="'+cls+'"':''}>${phrase(md(s))}</p>`);
  }
  // 旅行页支持在正文插图之外继续扩展图册：登记到 photos[] 即可显示，无需改模板。
  const rest=p.photos.map((img,index)=>({img,index})).filter(({index})=>!images.has(index)&&index!==p.coverPhoto);
  if(rest.length) {
    if(!data.travels.includes(p)) throw Error(`${p.slug} 有插图尚未放入稿件`);
    for(const {img,index} of rest) html.push(plate(p,index,esc(img.caption||'')));
  }
  return {front,body:html.join('\n')};
}


function dateline(p) {
  const parts=esc(p.dateline).split(' · ');
  const dates=(parts.length>2?[parts.slice(0,-1).join(' · '),parts.at(-1)]:parts).map(line=>`<span class="date-unit">${line}</span>`);
  return `<p class="dateline">${dates.join('<span class="timeline-dot"> · </span>')}</p>`;
}
function chapterNav(body) {
  const chapters=[...body.matchAll(/<h2 id="([^"]+)">(.+?)<\/h2>/g)].map(m=>[m[1],m[2].replace(/<[^>]+>/g,"")]);
  if(chapters.length<2) return '';
  const out=chapters.map(([id,title],i)=>{
    const match=title.match(/^(?:([一二三四五六七八九十]+)、|(\d+)\.?\s+)(.+)$/);
    const hasParts=chapters.some(([k,name])=>/^\d+\.?\s+/.test(name));
    const numberText=hasParts ? match?String(match[2]).padStart(2,'0'):'·' : number(i);
    return `<a href="#${id}"><span aria-hidden="true">${numberText}</span><b>${match?match[3]:title}</b></a>`;
  }).join('\n    ');
  return `<aside class="toc" aria-label="本页目录"><details><summary>目录</summary>${out}</details></aside>`;
}
function detail(p,group,label,next) {
  const returnTo = `../index.html#${cardId(p)}`;
  const {body,front}=p.blocks ? {body:nzStory(p),front:dateline(p)} : manuscript(p);
  const kicker=group==='writing' && p.slug!=='after-58b-tokens'?`${esc(p.category)}　·　约 ${p.minutes} 分钟`:esc(p.category);
  const nextLabel = {writing:'下一篇',workshop:'另一件作品',travel:'下一站'}[group];
  let artwork='';
  if(group==='travel' && !p.blocks) {
    const cover=travelPlate(p);
    artwork=cover.real?plate(p,p.coverPhoto,esc(p.photos[p.coverPhoto].caption||''),'detail-image story-cover',true):`<figure class="detail-image etched-cover">${image(cover.src,cover.alt,'../',cover.size)}</figure>`;
  }
  return shell(`<div class="reading-progress" aria-hidden="true"></div>
  <main id="main" class="detail-main">
    <a class="back-link" href="${returnTo}"><span aria-hidden="true">←&nbsp;</span>返回${label}</a>
    <header class="detail-header">
      <p class="section-kicker">${kicker}</p>
      <h1>${titleMarkup(p)}</h1>
      ${front}
    </header>
    <div class="reading-layout">${chapterNav(body)}<article class="prose">${artwork}${body}</article></div>
    <nav class="detail-bottom" aria-label="继续阅读">
      <a href="${returnTo}"><small>← 返回首页</small><span>${label}</span></a>
      ${next?`<a href="${next.slug}.html"><small>${nextLabel} →</small><span>${typography(next.title)}</span></a>`:''}
    </nav>
  </main>${lightbox(p.photos)}`,p,group);
}
function write(relative,text) {
  const dest=path.join(root,relative);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,text+'\n');
}
const output=new Map([['index.html',home()]]);
[data.articles,data.projects,data.travels].forEach((list,i)=>{
  const [key,label]=links[i];
  list.forEach((p,k)=>output.set(`pages/${p.slug}.html`,detail(p,key,label,nextIn(list,k))));
});
for(const [file,html] of output) write(file,html);
console.log(`已生成首页和 ${allPages.length} 个内页，清单均取自 downloads/。`);

