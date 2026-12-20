const http=require('node:http');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const langs=[['en','en',''],['pt-BR','pt','index-pt-br.html'],['es','es','index-es.html'],['fr','fr','index-fr.html'],['de','de','index-de.html']];
const publicBase='https://ziontechgroup.com/ai-procurement-copilot/';
const legacyLinks=['https://ziontechgroup.com/ai-procurement-copilot/','https://github.com/Zion-support/ai-procurement-copilot','https://ziontechgroup.com','https://zion-support.github.io/zion-network/','https://network.ziontechgroup.com','https://github.com/Zion-support/zion-network/blob/main/APPS_NETWORK.md','https://github.com/Zion-support/zion-network/blob/main/network/procurement-vendor-it-reliability.md','https://ziontechgroup.com/app-network/','https://ziontechgroup.com'];
async function main(){
 const server=http.createServer((req,res)=>{
  const path=req.url.slice(1);
  if(!langs.some(x=>x[2]===path)){res.writeHead(404).end();return;}
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'}).end(fs.readFileSync(path||'index.html'));
 });
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const browser=await chromium.launch({headless:true});
 try{
  const site='http://127.0.0.1:'+server.address().port+'/';
  for(const width of [390,1366]){
   for(const [lang,dir,file] of langs){
    const page=await browser.newPage({viewport:{width,height:900}});
    const traffic=[];
    await page.route('**/*',route=>route.request().url().startsWith(site)?route.continue():route.abort());
    page.on('request',request=>traffic.push(request.url()));
    assert.equal((await page.goto(site+file+'#scope-example')).status(),200);
    await page.locator('#scope-example:focus').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),publicBase+file);
    assert.equal(await page.locator('ol>li').count(),3);
    assert.equal(await page.locator('input,form,select,button,iframe,script').count(),0);
    assert.deepEqual(await page.locator('#original-overview a').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),legacyLinks);
    assert.equal(await page.locator('#original-overview').evaluate(e=>e.open),lang==='en');
    assert.equal(await page.locator('#original-overview div[lang=en]').count(),1);
    assert.equal(await page.locator('nav a[aria-current=page]').getAttribute('hreflang'),lang);
    assert.equal(await page.locator('nav a').count(),5);
    for(const [target,_,next] of langs){
     const link=page.locator('nav a[hreflang="'+target+'"]');
     assert.equal(await link.getAttribute('href'),'./'+next+'#scope-example');
    }
    assert.equal(await page.locator('#directory-return').getAttribute('href'),'https://ziontechgroup.com/zion-app-network/directory-'+dir+'.html');
    assert.equal(await page.locator('#directory-return').getAttribute('hreflang'),lang);
    await page.keyboard.press('Tab');
    await page.locator('#directory-return:focus').waitFor();
    const qualification=page.locator('#supplier-qualification');
    assert.equal(await qualification.getAttribute('href'),'https://ziontechgroup.com/vendor-onboarding-copilot/'+file+'#onboarding-example');
    assert.equal(await qualification.getAttribute('hreflang'),lang);
    assert.ok((await qualification.innerText()).trim());
    await page.keyboard.press('Tab');
    await page.locator('#supplier-qualification:focus').waitFor();
    await page.keyboard.press('Tab');
    await page.locator('#original-overview summary:focus').waitFor();
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#original-overview').evaluate(e=>e.open),lang!=='en');
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#original-overview').evaluate(e=>e.open),lang==='en');
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth),true);
    assert.deepEqual(traffic,[site+file]);
    await page.close();
    console.log(lang+' '+width+'px: scope fragment and Tab/Space, locale, directory and supplier qualification paths, 9 legacy hrefs, no interaction requests');
   }
  }
 }finally{await browser.close();server.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
