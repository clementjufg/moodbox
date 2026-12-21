await tap('[data-i-close]'); await s(400);
tpl('vid-re-1'); await s(500);
await tap('.tabbar [data-tab="search"]'); await s(900);
await type('#sq', 'jazz'); await s(900);
tpl('vid-re-2'); await scroll(140); await s(600);
await tap('#sres [data-open]'); await s(1600); await scroll(300); await s(900);
tpl('vid-end'); await s(2200);
