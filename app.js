'use strict';
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const DISCORD = 'https://discord.gg/j2gpm2B7XA';

/* ---------- French. English lives in the HTML ---------- */
const FR = {
  skip: 'Aller au contenu', nav1: 'Sujets', nav2: 'En action', nav3: 'Versions', nav4: 'L’application', cta: 'Obtenir ma clé gratuite',
  lead: 'Le meilleur vault Obsidian pour Roblox et Blender. 450 312 notes tournent autour d’un trou noir, et Claude lit celles dont ton projet a besoin.',
  look: 'Plonger dedans',
  subT: 'Chaque étoile est une note.', subP: 'Chaque couleur est un sujet, et chaque bras est aussi rempli que son sujet. Choisis-en un pour l’allumer.',
  askT: 'Demande avec tes mots. Regarde les notes tomber.', askP: 'Tu ne choisis jamais de fichier. Claude cherche dans le vault, ouvre les quelques notes qui conviennent et commence à construire.',
  askF: 'Exemples. Les skills et les titres sont vraiment dans le vault.',
  horT: 'Tu explores. Claude lit.', horP: 'Dans Obsidian, tu voles autour du trou noir, tu parcours les sujets et tu cherches dans tous les titres. Le texte des notes reste sur notre service, et seul ton Claude l’ouvre, pour créer ce que tu as demandé.',
  insT: 'Ce qu’il y a au centre',
  verT: 'Choisis la taille de ta galaxie.', verP: 'Chaque version a tous les skills, tous les guides, l’interface complète et toutes les mises à jour. Seule la bibliothèque grandit. Choisis-en une et regarde le ciel.',
  appT: 'Bientôt, TON 618 devient une application.', appP: 'Le même trou noir, les mêmes notes, dans sa propre fenêtre. Elle est en préparation. Les membres du serveur Discord seront les premiers au courant.', appC: 'La suivre sur Discord',
  insH: 'Prêt en quelques minutes', faqH: 'Questions',
  endP: 'La version gratuite, c’est 70 342 notes, sans limite de durée et sans moyen de paiement.',
  ind: 'TON 618 Vault est un projet indépendant, qui n’est pas fait par Obsidian, Roblox, la Blender Foundation ou Anthropic.',
};
const EN = Object.fromEntries($$('[data-t]').map(e => [e.dataset.t, e.textContent]));

const FACTS = [
  [324, 'skills', 'They tell Claude how to model, animate, code, light and check its work.', 'skills', 'Ils disent à Claude comment modéliser, animer, coder, éclairer et vérifier son travail.'],
  [63, 'style sheets', 'Old Studs, voxel, low poly, PS1, anime: each look in a picture, with the signs that prove it is right.', 'fiches de style', 'Old Studs, voxel, low poly, PS1, anime : chaque style en image, avec les signes qui prouvent qu’il est réussi.'],
  [3592, 'guides in the library', 'Written for this vault: Roblox, Blender, sound, effects, interface and game design.', 'guides dans la bibliothèque', 'Écrits pour ce vault : Roblox, Blender, son, effets, interface et game design.'],
  [8444, 'study cards', 'One question and its answer, for a quick reply.', 'fiches d’étude', 'Une question et sa réponse, pour aller vite.'],
  [54, 'working guides', 'How Claude should work with you, from the idea to the release.', 'guides de travail', 'Comment Claude doit travailler avec toi, de l’idée à la sortie.'],
];

/* requests, subjects that light up, and what the vault really returns */
const ASKS = [
  { en: 'Add a sword swing that feels strong', fr: 'Ajoute un coup d’épée qui a du punch', k: ['Roblox notes', 'Roblox code'], s: ['roblox-combat-tools', 'roblox-feel-audio-vfx'], n: ['Sword swing with no hole in the arc', 'Sword trail that shows only the cut', 'A sword swing before the hit'] },
  { en: 'Make me a lightning wolf in Old Studs', fr: 'Fais-moi un loup de foudre en Old Studs', k: ['Blender answers', 'Blender code'], s: ['build-old-studs', 'style-match', 'three-d-body-animation'], n: ['Old Studs', 'Classic Roblox'] },
  { en: 'I want a deep, heavy impact sound', fr: 'Je veux un son d’impact grave et lourd', k: ['Sound answers', 'Roblox notes'], s: ['sound-effects', 'sfxwright'], n: ['How to design punching or impact sounds?', 'Low end impacts/thuds', 'Recording BIG Sounds'] },
  { en: 'Make a shop like in a simulator', fr: 'Fais une boutique comme dans un simulateur', k: ['Interface answers', 'Roblox code'], s: ['roblox-ui', 'roblox-ui-genre-studs', 'roblox-ui-mobile'], n: ['ShopUI (block-party)', 'RobuxShop (open-shl)'] },
];

