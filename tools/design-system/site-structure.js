// Structure de la vitrine : range la page dans ses cadres, puis dessine ses blocs mesurés.
const BLOCS = [
  ['header .marque', 'Marque'], ['header nav a', 'Menu'], ['.langs', 'Langues'],
  ['#hero h1', 'Titre'], ['#hero .txt>p', 'Phrase'], ['.moods>span', 'Question'], ['#choix button', 'Humeur'], ['.cta .btn', 'App Store'], ['.cta .lien', 'Lien'], ['.tel', 'Écran de l’app'],
  ['.tetiere h2', 'Titre'], ['.tetiere p', 'Phrase'], ['#etapes h3', 'Étape'], ['#etapes p', 'Texte'],
  ['.duo h2', 'Titre'], ['.duo .txt p', 'Texte'], ['#mix li', 'Style'], ['#univ summary', 'Univers'], ['#univ [open] li', 'Mood'],
  ['.serv h3', 'Service'], ['.serv p', 'Texte'], ['#faq h2', 'Titre'], ['#faq details', 'Question'], ['#fin h2', 'Titre'], ['#fin p', 'Phrase'], ['footer a', 'Lien'],
];
const SECTIONS = [['#hero', 'Accueil'], ['#comment', 'Trois gestes'], ['#etapes li', ''], ['#mix', 'MoodMix'], ['#hist', 'Histoire du jour'], ['#univers', 'Dix univers'], ['#ecoute', 'Services de musique'], ['#faq', 'Questions'], ['#fin', 'Appel final'], ['footer', 'Pied de page']];
const vues = () => [...document.querySelectorAll('.vue')], strs = () => [...document.querySelectorAll('.str')];

/** Chaque cadre commence à une section donnée ; le premier prend le début de la page. */
window.SiteRange = (coupes) => {
  const page = document.getElementById('page'), v = vues();
  let k = 0;
  for (const e of [...page.querySelectorAll(':scope>header,:scope>main>section,:scope>footer')]) {
    if (coupes[k + 1] && e.matches(coupes[k + 1])) k++;
    v[k].append(e);
  }
  page.remove();
};

const dessine = () => vues().forEach((v, n) => {
  const s = strs()[n], o = v.getBoundingClientRect(), k = s.offsetWidth / o.width, vrai = v.offsetWidth / o.width;
  s.style.height = o.height * k + 'px';
  const bloc = (e, nom, cl) => {
    const r = e.getBoundingClientRect(), c = (e.closest('#etapes li,.duo .img,#hero') || v).getBoundingClientRect();
    const x0 = Math.max(r.left, c.left), x1 = Math.min(r.right, c.right), y0 = Math.max(r.top, c.top), y1 = Math.min(r.bottom, c.bottom), w = (x1 - x0) * k, h = (y1 - y0) * k;
    if (w < 3 || h < 3) return '';
    const cote = nom + ' · ' + Math.round(e.classList.contains('tel') ? e.offsetHeight : r.height * vrai);
    const t = !nom || h < 11 ? '' : w > cote.length * 6.8 + 4 || h > 26 && w > 60 ? cote : w > nom.length * 6.8 + 2 ? nom : '';
    return '<i' + cl + ' style="left:' + (x0 - o.left) * k + 'px;top:' + (y0 - o.top) * k + 'px;width:' + w + 'px;height:' + h + 'px">' + (cl ? nom && '<b' + (e.id === 'hero' ? ' style="margin-top:' + v.querySelector('header').offsetHeight / vrai * k + 'px"' : '') + '>' + cote + '</b>' : t) + '</i>';
  };
  const tout = (l, cl) => l.map(([q, nom]) => [...v.querySelectorAll(q)].map((e) => bloc(e, nom, cl)).join('')).join('');
  s.innerHTML = tout(SECTIONS, ' class="s"') + tout(BLOCS, '');
});
window.SiteStructure = async () => {
  await document.fonts.ready;
  dessine();
  setTimeout(dessine, 600);
  document.addEventListener('click', () => setTimeout(dessine, 60));
};
