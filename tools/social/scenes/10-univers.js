await tap('[data-i-close]'); await s(400);
tpl('vid-un-1'); await tap('[data-row="0"]', 200); await s(900);
for (let r = 1; r < 10; r++) { await tap('[data-row="' + r + '"]', 220); await s(950); }
await s(400); tpl('vid-end'); await s(2200);
