const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM, VirtualConsole } = require('jsdom');
for (const source of ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js']) {
 test(source + ': localized admin notice, dismiss and retained card', async () => {
  const dom = new JSDOM('', {runScripts:'dangerously', url:'http://qa.invalid/', virtualConsole:new VirtualConsole()});
  try {
   dom.window.eval(fs.readFileSync(source, 'utf8'));
   const hass = {language:'en', themes:{}, states:{}, user:{id:'qa', is_admin:true}, config:{components:[],version:'2026.9.4'}, callWS:async()=>[], callApi:async()=>({})};
   const mount = () => { const card=dom.window.document.createElement('ha-automation-analyzer'); card.setConfig({title:'Example',show_support:false}); dom.window.document.body.append(card); card.hass=hass; return card; };
   const card=mount(); let notice=card.shadowRoot.querySelector('.migration-notice');
   assert.ok(notice); assert.match(notice.textContent,/Dashboard \(plugin\)/); assert.match(notice.textContent,/wait for migration instructions/);
   card.hass={...hass,language:'pl-PL'}; notice=card.shadowRoot.querySelector('.migration-notice'); assert.match(notice.textContent,/poczekaj na instrukcję migracji/); assert.ok(card.shadowRoot.querySelector('.card'));
   notice.querySelector('button').click(); assert.equal(card.shadowRoot.querySelector('.migration-notice'),null); assert.equal(mount().shadowRoot.querySelector('.migration-notice'),null);
   dom.window.localStorage.clear(); card.hass={...hass,user:{id:'qa',is_admin:false}}; assert.equal(card.shadowRoot.querySelector('.migration-notice'),null);
  } finally { dom.window.close(); }
 });
}
