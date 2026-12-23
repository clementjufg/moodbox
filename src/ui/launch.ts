import { hideSplash, isNative } from '../core/native';
import { reduceMotion } from '../core/constants';
import { prefs } from '../core/state';

// Lancement de l'app : le logo de l'écran natif prend vie. Ses points battent comme un vumètre,
// puis s'envolent et découvrent l'app. Même taille et même place que l'image native (0,16 × la hauteur).

/** Colonnes du logo (public/logo.svg) : couleur, abscisse, nombre de points. */
const COLS: [string, number, number][] = [['#7C8CFF', 24, 2], ['#4FB8B0', 42, 4], ['#E8C547', 60, 5], ['#FF8A3D', 78, 3], ['#E8413C', 96, 2]];
const BEAT = 1050, OUT = 520;

/** Joue l'animation dans l'app native, puis appelle onReveal quand l'app se découvre. */
export function openLaunch(onReveal: () => void): void {
  if (!isNative() || reduceMotion() || !prefs.anim) {
    onReveal();
    void hideSplash();
    return;
  }
  const ov = document.createElement('div');
  ov.className = 'launch';
  ov.setAttribute('aria-hidden', 'true');
  ov.innerHTML = '<svg viewBox="0 0 120 120">' + COLS.map(([fill, x, n], c) => Array.from({ length: n }, (_, k) => {
    const y = 92 - k * 16, a = Math.atan2(y - 66, x - 60 || 0.01), far = 150 + ((c * 7 + k * 13) % 5) * 22;
    return '<circle cx="' + x + '" cy="' + y + '" r="6" fill="' + fill + '" style="--c:' + c + ';--k:' + k +
      ';--dx:' + Math.round(Math.cos(a) * far) + 'px;--dy:' + Math.round(Math.sin(a) * far - 30) + 'px"/>';
  }).join('')).join('') + '</svg>';
  document.body.appendChild(ov);

  let left = false;
  const leave = () => {
    if (left) return;
    left = true;
    onReveal();
    ov.classList.add('out');
    setTimeout(() => ov.remove(), OUT);
  };
  ov.addEventListener('click', leave);
  // Deux images dessinées avant de retirer l'écran natif : le passage de l'un à l'autre ne se voit pas.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    void hideSplash();
    ov.classList.add('beat');
    setTimeout(leave, BEAT + 150);
  }));
}
