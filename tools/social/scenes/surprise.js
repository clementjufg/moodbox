await tap('[data-i-close]'); await s(400);
tpl('vid-sp-1'); await s(600);
await tap('.tabbar [data-tab="surprise"]'); await s(1500);
for (let k = 0; k < 4; k++) { await tap('[data-again]', 300); await s(1300); }
tpl('vid-end'); await s(2200);