const TIERS = [
  { name: ['Free', 'Gratuit'], price: ['€0, no time limit', '0 €, sans limite de durée'], open: ['Claude can open 1,000 library notes every 24 hours.', 'Claude peut ouvrir 1 000 notes de la bibliothèque toutes les 24 heures.'] },
  { name: ['Premium', 'Premium'], price: ['€20, paid once', '20 €, payé une seule fois'], open: ['Claude can open 5,000 library notes every 24 hours.', 'Claude peut ouvrir 5 000 notes de la bibliothèque toutes les 24 heures.'] },
  { name: ['Premium Plus', 'Premium Plus'], price: ['€30, paid once', '30 €, payé une seule fois'], open: ['Claude can open as many notes as it needs.', 'Claude peut ouvrir autant de notes qu’il veut.'] },
];

const STEPS = [
  ['Take your key on Discord', 'Join the server, open #free-access and press Free access.', 'Prends ta clé sur Discord', 'Rejoins le serveur, ouvre #free-access et appuie sur Free access.'],
  ['Give the GitHub page to Claude', 'Say “Install this vault for me”. It does most of the work.', 'Donne la page GitHub à Claude', 'Dis-lui « Installe ce vault pour moi ». Il fait presque tout.'],
  ['Unlock it in Obsidian', 'Trust the author, paste your key, press Unlock.', 'Déverrouille-le dans Obsidian', 'Fais confiance à l’auteur, colle ta clé, appuie sur Unlock.'],
  ['Ask for something', 'Pick what you want to make on the home page, or just say it.', 'Demande quelque chose', 'Choisis ce que tu veux créer sur la page d’accueil, ou dis-le simplement.'],
];
const FAQ = [
  ['What do I need?', 'A computer with Windows, macOS or Linux, the free Obsidian app, Python 3, an internet connection, and Claude Code or another AI assistant that can run a command on your computer.', 'De quoi ai-je besoin ?', 'Un ordinateur sous Windows, macOS ou Linux, l’application gratuite Obsidian, Python 3, une connexion internet, et Claude Code ou un autre assistant IA capable de lancer une commande sur ton ordinateur.'],
  ['Does it work on a phone?', 'No. The vault opens on a computer only.', 'Ça marche sur téléphone ?', 'Non. Le vault s’ouvre seulement sur un ordinateur.'],
  ['Can I read the notes myself?', 'You see the subjects, the titles and the counts, and you can search them all. The text is opened by your Claude, when it creates what you ask.', 'Puis-je lire les notes moi-même ?', 'Tu vois les sujets, les titres et les nombres de notes, et tu peux chercher dans tout. Le texte est ouvert par ton Claude, quand il crée ce que tu demandes.'],
  ['Where do the notes come from?', '12,036 were written for this vault. The others are official Roblox docs, the Blender manual, open source code and Stack Exchange answers. Each one keeps its source and licence.', 'D’où viennent les notes ?', '12 036 ont été écrites pour ce vault. Les autres sont la documentation officielle de Roblox, le manuel de Blender, du code open source et des réponses de Stack Exchange. Chacune garde sa source et sa licence.'],
  ['Can I upgrade later?', 'Yes. Your key stays the same, and Claude can read the new notes right away.', 'Puis-je passer à une version plus grande ?', 'Oui. Ta clé reste la même, et Claude peut lire les nouvelles notes tout de suite.'],
  ['What if I change computers?', 'Reset your key on Discord, once every 24 hours. You get a new one and the old one stops working.', 'Et si je change d’ordinateur ?', 'Réinitialise ta clé sur Discord, une fois toutes les 24 heures. Tu en reçois une nouvelle et l’ancienne s’arrête.'],
  ['Who owns what I create?', 'You do. The notes themselves stay in the vault: they are not to be copied or resold.', 'À qui appartient ce que je crée ?', 'À toi. Les notes, elles, restent dans le vault : on ne les copie pas et on ne les revend pas.'],
];

/* ---------- state ---------- */
let lang = 'en';
try { lang = localStorage.getItem('ton618-lang') || (navigator.language.startsWith('fr') ? 'fr' : 'en'); } catch { }
const fr = () => lang === 'fr', L = () => fr() ? 1 : 0, nb = n => n.toLocaleString(fr() ? 'fr-FR' : 'en-US').replace(/\s/g, '\u00a0');
let subject = -1, hover = -1, ask = 0, tier = 2, active = 'top';

const sky = createGalaxy($('#sky'), { still });
if (!sky) document.documentElement.classList.add('no-gl');

