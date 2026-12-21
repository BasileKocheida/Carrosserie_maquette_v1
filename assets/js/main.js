/* V. Restor : maquette KodaDev v2 */
(function () {
  var root = document.documentElement;

  // Menu mobile
  var burger = document.querySelector('.burger');
  var nav = document.getElementById('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var ouvert = burger.getAttribute('aria-expanded') === 'true';
      burger.setAttribute('aria-expanded', String(!ouvert));
      burger.setAttribute('aria-label', ouvert ? 'Ouvrir le menu' : 'Fermer le menu');
      nav.classList.toggle('ouvert', !ouvert);
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) { burger.setAttribute('aria-expanded', 'false'); nav.classList.remove('ouvert'); }
    });
  }

  // Portière : animation orchestrée par le défilement, lissée image par image
  //   0 → 12 %  on tire la poignée
  //  11 → 17 %  le pêne se libère, la portière décolle de la caisse (lumière dans les joints)
  //  15 → 55 %  la portière pivote sur ses charnières
  //  40 → 95 %  on avance dans l'ouverture : on entre dans le véhicule
  //  60 → 88 %  la carrosserie s'efface en fondu
  //  70 → 93 %  l'accueil apparaît
  var scene = document.getElementById('scene');
  var entete = document.getElementById('entete');
  var cible = 0, actuel = 0, enCours = false, tPrec = 0;
  var borne = function (v) { return Math.min(Math.max(v, 0), 1); };
  var douce = function (t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
  var sinus = function (t) { return .5 - Math.cos(Math.PI * t) / 2; };
  var vars = { h: 0, pop: 0, o: 0, e: 0, f: 0, c: 0, d: 0 };
  var ecrit = {}; // dernière valeur écrite : on ne touche au style que si elle change
  // Sur écran en hauteur la charnière est hors cadre : la portière sort plus vite du champ,
  // donc on entre plus tôt dans le véhicule pour ne pas rester dans la pénombre.
  var etroit = window.matchMedia('(max-aspect-ratio: 1/1)');
  function peindre(t) {
    var m = etroit.matches;
    vars.h = douce(borne(t / .12));
    vars.pop = douce(borne((t - .11) / .06));
    vars.o = sinus(borne((t - .15) / (m ? .3 : .4)));
    vars.e = douce(borne((t - (m ? .26 : .4)) / (m ? .5 : .55)));
    vars.f = borne((t - (m ? .42 : .6)) / .26);
    vars.c = borne((t - (m ? .55 : .7)) / .23);
    vars.d = borne((vars.o - .78) / .22); // la portière sort du champ
    for (var k in vars) {
      var v = vars[k].toFixed(4);
      if (ecrit[k] !== v) { ecrit[k] = v; scene.style.setProperty('--' + k, v); }
    }
  }
  // Lissage indépendant de la fréquence de l'écran (60, 120, 144 Hz…)
  function boucle(now) {
    var dt = tPrec ? Math.min(now - tPrec, 64) : 16.7;
    tPrec = now;
    actuel += (cible - actuel) * (1 - Math.pow(.88, dt / 16.7));
    if (Math.abs(cible - actuel) < .0005) actuel = cible;
    peindre(actuel);
    if (actuel !== cible) requestAnimationFrame(boucle); else { enCours = false; tPrec = 0; }
  }
  // Mesures de la scène lues une seule fois (et au redimensionnement), jamais pendant le défilement :
  // évite un recalcul de mise en page forcé à chaque événement de scroll.
  // Sur téléphone, l'apparition/disparition de la barre d'adresse ne change pas la course.
  var debut = 0, course = 1, seuil = 40, largeur = 0, hauteur = 0;
  function mesurer() {
    var w = window.innerWidth, h = window.innerHeight;
    if (w === largeur && Math.abs(h - hauteur) < 160 && hauteur) return;
    largeur = w; hauteur = h;
    if (scene) {
      var r = scene.getBoundingClientRect();
      debut = r.top + window.scrollY;
      course = Math.max(1, (scene.offsetHeight - h) * .9);
      seuil = debut + Math.max(0, scene.offsetHeight - h) - 4;
    }
  }
  var plein = null;
  function majScroll() {
    var y = window.scrollY;
    if (scene && root.classList.contains('anime')) {
      cible = borne((y - debut) / course);
      if (!enCours) { enCours = true; requestAnimationFrame(boucle); }
    }
    if (entete) {
      var p = !scene || y > seuil || !!(nav && nav.classList.contains('ouvert'));
      if (p !== plein) { plein = p; entete.classList.toggle('plein', p); }
    }
  }
  window.addEventListener('scroll', majScroll, { passive: true });
  window.addEventListener('resize', function () { mesurer(); majScroll(); }, { passive: true });
  window.addEventListener('load', function () { hauteur = 0; mesurer(); majScroll(); });
  if (burger) burger.addEventListener('click', majScroll);
  mesurer();
  majScroll();

  // Comparateur avant / après
  document.querySelectorAll('.compare').forEach(function (bloc) {
    var range = bloc.querySelector('input[type=range]');
    var maj = function () { bloc.style.setProperty('--pos', range.value + '%'); };
    range.addEventListener('input', maj); maj();
  });

  // Réalisations : flèches et clavier
  var piste = document.getElementById('piste');
  if (piste) {
    var pas = function (dir) {
      var carte = piste.querySelector('.vehicule');
      piste.scrollBy({ left: dir * (carte ? carte.offsetWidth + 24 : 400), behavior: 'smooth' });
    };
    document.querySelectorAll('.parc__fleches button').forEach(function (b) {
      b.addEventListener('click', function () { pas(+b.dataset.dir); });
    });
    piste.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); pas(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); pas(-1); }
    });
  }


  // Formulaire (maquette : pas d'envoi)
  var form = document.getElementById('form-devis');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); form.classList.add('envoye'); });

  // Repères de maquette
  var btn = document.querySelector('.reperes');
  var appliquer = function (propre) {
    document.body.classList.toggle('propre', propre);
    btn.setAttribute('aria-pressed', String(propre));
    btn.textContent = propre ? 'Repères masqués' : 'Repères maquette';
  };
  if (btn) {
    var lu = false; try { lu = localStorage.getItem('vr-propre') === '1'; } catch (e) {}
    appliquer(lu);
    btn.addEventListener('click', function () {
      var p = !document.body.classList.contains('propre');
      try { localStorage.setItem('vr-propre', p ? '1' : '0'); } catch (e) {}
      appliquer(p);
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'm' && !e.target.closest('input, textarea, select') && btn) btn.click();
  });

  document.querySelectorAll('[data-annee]').forEach(function (n) { n.textContent = new Date().getFullYear(); });
})();
