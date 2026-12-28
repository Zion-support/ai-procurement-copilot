const http=require('node:http');
const fs=require('node:fs');
const assert=require('node:assert/strict');
const showcaseLabels={en:'Explore the app network showcase','pt-BR':'Explorar a vitrine da rede de apps',es:'Explorar el catálogo de la red de aplicaciones',fr:'Explorer le catalogue du réseau d’applications',de:'Den Katalog des App-Netzwerks erkunden'};
const showcaseURL=(lang,dir)=>'https://ziontechgroup.com'+(lang==='en'?'':'/'+dir)+'/apps-network/';
const langs=[['en','en',''],['pt-BR','pt','index-pt-br.html'],['es','es','index-es.html'],['fr','fr','index-fr.html'],['de','de','index-de.html']];
const publicBase='https://ziontechgroup.com/ai-procurement-copilot/';
const legacyLinks=['https://ziontechgroup.com/ai-procurement-copilot/','https://github.com/Zion-support/ai-procurement-copilot','https://ziontechgroup.com','https://zion-support.github.io/zion-network/','https://network.ziontechgroup.com','https://github.com/Zion-support/zion-network/blob/main/APPS_NETWORK.md','https://github.com/Zion-support/zion-network/blob/main/network/procurement-vendor-it-reliability.md','https://ziontechgroup.com'];
const spareLabels={"en":"Review what to verify before buying a spare","pt-BR":"Veja o que verificar antes de comprar uma peça de reposição","es":"Consulta qué verificar antes de comprar un repuesto","fr":"Voir les points à vérifier avant d’acheter une pièce de rechange","de":"Prüfen Sie, was vor dem Kauf eines Ersatzteils zu beachten ist"};
const spareURL=file=>'https://ziontechgroup.com/zion-ai-spare-parts-matcher/'+file+'#guide';
const costLabels={"en":"See why an unknown cost is not zero","pt-BR":"Veja por que um custo desconhecido não é zero","es":"Consulta por qué un costo desconocido no es cero","fr":"Voyez pourquoi un coût inconnu n’est pas nul","de":"Lesen Sie, warum unbekannte Kosten nicht null sind"};
const costURL=lang=>'https://ziontechgroup.com/zion-app-network/field-quote-readiness-2026'+(lang==='en'?'':'-'+lang.toLowerCase())+'.html#quote-cost-evidence-example';
const warrantyContracts={
  "en": [
    "Separate fictional comparison: after both offers document the same part, both state a 12-month warranty. Offer A starts coverage at invoicing on 1 January; offer B starts at delivery on 1 February. The same stated duration does not establish the same coverage period. Confirm the exact start and end dates, applicable part, exclusions, return procedure and freight/labor responsibilities in writing before comparing. A documented warranty is not purchasing approval or proof of coverage for a later incident.",
    "Review the separate warranty evidence checklist for a later return"
  ],
  "pt-BR": [
    "Comparação fictícia separada: depois que as duas propostas documentam a mesma peça, ambas indicam garantia de 12 meses. A proposta A inicia a cobertura no faturamento em 1º de janeiro; a proposta B, na entrega em 1º de fevereiro. O mesmo prazo declarado não comprova o mesmo período de cobertura. Confirme por escrito as datas exatas de início e fim, a peça aplicável, as exclusões, o procedimento de devolução e quem paga frete e mão de obra antes de comparar. Garantia documentada não significa aprovação de compra nem comprova cobertura de um incidente futuro.",
    "Veja a lista separada de evidências de garantia para uma devolução futura"
  ],
  "es": [
    "Comparación ficticia independiente: una vez que ambas ofertas documentan la misma pieza, ambas indican una garantía de 12 meses. La oferta A inicia la cobertura al facturar el 1 de enero; la oferta B, al entregar el 1 de febrero. La misma duración declarada no acredita el mismo periodo de cobertura. Confirma por escrito las fechas exactas de inicio y fin, la pieza aplicable, las exclusiones, el procedimiento de devolución y quién asume el transporte y la mano de obra antes de comparar. Una garantía documentada no supone aprobación de compra ni acredita la cobertura de una incidencia futura.",
    "Consulta la lista independiente de evidencias de garantía para una devolución posterior"
  ],
  "fr": [
    "Comparaison fictive distincte : après avoir documenté la même pièce, les deux offres annoncent une garantie de 12 mois. L’offre A fait débuter la couverture à la facturation le 1er janvier ; l’offre B, à la livraison le 1er février. Une durée annoncée identique ne prouve pas une période de couverture identique. Avant de comparer, confirmez par écrit les dates exactes de début et de fin, la pièce concernée, les exclusions, la procédure de retour et la prise en charge du transport et de la main-d’œuvre. Une garantie documentée ne vaut ni approbation d’achat ni preuve de couverture d’un incident ultérieur.",
    "Consulter la liste distincte des justificatifs de garantie pour un retour ultérieur"
  ],
  "de": [
    "Separater fiktiver Vergleich: Nachdem beide Angebote dasselbe Teil dokumentieren, nennen beide eine Garantie von 12 Monaten. Bei Angebot A beginnt die Deckung mit der Rechnungsstellung am 1. Januar, bei Angebot B mit der Lieferung am 1. Februar. Dieselbe angegebene Dauer belegt nicht denselben Deckungszeitraum. Bestätigen Sie vor dem Vergleich schriftlich die genauen Anfangs- und Enddaten, das betreffende Teil, Ausschlüsse, das Rücksendeverfahren und die Zuständigkeit für Fracht und Arbeitskosten. Eine dokumentierte Garantie ist weder eine Einkaufsfreigabe noch ein Deckungsnachweis für einen späteren Vorfall.",
    "Die separate Checkliste der Garantienachweise für eine spätere Rücksendung ansehen"
  ]
};
const warrantyURL=file=>'https://ziontechgroup.com/warranty-lens/'+file+'#warranty-example';
function checkWarranty(pages){
 for(const [lang,,file] of langs){
  const html=pages[file||'index.html'];
  const section=html.split('<section aria-labelledby="scope-example">')[1].split('</section>')[0];
  const [note,label]=warrantyContracts[lang];
  assert.ok(section.includes('<p id="warranty-scope-note">'+note+'</p>'),lang);
  assert.deepEqual([...section.matchAll(/<a id="warranty-scope-link" href="([^"]+)" lang="([^"]+)" hreflang="([^"]+)" aria-describedby="([^"]+)">([^<]+)<\/a>/g)].map(m=>m.slice(1)),[[warrantyURL(file),lang,lang,'warranty-scope-note',label]],lang);
  assert.equal((html.match(/<a\b/g)||[]).length,19,lang);
  assert.equal((section.match(/<ol><li>/g)||[]).length,1,lang);
 }
}
function checkCost(){
 for(const [lang,dir,file] of langs){
  const html=fs.readFileSync(file||'index.html','utf8');
  const section=html.split('<section aria-labelledby="scope-example">')[1].split('</section>')[0];
  const links=[...section.matchAll(/<a id="quote-cost-link" href="([^"]+)" hreflang="([^"]+)">([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(([,href,language,label])=>[href,language,label]),[[costURL(lang),lang,costLabels[lang]]],lang);
  assert.equal((html.match(/id="quote-cost-link"/g)||[]).length,1,lang);
 }
 console.log('Five native quote cost static contracts passed');
}
function checkSpareGuide(){
 for(const [lang,dir,file] of langs){
  const html=fs.readFileSync(file||'index.html','utf8');
  const section=html.split('<section aria-labelledby="scope-example">')[1].split('</section>')[0];
  const links=[...section.matchAll(/<a id="spare-guide-link" href="([^"]+)" hreflang="([^"]+)">([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(([,href,language,label])=>[href,language,label]),[[spareURL(file),lang,spareLabels[lang]]],lang);
  assert.deepEqual([...section.matchAll(/<a id="([^"]+)"/g)].map(m=>m[1]),['directory-return','supplier-qualification','spare-guide-link','quote-cost-link','warranty-scope-link','app-network-showcase'],lang);
  assert.equal((html.match(/id="spare-guide-link"/g)||[]).length,1,lang);
 }
 console.log('Five native spare guide static contracts passed');
}
function checkShowcase() {
 for(const [lang,dir,file] of langs){
  const html=fs.readFileSync(file||'index.html','utf8');
  assert.ok(!html.includes('https://ziontechgroup.com/app-network/'),lang);
  const section=html.split('<section aria-labelledby="scope-example">')[1].split('</section>')[0];
  const links=[...section.matchAll(/<a id="app-network-showcase" href="([^"]+)" hreflang="([^"]+)">([^<]+)<\/a>/g)];
  assert.deepEqual(links.map(([,href,language,label])=>[href,language,label]),[[showcaseURL(lang,dir),lang,showcaseLabels[lang]]],lang);
  assert.ok(section.indexOf('id="supplier-qualification"')<section.indexOf('id="app-network-showcase"'),lang);
  const legacy=html.split('<details id="original-overview"')[1].split('</details>')[0];
  assert.deepEqual([...legacy.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),legacyLinks,lang);
  assert.equal((html.match(/id="app-network-showcase"/g)||[]).length,1,lang);
  assert.ok(legacy.includes('<div lang="en">'),lang);
 }
 console.log('Five native showcase contracts, original eight English links preserved');
}
const overviewContracts={"en":["Scope and limits (English references)","This public page is a fictional read-only scope comparison. It does not find suppliers, draft or send RFx, analyze spend, extract contract terms, send renewal alerts, verify compliance or score supplier risk. It does not approve purchases or place orders. Confirm documented scope, written costs and separate human approval in the authorized procurement process."],"pt-BR":["Escopo e limites (referências em inglês)","Esta página pública é um exemplo fictício de comparação de escopo, apenas para consulta. Não busca fornecedores, gera ou envia RFx, analisa gastos, extrai cláusulas contratuais, envia alertas de renovação, verifica conformidade nem pontua risco de fornecedores. Não aprova compras nem emite pedidos. Confirme o escopo documentado, os custos por escrito e a aprovação humana separada no processo de compras autorizado."],"es":["Alcance y límites (referencias en inglés)","Esta página pública es una comparación ficticia de alcance, solo de consulta. No busca proveedores, redacta ni envía RFx, analiza gastos, extrae cláusulas contractuales, envía alertas de renovación, verifica el cumplimiento ni puntúa el riesgo de proveedores. No aprueba compras ni emite pedidos. Confirma el alcance documentado, los costos por escrito y la aprobación humana por separado en el proceso de compras autorizado."],"fr":["Périmètre et limites (références en anglais)","Cette page publique est une comparaison fictive de périmètres, en consultation seule. Elle ne recherche pas de fournisseurs, ne rédige ni n’envoie de RFx, n’analyse pas les dépenses, n’extrait pas les clauses contractuelles, n’envoie aucune alerte de renouvellement, ne vérifie pas la conformité et ne note pas le risque fournisseur. Elle n’approuve aucun achat ni ne passe de commande. Confirmez le périmètre documenté, les coûts par écrit et l’approbation humaine distincte dans le processus d’achat autorisé."],"de":["Leistungsumfang und Grenzen (englische Verweise)","Diese öffentliche Seite ist ein fiktiver Vergleich von Leistungsumfängen zur Ansicht. Sie sucht keine Lieferanten, erstellt oder versendet keine RFx, analysiert keine Ausgaben, extrahiert keine Vertragsklauseln, sendet keine Verlängerungshinweise, prüft keine Compliance und bewertet kein Lieferantenrisiko. Sie genehmigt keine Einkäufe und löst keine Bestellungen aus. Bestätigen Sie den dokumentierten Umfang, die schriftlichen Kosten und die gesonderte menschliche Freigabe im autorisierten Einkaufsprozess."]};
function checkOverview(pages){
 const readme=fs.readFileSync('README.md','utf8');
 assert.ok(readme.includes('fictional, read-only procurement scope comparison'));
 assert.ok(readme.includes('does not locate suppliers'));
 assert.ok(!readme.includes('intelligent sourcing')&&!readme.includes('automated RFx drafting')&&!readme.includes('never miss a renewal'));
 assert.ok(readme.includes('https://ziontechgroup.com/apps-network/'));
 for(const [lang,dir,file] of langs){
  const html=pages[file||'index.html'];
  const overview=html.split('<details id="original-overview"')[1].split('</details>')[0];
  const [summary,boundary]=overviewContracts[lang];
  assert.ok(overview.includes('<summary>'+summary+'</summary>'),lang);
  assert.deepEqual([...overview.matchAll(/<p id="overview-boundary">([^<]+)<\/p>/g)].map(m=>m[1]),[boundary],lang);
  assert.ok(overview.indexOf('id="overview-boundary"')<overview.indexOf('<div lang="en">'),lang);
  assert.ok(!/Intelligent sourcing|530\+ interlinked apps|automated RFx drafting|purchase optimization/.test(overview),lang);
  assert.deepEqual([...overview.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]),legacyLinks,lang);
 }
}
async function main(){
 const {chromium}=require('playwright');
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
    const spare=page.locator('#spare-guide-link:focus');
    await spare.waitFor();
    assert.equal(await spare.getAttribute('href'),spareURL(file));
    assert.equal(await spare.getAttribute('hreflang'),lang);
    assert.equal(await spare.innerText(),spareLabels[lang]);
    assert.equal(await spare.evaluate(e=>!!e.closest('#original-overview, [lang="en"]:not(html)')),false);
    await page.keyboard.press('Tab');
    const cost=page.locator('#quote-cost-link:focus');
    await cost.waitFor();
    assert.equal(await cost.getAttribute('href'),costURL(lang));
    assert.equal(await cost.getAttribute('hreflang'),lang);
    assert.equal(await cost.innerText(),costLabels[lang]);
    assert.equal(await cost.evaluate(e=>getComputedStyle(e).outlineStyle),'solid');
    await page.keyboard.press('Tab');
    const warranty=page.locator('#warranty-scope-link:focus');
    await warranty.waitFor();
    assert.equal(await warranty.getAttribute('href'),warrantyURL(file));
    assert.equal(await warranty.getAttribute('lang'),lang);
    assert.equal(await warranty.getAttribute('hreflang'),lang);
    assert.equal(await warranty.getAttribute('aria-describedby'),'warranty-scope-note');
    assert.equal(await warranty.innerText(),warrantyContracts[lang][1]);
    assert.equal(await page.locator('#warranty-scope-note').innerText(),warrantyContracts[lang][0]);
    await page.keyboard.press('Tab');
    const showcase=page.locator('#app-network-showcase:focus');
    await showcase.waitFor();
    assert.equal(await showcase.getAttribute('href'),showcaseURL(lang,dir));
    assert.equal(await showcase.getAttribute('hreflang'),lang);
    assert.equal(await showcase.innerText(),showcaseLabels[lang]);
    assert.equal(await showcase.evaluate(e=>!!e.closest('#original-overview, [lang="en"]:not(html)')),false);
    await page.keyboard.press('Tab');
    await page.locator('#original-overview summary:focus').waitFor();
    assert.equal(await page.locator('#original-overview summary').innerText(),overviewContracts[lang][0]);
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#original-overview').evaluate(e=>e.open),lang!=='en');
    if(lang!=='en'){
      assert.equal(await page.locator('#overview-boundary').innerText(),overviewContracts[lang][1]);
      assert.equal(await page.locator('#overview-boundary').isVisible(),true);
    }
    await page.keyboard.press('Space');
    assert.equal(await page.locator('#original-overview').evaluate(e=>e.open),lang==='en');
    if(lang==='en'){
      assert.equal(await page.locator('#overview-boundary').innerText(),overviewContracts[lang][1]);
      assert.equal(await page.locator('#overview-boundary').isVisible(),true);
    }
    assert.deepEqual(await page.locator('#original-overview a').evaluateAll(els=>els.map(e=>e.getAttribute('href'))),legacyLinks);
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth <= document.documentElement.clientWidth),true);
    assert.deepEqual(traffic,[site+file]);
    const url=showcaseURL(lang,dir);
    await page.route(url,route=>{
      if(route.request().method()!=='GET')return route.abort();
      return route.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+url+'"></head><main><h1>Zion Apps Network fixture</h1></main></html>'});
    });
    await page.keyboard.press('Shift+Tab');
    await page.locator('#app-network-showcase:focus').waitFor();
    await Promise.all([page.waitForURL(url),page.keyboard.press('Enter')]);
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),url);
    assert.deepEqual(traffic,[site+file,url]);
    const spareTarget=spareURL(file);
    await page.route(spareTarget.split('#')[0],route=>{
      if(route.request().method()!=='GET')return route.abort();
      return route.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><head><link rel="canonical" href="'+spareTarget.split('#')[0]+'"></head><main id="guide" tabindex="-1"><h1>Spare Parts Matcher fixture</h1></main></html>'});
    });
    await page.goto(site+file+'#scope-example');
    await page.locator('#scope-example:focus').waitFor();
    for(const id of ['directory-return','supplier-qualification','spare-guide-link']){
      await page.keyboard.press('Tab');
      await page.locator('#'+id+':focus').waitFor();
    }
    await Promise.all([page.waitForURL(spareTarget),page.keyboard.press('Enter')]);
    await page.locator('#guide:focus').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('link[rel=canonical]').getAttribute('href'),spareTarget.split('#')[0]);
    assert.deepEqual(traffic,[site+file,url,site+file,spareTarget.split('#')[0]]);
    console.log(lang+' '+width+'px: native spare guide keyboard and section focus passed');
    const costTarget=costURL(lang);
    await page.route(costTarget.split('#')[0],route=>{
      if(route.request().method()!=='GET')return route.abort();
      return route.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><section id="quote-cost-evidence-example" tabindex="-1"><h2>Quote cost evidence fixture</h2></section></main></html>'});
    });
    await page.goto(site+file+'#scope-example');
    await page.locator('#scope-example:focus').waitFor();
    for(const id of ['directory-return','supplier-qualification','spare-guide-link','quote-cost-link']){
      await page.keyboard.press('Tab');
      await page.locator('#'+id+':focus').waitFor();
    }
    await Promise.all([page.waitForURL(costTarget),page.keyboard.press('Enter')]);
    await page.locator('#quote-cost-evidence-example:focus').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.deepEqual(traffic,[site+file,url,site+file,spareTarget.split('#')[0],site+file,costTarget.split('#')[0]]);
    await page.goBack();
    assert.equal(page.url(),site+file+'#scope-example');
    assert.equal(await page.locator('ol>li').count(),3);
    assert.equal(await page.locator('input,form,select,button,iframe,script').count(),0);
    assert.equal(await page.locator('#quote-cost-link').count(),1);
    console.log(lang+' '+width+'px: native quote cost keyboard and Back passed');
    const warrantyTarget=warrantyURL(file);
    await page.route(warrantyTarget.split('#')[0],route=>{
      if(route.request().method()!=='GET'||route.request().postData()!==null)return route.abort();
      return route.fulfill({contentType:'text/html;charset=utf-8',body:'<!doctype html><html lang="'+lang+'"><main><h2 id="warranty-example" tabindex="-1">Warranty evidence fixture</h2></main></html>'});
    });
    await page.goto(site+file+'#scope-example');
    await page.locator('#scope-example:focus').waitFor();
    for(const id of ['directory-return','supplier-qualification','spare-guide-link','quote-cost-link','warranty-scope-link']){
      await page.keyboard.press('Tab');
      await page.locator('#'+id+':focus').waitFor();
    }
    await Promise.all([page.waitForURL(warrantyTarget),page.keyboard.press('Enter')]);
    await page.locator('#warranty-example:focus').waitFor();
    assert.equal(await page.locator('html').getAttribute('lang'),lang);
    assert.equal(await page.locator('input,form,select,button,iframe,script').count(),0);
    // Existing cost Back can be restored from browser history or reloaded; assert only the new outbound GET.
    assert.equal(traffic.at(-1),warrantyTarget.split('#')[0]);
    await page.goBack();
    assert.equal(page.url(),site+file+'#scope-example');
    assert.equal(await page.locator('ol>li').count(),3);
    assert.equal(await page.locator('#warranty-scope-link').count(),1);
    assert.equal(await page.locator('input,form,select,button,iframe,script').count(),0);
    console.log(lang+' '+width+'px: native warranty evidence link keyboard and Back passed');
    await page.close();
    console.log(lang+' '+width+'px: scope fragment and Tab/Space, locale, directory and supplier qualification paths, 8 unchanged legacy hrefs, native showcase keyboard navigation');
   }
  }
 }finally{await browser.close();server.close();}
}
checkShowcase();
checkSpareGuide();
checkCost();
const overviewPages=Object.fromEntries(langs.map(([, ,file])=>[file||'index.html',fs.readFileSync(file||'index.html','utf8')]));
checkOverview(overviewPages);
checkWarranty(overviewPages);
assert.throws(()=>checkWarranty({...overviewPages,'index.html':overviewPages['index.html'].replace('1 January','1 February')}));
assert.throws(()=>checkWarranty({...overviewPages,'index-pt-br.html':overviewPages['index-pt-br.html'].replace('warranty-lens/index-pt-br.html','warranty-lens/')}));
assert.throws(()=>checkWarranty({...overviewPages,'index-de.html':overviewPages['index-de.html'].replace('aria-describedby="warranty-scope-note"','aria-describedby="missing"')}));
console.log('Five localized warranty comparison contracts and three mutants passed');
assert.throws(()=>checkOverview({...overviewPages,'index.html':overviewPages['index.html'].replace('<p id="overview-boundary">','<p>Intelligent sourcing</p><p id="overview-boundary">')}));
assert.throws(()=>checkOverview({...overviewPages,'index-pt-br.html':overviewPages['index-pt-br.html'].replace(/<p id="overview-boundary">[^<]+<\/p>/,'')}));
assert.throws(()=>checkOverview({...overviewPages,'index-fr.html':overviewPages['index-fr.html'].replace('https://network.ziontechgroup.com','https://ziontechgroup.com/other/')}));
console.log('Five localized factual overview contracts and three mutants (old claim, missing paragraph, changed reference) passed');
if(!process.argv.includes('--static-only'))main().catch(e=>{console.error(e);process.exitCode=1;});