/* ---------- content ---------- */
const names = SUBJECTS.map(s => { const e = document.createElement('span'); e.style.color = `color-mix(in oklab, ${s.color} 72%, white)`; $('#names').append(e); return e; });

function drawRoute() {
  const a = ASKS[ask], c = a.k.map(k => SUBJECTS.find(s => s.en === k).color);
  let i = 0; const li = (t, col) => `<li style="--c:${col};--i:${i++}">${t}</li>`;
  $('#route').innerHTML = `<h3>${fr() ? 'Skills choisis par Claude' : 'Skills Claude picks'}</h3><ul>${a.s.map(t => li(t, '#ffe2b4')).join('')}</ul><h3>${fr() ? 'Notes trouvées' : 'Notes it finds'}</h3><ul>${a.n.map((t, j) => li(t, c[j % c.length])).join('')}</ul>`;
  $$('#asks button').forEach((b, j) => b.setAttribute('aria-pressed', j === ask));
}
function text() {
  document.documentElement.lang = lang;
  $$('[data-t]').forEach(e => e.textContent = (fr() ? FR : EN)[e.dataset.t]);
  $('#lang').textContent = fr() ? 'EN' : 'FR'; $('#lang').setAttribute('aria-label', fr() ? 'Switch the site to English' : 'Passer le site en français');
  $('#list').innerHTML = SUBJECTS.map((s, i) => `<li><button type="button" id="s${i}" aria-pressed="${i === subject}" style="--c:${s.color}"><i></i>${fr() ? s.fr : s.en}<b>${nb(s.n[2])}</b></button></li>`).join('');
  names.forEach((e, i) => e.textContent = `${fr() ? SUBJECTS[i].fr : SUBJECTS[i].en}  ${nb(SUBJECTS[i].n[2])}`);
  $('#asks').innerHTML = ASKS.map((a, i) => `<button type="button" id="q${i}">${fr() ? a.fr : a.en}</button>`).join('');
  $('#facts').innerHTML = FACTS.map(f => `<div><dt class="num">${nb(f[0])}</dt><dd><b>${f[fr() ? 3 : 1]}</b>${f[fr() ? 4 : 2]}</dd></div>`).join('');
  $('#tiers').innerHTML = TIERS.map((t, i) => `<label><input type="radio" name="tier" id="t${i}" value="${i}"${i === tier ? ' checked' : ''}><strong>${t.name[L()]}<em>${t.price[L()]}</em></strong><span class="num">${nb(TOTALS[i])}</span><p>notes. ${t.open[L()]}</p></label>`).join('');
  $('#tiers').setAttribute('aria-label', fr() ? 'Version' : 'Version');
  $('.buy')?.remove();
  $('#tiers').insertAdjacentHTML('afterend', `<div class="buy"><a class="btn" href="${DISCORD}"></a><p></p></div>`); buy();
  $('#steps').innerHTML = STEPS.map(s => `<li><b>${s[fr() ? 2 : 0]}</b><span>${s[fr() ? 3 : 1]}</span></li>`).join('');
  $('#faq').innerHTML = FAQ.map(f => `<details><summary>${f[fr() ? 2 : 0]}</summary><p>${f[fr() ? 3 : 1]}</p></details>`).join('');
  drawRoute(); widths();
}
function buy() {
  const n = TIERS[tier].name[L()];
  $('.buy a').textContent = tier ? (fr() ? `Obtenir ${n}` : `Get ${n}`) : (fr() ? FR.cta : EN.cta);
  $('.buy p').textContent = tier ? (fr() ? 'L’achat se fait sur Discord, dans #how-to-buy. Ta clé reste la même.' : 'You buy it on Discord, in #how-to-buy. Your key stays the same.') : (fr() ? 'Sur Discord, dans #free-access. Aucun moyen de paiement demandé.' : 'On Discord, in #free-access. No payment details asked.');
}

/* ---------- what lights up ---------- */
function light() {
  if (!sky) return;
  const s = hover >= 0 ? hover : subject, on = active === 'subjects' && s >= 0, q = active === 'ask';
  SUBJECTS.forEach((x, i) => sky.weights[i] = on ? (i === s ? 1.9 : .1) : q ? (ASKS[ask].k.includes(x.en) ? 1.45 : .3) : 1);
  sky.pick = ASKS[ask].k.map(k => SUBJECTS.findIndex(x => x.en === k));
  sky.pull = q ? (sky.pull || .02) : 0;
  sky.count = active === 'versions' ? TOTALS[tier] : TOTALS[2];
  if (still) sky.render();
}
$('#list').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const i = +b.id.slice(1); subject = subject === i ? -1 : i; hover = -1; $$('#list button').forEach((x, j) => x.setAttribute('aria-pressed', j === subject)); light(); });
$('#list').addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') { hover = +b.id.slice(1); light(); } });
$('#list').addEventListener('pointerleave', () => { hover = -1; light(); });
$('#asks').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; ask = +b.id.slice(1); if (sky) sky.pull = .02; drawRoute(); light(); });
$('#tiers').addEventListener('change', e => { tier = +e.target.value; buy(); light(); });
$('#lang').addEventListener('click', () => { lang = fr() ? 'en' : 'fr'; try { localStorage.setItem('ton618-lang', lang); } catch { } text(); });

