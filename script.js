// Numéro WhatsApp du salon (216 = Tunisie) : à changer plus tard
const NUMERO_SALON = '21656213380';

const $ = id => document.getElementById(id);

function afficher(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('visible', p.id === page));
  document.querySelectorAll('nav button').forEach(b => b.classList.toggle('actif', b.dataset.page === page));
  if (page === 'reservation') { $('form').hidden = false; $('confirmation').hidden = true; }
  window.scrollTo(0, 0);
}
document.querySelectorAll('[data-page]').forEach(b => b.onclick = () => afficher(b.dataset.page));

const choisis = () => [...document.querySelectorAll('[name=service]:checked')];
function calculer() {
  const total = choisis().reduce((somme, c) => somme + Number(c.dataset.prix), 0);
  $('total').textContent = 'Total : ' + total + ' DT';
}
// "Corps complet" remplace les zones séparées (pour ne pas payer deux fois)
function regler(c) {
  if (c.checked && c.dataset.epil) {
    const autre = c.dataset.epil === 'tout' ? 'zone' : 'tout';
    document.querySelectorAll('[data-epil="' + autre + '"]').forEach(x => x.checked = false);
  }
  calculer();
}
document.querySelectorAll('[name=service]').forEach(c => c.onchange = () => regler(c));

// Épilation : un clic affiche ou cache les différentes zones
$('carte-epil').onclick = () => {
  const cache = $('zones').hidden;
  $('zones').hidden = !cache;
  $('voir-epil').textContent = cache ? 'Masquer les choix' : 'Voir les choix';
  $('voir-epil').setAttribute('aria-expanded', cache);
  if (cache) $('zones').scrollIntoView({ behavior: 'smooth' });
};

// Heures de 9h00 à 18h30
for (let m = 9 * 60; m < 19 * 60; m += 30) {
  $('heure').add(new Option(String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0')));
}

const d = new Date();
d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
$('date').min = d.toISOString().split('T')[0];

$('form').addEventListener('submit', e => {
  e.preventDefault();
  const date = $('date').value, heure = $('heure').value;
  $('erreur').textContent = '';
  if (choisis().length === 0) {
    $('erreur').textContent = 'Choisissez au moins un service.';
    return;
  }
  if (new Date(date).getUTCDay() === 1) {
    $('erreur').textContent = 'Le salon est fermé le lundi.';
    return;
  }
  if (new Date(date + 'T' + heure) < new Date()) {
    $('erreur').textContent = 'Cette heure est déjà passée.';
    return;
  }
  const message = [
    'Bonjour, je voudrais réserver.',
    'Nom : ' + $('nom').value,
    'Prénom : ' + $('prenom').value,
    'Téléphone : ' + $('tel').value,
    'Services : ' + choisis().map(c => c.value).join(', '),
    $('total').textContent,
    'Date : ' + date.split('-').reverse().join('/') + ' à ' + heure
  ].join('\n');
  const lien = 'https://wa.me/' + NUMERO_SALON + '?text=' + encodeURIComponent(message);
  window.open(lien, '_blank');

  const texte = Object.assign(document.createElement('p'), { textContent: 'Appuyez sur « Envoyer » dans WhatsApp pour transmettre votre demande.' });
  const bouton = Object.assign(document.createElement('a'), { href: lien, target: '_blank', className: 'btn plein', textContent: 'Ouvrir WhatsApp' });
  $('confirmation').replaceChildren(texte, bouton);
  $('form').hidden = true;
  $('confirmation').hidden = false;
  e.target.reset();
  calculer();
});

afficher('accueil');
