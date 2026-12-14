{
  const corps = document.body;
  const ouvrir = document.getElementById('menu-btn');
  const fermer = document.getElementById('menu-fermer');
  const voile = document.getElementById('voile');
  const basculer = (o) => { corps.classList.toggle('menu-ouvert', o); ouvrir.setAttribute('aria-expanded', o); };
  ouvrir.addEventListener('click', () => basculer(true));
  fermer.addEventListener('click', () => basculer(false));
  voile.addEventListener('click', () => basculer(false));
  document.querySelectorAll('.panneau a[href^="#"]').forEach(a => a.addEventListener('click', () => basculer(false)));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { basculer(false); zoom.classList.remove('ouvert'); } });

  // Livraison : afficher l'adresse
  const bloc = document.getElementById('bloc-adresse');
  const adr = document.getElementById('adresse');
  document.querySelectorAll('input[name=mode]').forEach(r => r.addEventListener('change', () => {
    const livraison = document.querySelector('input[name=mode]:checked').value.startsWith('Livraison');
    bloc.style.display = livraison ? 'block' : 'none';
    adr.required = livraison;
  }));

  // Date minimum : demain (date locale)
  const d = document.getElementById('date');
  const t = new Date(); t.setDate(t.getDate() + 1);
  d.min = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

  // Bouton "Commander" d'un produit : présélectionne le produit
  document.querySelectorAll('[data-produit]').forEach(b => b.addEventListener('click', () => {
    document.getElementById('produit').value = b.dataset.produit;
  }));

  // Galerie agrandie
  const zoom = document.getElementById('zoom');
  document.querySelectorAll('.galerie button').forEach(b => b.addEventListener('click', () => {
    const img = b.querySelector('img');
    zoom.querySelector('img').src = img.src;
    zoom.querySelector('img').alt = img.alt;
    zoom.classList.add('ouvert');
  }));
  zoom.addEventListener('click', () => zoom.classList.remove('ouvert'));

  document.getElementById('annee').textContent = new Date().getFullYear();
}