/* ---------- camera follows the page ---------- */
const parts = $$('section[data-cam]'); let mx = 0, my = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'mouse' && !still) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; } });
function camera() {
  if (!sky) return;
  const vh = innerHeight, mobile = innerWidth <= 900, y = vh / 2;
  const box = parts.map(p => p.getBoundingClientRect());
  let i = box.findIndex(b => b.bottom > y); if (i < 0) i = parts.length - 1;
  const read = j => {
    const v = (mobile ? parts[j].dataset.m : parts[j].dataset.cam).split(',').map(Number);
    if (parts[j].id === 'end') { /* the hole becomes the O of TON */
      const s = $('#slot').getBoundingClientRect();
      v[0] = Math.max(6.5, sky.distFor(s.height * .36)); v[3] = (s.left + s.width / 2) / innerWidth * 2 - 1;
      v[4] = 1 - (s.top + s.height / 2) / $('#sky').clientHeight * 2;
    }
    return v;
  };
  const m = Math.min(vh * .42, box[i].height * .42), up = y - box[i].top, down = box[i].bottom - y; let a = read(i), t = 0, o = a;
  if (up < m && i > 0) { o = read(i - 1); t = .5 - up / m / 2; }
  else if (down < m && i < parts.length - 1) { o = read(i + 1); t = .5 - down / m / 2; }
  const e = t * t * (3 - 2 * t); a = a.map((x, j) => x + (o[j] - x) * e);
  const c = sky.cam, portrait = innerWidth / vh < 1 ? 1 : Math.max(1, Math.pow(1.5 / (innerWidth / vh), .6));
  c.dist = a[0] * (parts[i].id === 'end' ? 1 : portrait); c.elev = a[1] + my * 5; c.azim = a[2] + mx * 9; c.ox = a[3]; c.oy = a[4]; c.roll = a[5]; c.gain = a[6];
  if (parts[i].id !== active) { active = parts[i].id; light(); }
}

/* names of the arms, without overlaps */
let wide = [];
const widths = () => { wide = names.map(e => e.offsetWidth); };
const order = SUBJECTS.map((s, i) => i).sort((a, b) => SUBJECTS[b].n[2] - SUBJECTS[a].n[2]);
let tick = 0;
function frame() {
  camera();
  const show = active === 'top' || active === 'subjects', phone = innerWidth <= 900, used = [], s = hover >= 0 ? hover : subject;
  const top = 76, bottom = innerHeight * (active === 'top' ? (phone ? .5 : .47) : phone ? .46 : .96), left = active === 'subjects' && !phone ? Math.min(600, innerWidth * .46) : 8;
  for (const i of order) {
    const p = show && scrollY < parts[1].offsetTop + parts[1].offsetHeight - innerHeight * .6 && sky.intro > .7 ? sky.place(i) : null; let ok = !!p;
    if (ok) {
      const w = wide[i], x = p[0] - w / 2, y = p[1] - 12;
      ok = x > left && x + w < innerWidth - 8 && y > top && y < bottom && !(active === 'subjects' && s >= 0 && s !== i) && !used.some(u => x < u[0] + u[2] + 14 && x + w + 14 > u[0] && Math.abs(y - u[1]) < 30);
      if (ok && phone && used.length > 4) ok = false;
      if (ok) used.push([x, y, w]);
      names[i].style.transform = `translate(${x}px,${y}px)`;
    }
    names[i].classList.toggle('on', ok);
  }
  if (tick++ % 6 === 0) { const n = Math.round(sky.drawn * Math.min(1, sky.intro * 1.15)); $('#live').textContent = fr() ? `${nb(n)} étoiles à l’écran. Une par note.` : `${nb(n)} stars on screen. One per note.`; }
}
text(); camera(); light();
if (sky) sky.onframe = frame; if (still && sky) addEventListener('scroll', () => sky.render(), { passive: true });
document.fonts?.ready.then(widths); addEventListener('resize', widths);
}
