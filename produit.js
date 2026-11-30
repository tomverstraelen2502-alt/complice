/* =====================================================================
   COMPLICE — page d'une création (produit.html#col, produit.html#manchettes…)
   Le contenu vient de produits.js
   ===================================================================== */
(function () {
  "use strict";
  const { $, esc, euro, produit } = C;
  const id = decodeURIComponent(location.hash.slice(1)) || new URLSearchParams(location.search).get("id");
  // une autre création choisie depuis cette page : on recharge son contenu
  window.addEventListener("hashchange", () => location.reload());
  const p = produit(id);

  if (!p || p.bientot) {
    $("#fiche").innerHTML = `<section class="section"><div class="wrap"><h1 class="title">${p ? esc(p.nom) + " arrivent bientôt" : "Création introuvable"}</h1>
      <p>${p ? "Les photos sont en préparation. Suivez-nous sur Instagram pour les voir en premier." : "Cette page n'existe pas ou plus."}</p>
      <p style="margin-top:22px"><a class="btn btn-olive" href="index.html#creations">Voir les créations</a></p></div></section>`;
    $("#autres").innerHTML = C.enVente().map(C.vignette).join("");
    return;
  }

  document.title = `${p.nom} · Complice`;

  /* Couleur : les pièces sont faites sur commande, le client indique la teinte
     voulue (nom ou numéro du nuancier). Dans un ensemble, une couleur par pièce,
     et le modèle à choisir quand il y en a plusieurs (le bonnet du trio). */
  const parts = C.parties(p);
  const exemple = (laine) => (laine === "peruvian" ? "386 Olive Noir" : "218 Chinese Red");
  const slots = p.composants
    ? p.composants.map((c) => typeof c === "string"
        ? { cle: c, nom: produit(c).nom, laine: produit(c).laine }
        : { cle: c.cle, nom: c.nom, modeles: c.choix.map(produit), laine: produit(c.choix[0]).laine })
    : [{ cle: "", nom: "Couleur", laine: p.laine }];
  const txt = {};                                  // clé -> couleur saisie
  const modele = {};                               // clé -> id du modèle choisi
  slots.forEach((s) => { if (s.modeles) modele[s.cle] = s.modeles[0].id; });
  let choix;
  function majChoix() {
    const v = (cle) => C.AUTRE + (txt[cle] || "").trim();
    if (!p.composants) { choix = v(""); return; }
    choix = {};
    slots.forEach((s) => { choix[s.cle] = v(s.cle); if (s.modeles) choix[s.cle + "_modele"] = modele[s.cle]; });
  }
  majChoix();
  const choixCouleurs = () => slots.map((s) => `
    <div class="slot">
      ${p.composants ? `<p class="label">${esc(s.nom)}</p>` : ""}
      ${s.modeles ? `<div class="swatches">${s.modeles.map((q) => `<button type="button" class="swatch" data-modele="${esc(q.id)}" data-cle="${esc(s.cle)}" aria-pressed="${modele[s.cle] === q.id}">${esc(q.nom)}</button>`).join("")}</div>` : ""}
      <div class="autre-champ">
        <label for="c-${esc(s.cle) || "p"}">Couleur souhaitée <span class="opt">(nom ou numéro du nuancier)</span></label>
        <input id="c-${esc(s.cle) || "p"}" data-cle="${esc(s.cle)}" maxlength="60" placeholder="ex. ${exemple(s.laine)}">
      </div>
    </div>`).join("");
  const statut = () => { const d = C.dispo(p, choix); return `<p class="status ${d.cls}" id="statut">${esc(d.txt)}</p>`; };

  const pieces = parts.reduce((s, pt) => s + (pt.prix || 0), 0);

  $("#fiche").innerHTML = `
    <section class="product" aria-labelledby="titre">
      <div class="carousel" data-car>
        <div class="track" tabindex="0" aria-label="Photos : ${esc(p.nom)}">
          ${p.photos.map((ph, i) => `<figure class="slide"><img src="${esc(ph.src)}" alt="${esc(ph.alt)}" ${i > 1 ? 'loading="lazy"' : ""} decoding="async"></figure>`).join("")}
        </div>
        <div class="wrap car-ui">
          <div class="dots">${p.photos.map((_, i) => `<button type="button" aria-label="Photo ${i + 1}" ${i === 0 ? 'aria-current="true"' : ""}></button>`).join("")}</div>
          <div class="arrows"><button type="button" data-dir="-1" aria-label="Photo précédente">←</button><button type="button" data-dir="1" aria-label="Photo suivante">→</button></div>
        </div>
      </div>
      <div class="wrap info">
        <div class="menu-line"><h1 id="titre">${esc(p.nom)}</h1><span class="menu-price${p.prix == null ? " ask" : ""}">${C.prixTxt(p.prix)}</span></div>
        <div>
          <p class="accroche">${esc(p.accroche)}</p>
          <p class="desc">${esc(p.description)}</p>
          ${p.prix != null && pieces > p.prix ? `<p class="saving-line">Au lieu de ${euro(pieces)} séparément.</p>` : ""}
          <ul class="details">${p.details.map((d) => `<li>${esc(d)}</li>`).join("")}</ul>
        </div>
        <div class="buy">
          ${p.composants ? "" : `<p class="label">Couleur</p>`}
          <div class="autre-couleur">
            <p>Chaque pièce est crochetée à la demande, dans la couleur de votre choix. Choisissez-la dans le nuancier : ${C.lainesDe(p).map((l) => `<a href="${esc(l.lien)}" target="_blank" rel="noopener">Voir le nuancier ${esc(l.nom)} ↗</a>`).join(" · ")}</p>
          </div>
          <div id="couleurs" class="buy">${choixCouleurs()}</div>
          ${statut()}
          <div><button class="btn btn-olive" type="button" id="ajouter">Ajouter à ma commande</button></div>
        </div>
      </div>
    </section>`;

  C.carrousel($("[data-car]"));

  $("#couleurs").addEventListener("click", (e) => {
    const b = e.target.closest("[data-modele]");
    if (!b) return;
    modele[b.dataset.cle] = b.dataset.modele;
    b.parentElement.querySelectorAll(".swatch").forEach((s) => s.setAttribute("aria-pressed", String(s === b)));
    majChoix();
  });
  $("#couleurs").addEventListener("input", (e) => {
    const cle = e.target.dataset.cle;
    if (cle === undefined) return;
    txt[cle] = e.target.value;
    e.target.classList.remove("manque");
    majChoix();
  });

  $("#ajouter").addEventListener("click", () => {
    // une « autre couleur » choisie doit être précisée
    const vide = [...document.querySelectorAll("#couleurs input")].find((i) => !i.value.trim());
    if (vide) { vide.classList.add("manque"); vide.focus(); C.toast("Indiquez la couleur souhaitée"); return; }
    majChoix();
    C.ajouter(p.id, choix);
    document.querySelectorAll("#couleurs input").forEach((i) => (i.value = ""));
    Object.keys(txt).forEach((k) => delete txt[k]);
    C.toast(`${esc(p.nom)} ajouté · <a href="index.html#commander">Voir ma commande</a>`);
  });

  $("#autres").innerHTML = [...C.enVente().filter((x) => x.id !== p.id), ...PRODUITS.filter((x) => x.bientot)].map(C.vignette).join("");
})();
