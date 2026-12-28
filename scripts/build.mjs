import fs from 'node:fs';
const root=new URL('../',import.meta.url);
const read=path=>fs.readFileSync(new URL(path,root),'utf8');
const text=JSON.parse(read('scripts/locales.json'));
const legacy=read('scripts/original-overview.html').trim();
const css=read('scripts/style.css').trim();
const base='https://ziontechgroup.com/ai-procurement-copilot/';
const onboardingBase='https://ziontechgroup.com/vendor-onboarding-copilot/';
const names={en:'English','pt-br':'Português (Brasil)',es:'Español',fr:'Français',de:'Deutsch'};
const lang=k=>k==='pt-br'?'pt-BR':k;
const filename=k=>k==='en'?'index.html':`index-${k}.html`;
const route=k=>k==='en'?'':filename(k);
for(const [k,arr] of Object.entries(text)){
 const [title,intro,need,quotes,status,back,overview,picker,qualify,related,showcase,spareGuide,costNote,costLink,overviewBoundary,warrantyNote,warrantyLabel]=arr;
 const showcaseURL='https://ziontechgroup.com'+(k==='en'?'':'/'+(k==='pt-br'?'pt':k))+'/apps-network/';
 const html=`<!doctype html>
<html lang="${lang(k)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} | AI Procurement Copilot | Zion Tech Group</title>
<meta name="description" content="${intro}">
<link rel="canonical" href="${base+route(k)}">
${Object.keys(names).map(l=>`<link rel="alternate" hreflang="${lang(l)}" href="${base+route(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${base}">
<style>${css}</style>
</head>
<body>
<header><h1>AI Procurement Copilot</h1>
<nav aria-label="${picker}">${Object.keys(names).map(l=>`<a hreflang="${lang(l)}" lang="${lang(l)}" href="./${route(l)}#scope-example"${l===k?' aria-current="page"':''}>${names[l]}</a>`).join('')}</nav>
</header>
<main>
<section aria-labelledby="scope-example">
<h2 id="scope-example" tabindex="-1">${title}</h2>
<p class="example-note">${intro}</p>
<ol><li>${need}</li><li>${quotes}</li><li>${status}</li></ol>
<p><a id="directory-return" href="https://ziontechgroup.com/zion-app-network/directory-${k==='pt-br'?'pt':k}.html" hreflang="${lang(k)}">${back}</a></p>
<p>${qualify} <a id="supplier-qualification" href="${onboardingBase+route(k)}#onboarding-example" hreflang="${lang(k)}">${related}</a>.</p>
<p><a id="spare-guide-link" href="https://ziontechgroup.com/zion-ai-spare-parts-matcher/${route(k)}#guide" hreflang="${lang(k)}">${spareGuide}</a>.</p>
<p>${costNote} <a id="quote-cost-link" href="https://ziontechgroup.com/zion-app-network/field-quote-readiness-2026${k==='en'?'':'-'+k}.html#quote-cost-evidence-example" hreflang="${lang(k)}">${costLink}</a>.</p>
<p id="warranty-scope-note">${warrantyNote}</p>
<p><a id="warranty-scope-link" href="https://ziontechgroup.com/warranty-lens/${route(k)}#warranty-example" lang="${lang(k)}" hreflang="${lang(k)}" aria-describedby="warranty-scope-note">${warrantyLabel}</a></p>
<p><a id="app-network-showcase" href="${showcaseURL}" hreflang="${lang(k)}">${showcase}</a></p>
</section>
<details id="original-overview"${k==='en'?' open':''}><summary>${overview}</summary>
<p id="overview-boundary">${overviewBoundary}</p>
<div lang="en">${legacy}</div>
</details>
</main>
</body>
</html>
`;
 const file=new URL(filename(k),root);
 if(process.argv.includes('--check')){if(fs.readFileSync(file,'utf8')!==html)throw Error(filename(k)+' is stale');}
 else fs.writeFileSync(file,html);
}
