// Ola Latina — menu complet (menu.html), généré à partir de menu-data.js, dans la langue choisie (langue.js)
const m = window.MENU;
// Si langue.js manque, le menu reste en français
const L = window.OLA || {
  texte: (cle) => ({ "ui.allergene": "Allergène :", "ui.tag-vege": "Végé", "ui.tag-epice": "Épicé", "ui.tag-vedette": "Vedette", "ui.numero": "n°" }[cle] || cle),
  menu: s => s,
  montant: n => (Number.isInteger(n) ? String(n) : n.toFixed(2).replace(".", ",")) + " $"
};

const afficherMenu = () => {
  const t = L.menu; // texte de menu-data.js → langue choisie (menu-traductions.js)
  const etiquettes = { vege: L.texte("ui.tag-vege"), epice: L.texte("ui.tag-epice"), vedette: L.texte("ui.tag-vedette") };
  // 6 → « 6 $ » / « $6 », { P: 25, G: 30 } → « P 25 $ / G 30 $ » / « S $25 / L $30 »
  const montant = L.montant;
  // Formats longs (« Sans alcool », « Verre »…) : affichés sur une ligne à part, sous le nom
  const prixCourt = p => typeof p.prix !== "object" || Object.keys(p.prix).every(k => k.length <= 2);
  const prix = p => {
    const texte = typeof p.prix === "object"
      ? Object.entries(p.prix).map(([taille, n]) => t(taille) + " " + montant(n)).join(prixCourt(p) ? " / " : " · ")
      : montant(p.prix);
    return p.suffixe ? texte + " " + t(p.suffixe) : texte;
  };
  const echap = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const allergene = (a, renvoi) => a ? `<p class="allergene"><strong>${echap((renvoi || "") + L.texte("ui.allergene"))}</strong> ${echap(t(a))}</p>` : "";
  // Description : une phrase, ou une liste de phrases (une ligne chacune), puis les variantes du plat
  const descriptions = p => [].concat(p.description || []).map(d => `<p class="desc">${echap(t(d))}</p>`).join("")
    + (p.variantes || []).map(v => `<p class="desc variante"><strong>${echap(t(v.nom))}</strong> – ${echap(t(v.texte))}</p>`).join("");

  // Photo détourée du plat (Assets/plats) : WebP léger, PNG pour les vieux navigateurs
  const visuel = (img, alt, classe) => `
    <div class="plat-visuel ${classe}">
      <picture>
        <source type="image/webp" srcset="Assets/plats/${echap(img)}-400.webp">
        <img src="Assets/plats/${echap(img)}.png" alt="${echap(alt)}" loading="lazy" decoding="async">
      </picture>
    </div>`;

  // "Ola Latina" : le dernier mot en couleur, comme sur le site
  const mots = m.restaurant.split(" ");
  document.getElementById("nom").innerHTML = mots.length > 1
    ? echap(mots.slice(0, -1).join(" ")) + " <span>" + echap(mots[mots.length - 1]) + "</span>"
    : echap(m.restaurant);
  document.getElementById("sous-titre").textContent = t(m.sousTitre);
  document.getElementById("contact").textContent = m.adresse + " · " + m.telephone;
  // Sous le menu : l'offre en évidence, puis l'encadré des avis (pourboire, fermeture, taxes)
  document.getElementById("note").innerHTML =
    (m.offre ? `<p class="offre">${echap(t(m.offre))}</p>` : "")
    + ((m.avis || []).length ? `<div class="avis"><p class="avis-titre">${echap(L.texte("ui.avis"))}</p><ul>${m.avis.map(n => `<li>${echap(t(n))}</li>`).join("")}</ul></div>` : "");

  // Légende : seulement les étiquettes utilisées dans le menu
  const utilisees = new Set(m.sections.flatMap(s => s.plats.flatMap(p => p.tags || [])));
  document.getElementById("legende").innerHTML = Object.keys(etiquettes)
    .filter(tag => utilisees.has(tag))
    .map(tag => `<span class="tag ${tag}">${echap(etiquettes[tag])}</span>`)
    .join(" ");

  document.getElementById("sections").innerHTML = m.sections.map(s => `
    <section>
      ${s.image ? visuel(s.image, t(s.titre), "visuel-section") : ""}
      <h2>${echap(t(s.titre))}</h2>
      ${s.intro ? `<p class="intro">${echap(t(s.intro))}</p>` : ""}
      ${allergene(s.allergene)}
      ${s.plats.map(p => `
        <div class="plat${p.image ? " avec-photo" : ""}${p.image && !p.description && !p.allergene ? " sans-desc" : ""}" id="plat-${p.numero}">
          <div class="ligne">
            <span><span class="numero" title="${echap(L.texte("ui.numero"))} ${p.numero}">${p.numero}</span><span class="nom-plat">${echap(t(p.nom))}</span>${(p.tags || []).map(tag => ` <span class="tag ${echap(tag)}">${echap(etiquettes[tag] || tag)}</span>`).join("")}</span>
            ${prixCourt(p) ? `<span class="points"></span><span class="prix">${echap(prix(p))}</span>` : ""}
          </div>
          ${prixCourt(p) ? "" : `<p class="prix-variantes">${echap(prix(p))}</p>`}
          <div class="plat-texte">
          ${descriptions(p)}
          ${allergene(p.allergene, p.renvoi)}
          </div>
          ${p.image ? visuel(p.image, t(p.nom), "visuel-plat") : ""}
        </div>`).join("")}
      ${s.note ? `<p class="note-section">${echap(t(s.note))}</p>` : ""}
    </section>`).join("");
};

afficherMenu();
document.addEventListener("ola:langue", afficherMenu);

// Arrivée depuis une photo de la galerie (menu.html#plat-13) : le menu est généré après
// le chargement, on descend donc nous-mêmes jusqu'au plat, qui est mis en évidence (menu.css, :target)
const allerAuPlat = () => {
  const cible = location.hash && document.getElementById(location.hash.slice(1));
  if (cible) cible.scrollIntoView({ block: "center" });
};
allerAuPlat();
window.addEventListener("hashchange", allerAuPlat);
