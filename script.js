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

  // Commande : construit le message (WhatsApp ou e-mail)
  const form = document.getElementById('form-commande');
  const lignesCommande = () => {
    const lignes = [form.dataset.entete, ''];
    const texte = el => (form.querySelector(`label[for="${el.id}"]`)?.textContent || el.name).trim();
    form.querySelectorAll('input:not([type=radio]), select, textarea').forEach(el => {
      let v = el.tagName === 'SELECT' ? el.options[el.selectedIndex].text : el.value.trim();
      if (el.type === 'date' && v) v = v.split('-').reverse().join('/');
      if (v && !(el.id === 'adresse' && !adr.required)) lignes.push(`${texte(el)} : ${v}`);
    });
    const mode = form.querySelector('input[name=mode]:checked');
    const groupe = mode.closest('.choix').previousElementSibling.textContent.trim();
    lignes.splice(lignes.length - (form.message.value.trim() ? 1 : 0), 0, `${groupe} : ${mode.parentElement.textContent.trim()}`);
    return lignes;
  };

  form.addEventListener('submit', ev => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    const url = 'https://wa.me/972507776426?text=' + encodeURIComponent(lignesCommande().join('\n'));
    const w = window.open(url, '_blank');
    if (!w) location.href = url;
  });

  // Envoi par e-mail (Web3Forms)
  const btnMail = document.getElementById('btn-email');
  const statut = document.getElementById('statut-email');
  btnMail.addEventListener('click', async () => {
    if (!form.reportValidity()) return;
    btnMail.disabled = true;
    statut.textContent = btnMail.dataset.envoi;
    try {
      const rep = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: '6638e5d0-4ae3-44fa-8b0f-022fcdf2bfae',
          subject: `${form.dataset.entete} — ${form.nom.value.trim()}`,
          from_name: 'Site Evelyne Azria',
          replyto: form.email.value.trim() || undefined,
          message: lignesCommande().join('\n')
        })
      });
      const res = await rep.json();
      if (!res.success) throw new Error(res.message);
      statut.textContent = btnMail.dataset.ok;
      form.reset();
    } catch (e) {
      statut.textContent = btnMail.dataset.err;
    } finally {
      btnMail.disabled = false;
    }
  });

  document.getElementById('annee').textContent = new Date().getFullYear();
}
