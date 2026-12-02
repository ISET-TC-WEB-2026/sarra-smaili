/* BabyCare – script principal */
"use strict";

/* ---------- Données ---------- */
const CATEGORIES = [
  { id: "change", nom: "Change et lingettes", icone: "💧", desc: "Nettoyer et protéger à chaque change" },
  { id: "bain", nom: "Bain et toilette", icone: "🛁", desc: "Laver doucement corps et cheveux" },
  { id: "creme", nom: "Crèmes et soins", icone: "🧴", desc: "Hydrater et apaiser la peau" },
  { id: "accessoires", nom: "Accessoires de soin", icone: "🪮", desc: "Le petit matériel du quotidien" }
];

const PRODUITS = [
  { id: 1, nom: "Lingettes eau 99 %", cat: "change", prix: 9.9, vedette: true,
    court: "Lot de 3 paquets de 60 lingettes sans parfum.",
    desc: "Des lingettes épaisses composées à 99 % d'eau, pour nettoyer le siège et les mains de bébé en douceur, à la maison comme en sortie.",
    carac: ["3 × 60 lingettes", "Sans parfum ni alcool", "Testées sous contrôle dermatologique"] },
  { id: 2, nom: "Lingettes coton bio", cat: "change", prix: 12.5,
    court: "Lingettes en coton biologique, 80 pièces.",
    desc: "Une lingette en fibres de coton biologique, très douce pour les peaux sensibles. Elle se glisse facilement dans le sac à langer.",
    carac: ["80 lingettes", "Coton biologique", "Emballage refermable"] },
  { id: 3, nom: "Crème de change", cat: "creme", prix: 14.9, vedette: true,
    court: "Protège les fesses de bébé des rougeurs.",
    desc: "Une crème au zinc qui forme un film protecteur et calme les irritations. À appliquer à chaque change sur une peau propre et sèche.",
    carac: ["Tube de 100 ml", "Oxyde de zinc", "Sans parfum"] },
  { id: 4, nom: "Liniment oléo-calcaire", cat: "change", prix: 16.5,
    court: "Nettoie le siège sans rincer.",
    desc: "Un mélange d'huile d'olive et d'eau de chaux, idéal pour nettoyer la peau de bébé à chaque change sans la dessécher.",
    carac: ["Flacon pompe de 480 ml", "Sans rinçage", "Dès la naissance"] },
  { id: 5, nom: "Gel lavant corps et cheveux", cat: "bain", prix: 13.9, vedette: true,
    court: "Un seul gel pour le corps et les cheveux.",
    desc: "Un gel lavant sans savon qui mousse légèrement et respecte la peau fragile de bébé. Convient à toute la famille.",
    carac: ["Flacon de 500 ml", "Sans savon", "Ne pique pas les yeux"] },
  { id: 6, nom: "Savon surgras amande", cat: "bain", prix: 7.5,
    court: "Pain de savon doux à l'amande douce.",
    desc: "Un savon surgras enrichi en huile d'amande douce, pour une toilette quotidienne qui ne tiraille pas.",
    carac: ["Pain de 100 g", "Huile d'amande douce", "Sans colorant"] },
  { id: 7, nom: "Crème hydratante", cat: "creme", prix: 18.9, vedette: true,
    court: "Hydrate le visage et le corps.",
    desc: "Une crème légère qui nourrit la peau de bébé après le bain et garde l'hydratation pendant 24 heures.",
    carac: ["Tube de 200 ml", "Visage et corps", "Absorption rapide"] },
  { id: 8, nom: "Baume joues et lèvres", cat: "creme", prix: 11.2,
    court: "Protège du froid et du vent.",
    desc: "Un baume riche qui protège les joues et les lèvres de bébé contre le froid, le vent et la salive.",
    carac: ["Stick de 15 g", "Cire d'abeille", "Texture non collante"] },
  { id: 9, nom: "Thermomètre de bain", cat: "accessoires", prix: 8.9,
    court: "Vérifie que l'eau est à la bonne température.",
    desc: "Un thermomètre flottant en forme de canard, avec zone verte pour repérer la température idéale (36 à 37 °C).",
    carac: ["Flottant", "Lecture facile", "Sans mercure"] },
  { id: 10, nom: "Brosse et peigne", cat: "accessoires", prix: 12.0,
    court: "Set brosse en poils doux et peigne.",
    desc: "Un set pour démêler et masser le cuir chevelu de bébé en douceur. Il se range dans une petite pochette.",
    carac: ["2 pièces", "Poils souples", "Pochette de rangement"] }
];

const LIVRAISON = {
  standard: { nom: "Standard (2 à 4 jours)", prix: 7 },
  express: { nom: "Express (24 h)", prix: 12 },
  retrait: { nom: "Retrait en magasin", prix: 0 }
};

/* ---------- Outils ---------- */
const $ = (sel) => document.querySelector(sel);
const fmt = (n) => n.toFixed(3).replace(".", ",") + " TND";
const produit = (id) => PRODUITS.find((p) => p.id === Number(id));
const catNom = (id) => CATEGORIES.find((c) => c.id === id).nom;
const img = (p) => `images/produit${p.id}.svg`;

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  children.flat().forEach((c) => c && node.append(c));
  return node;
}

/* ---------- Panier (localStorage) ---------- */
const CLE = "babycare-panier";

function lirePanier() {
  try {
    const data = JSON.parse(localStorage.getItem(CLE));
    return Array.isArray(data) ? data.filter((l) => produit(l.id)) : [];
  } catch (e) {
    return [];
  }
}
function sauverPanier(panier) {
  localStorage.setItem(CLE, JSON.stringify(panier));
  majCompteur();
}
function ajouter(id, qte = 1) {
  const panier = lirePanier();
  const ligne = panier.find((l) => l.id === id);
  if (ligne) ligne.qte = Math.min(20, ligne.qte + qte);
  else panier.push({ id, qte: Math.min(20, qte) });
  sauverPanier(panier);
}
function changerQte(id, qte) {
  const panier = lirePanier();
  const ligne = panier.find((l) => l.id === id);
  if (!ligne) return;
  ligne.qte = Math.max(1, Math.min(20, qte || 1));
  sauverPanier(panier);
}
function supprimer(id) {
  sauverPanier(lirePanier().filter((l) => l.id !== id));
}
function sousTotal() {
  return lirePanier().reduce((s, l) => s + produit(l.id).prix * l.qte, 0);
}
function majCompteur() {
  const n = lirePanier().reduce((s, l) => s + l.qte, 0);
  const badge = $("#cart-count");
  if (badge) badge.textContent = n;
}

/* ---------- Cartes produit ---------- */
function carteProduit(p) {
  return el("article", { class: "card" },
    el("a", { href: `produit.html?id=${p.id}` }, el("img", { src: img(p), alt: p.nom, loading: "lazy" })),
    el("div", { class: "card-body" },
      el("span", { class: "tag", text: catNom(p.cat) }),
      el("h3", {}, el("a", { href: `produit.html?id=${p.id}`, text: p.nom })),
      el("p", { text: p.court }),
      el("span", { class: "price", text: fmt(p.prix) }),
      el("button", { class: "btn", type: "button", text: "Ajouter au panier", onclick: (e) => {
        ajouter(p.id);
        e.target.textContent = "Ajouté ✓";
        setTimeout(() => (e.target.textContent = "Ajouter au panier"), 1200);
      } })
    )
  );
}

/* ---------- Page : accueil ---------- */
function pageAccueil() {
  const cats = $("#categories");
  CATEGORIES.forEach((c) => {
    cats.append(el("a", { class: "cat-card", href: `produits.html?cat=${c.id}` },
      el("span", { class: "ico", text: c.icone, "aria-hidden": "true" }),
      el("div", {}, el("strong", { text: c.nom }), el("span", { class: "desc", text: c.desc }))
    ));
  });
  const vedette = $("#featured");
  PRODUITS.filter((p) => p.vedette).forEach((p) => vedette.append(carteProduit(p)));
}

/* ---------- Page : catalogue ---------- */
function pageCatalogue() {
  const selCat = $("#category");
  CATEGORIES.forEach((c) => selCat.append(el("option", { value: c.id, text: c.nom })));
  const params = new URLSearchParams(location.search);
  if (params.get("cat")) selCat.value = params.get("cat");

  const liste = $("#catalog");
  const afficher = () => {
    const q = $("#search").value.trim().toLowerCase();
    const cat = selCat.value;
    const tri = $("#sort").value;
    let res = PRODUITS.filter((p) =>
      (!cat || p.cat === cat) && (!q || (p.nom + " " + p.court).toLowerCase().includes(q)));
    if (tri === "asc") res.sort((a, b) => a.prix - b.prix);
    if (tri === "desc") res.sort((a, b) => b.prix - a.prix);
    liste.replaceChildren(...res.map(carteProduit));
    $("#result-count").textContent = res.length
      ? `${res.length} produit(s) affiché(s)`
      : "Aucun produit ne correspond. Essayez un autre mot ou un autre usage.";
  };
  ["input", "change"].forEach((evt) => {
    $("#search").addEventListener(evt, afficher);
    selCat.addEventListener(evt, afficher);
    $("#sort").addEventListener(evt, afficher);
  });
  afficher();
}

/* ---------- Page : fiche produit ---------- */
function pageFiche() {
  const p = produit(new URLSearchParams(location.search).get("id"));
  const zone = $("#detail");
  if (!p) {
    zone.append(el("p", { text: "Ce produit n'existe pas. Retournez au catalogue pour en choisir un." }));
    return;
  }
  document.title = `${p.nom} – BabyCare`;
  const qte = el("input", { id: "qty", type: "number", min: "1", max: "20", value: "1" });
  const msg = el("p", { class: "notice", hidden: "", role: "status" });
  zone.append(
    el("img", { src: img(p), alt: p.nom }),
    el("div", {},
      el("span", { class: "tag", text: catNom(p.cat) }),
      el("h1", { text: p.nom }),
      el("p", { class: "price", text: fmt(p.prix) }),
      el("p", { text: p.desc }),
      el("h2", { text: "Caractéristiques" }),
      el("ul", {}, p.carac.map((c) => el("li", { text: c }))),
      el("div", { class: "buy-row" },
        el("label", { for: "qty" }, "Quantité", qte),
        el("button", { class: "btn", type: "button", text: "Ajouter au panier", onclick: () => {
          const n = Math.max(1, Math.min(20, parseInt(qte.value, 10) || 1));
          ajouter(p.id, n);
          msg.textContent = `${n} × ${p.nom} ajouté(s) au panier.`;
          msg.hidden = false;
        } })
      ),
      msg
    )
  );
}

/* ---------- Page : panier ---------- */
function pagePanier() {
  const zone = $("#cart");
  const dessiner = () => {
    const panier = lirePanier();
    zone.replaceChildren();
    if (!panier.length) {
      zone.append(el("div", { class: "empty" },
        el("p", { text: "Votre panier est vide." }),
        el("a", { class: "btn", href: "produits.html", text: "Voir les produits" })));
      return;
    }
    const liste = el("div", { class: "cart-list" });
    panier.forEach((l) => {
      const p = produit(l.id);
      const champ = el("input", { type: "number", min: "1", max: "20", value: l.qte, "aria-label": `Quantité de ${p.nom}`,
        onchange: (e) => { changerQte(p.id, parseInt(e.target.value, 10)); dessiner(); } });
      liste.append(el("div", { class: "cart-item" },
        el("img", { src: img(p), alt: "" }),
        el("div", {}, el("strong", { text: p.nom }), el("div", { text: `${fmt(p.prix)} l'unité` })),
        el("div", { class: "controls" },
          el("div", { class: "qty" },
            el("button", { type: "button", "aria-label": "Diminuer la quantité", text: "−", onclick: () => { changerQte(p.id, l.qte - 1); dessiner(); } }),
            champ,
            el("button", { type: "button", "aria-label": "Augmenter la quantité", text: "+", onclick: () => { changerQte(p.id, l.qte + 1); dessiner(); } })),
          el("strong", { text: fmt(p.prix * l.qte) }),
          el("button", { class: "btn-link", type: "button", text: "Supprimer", onclick: () => { supprimer(p.id); dessiner(); } })
        )
      ));
    });
    const st = sousTotal();
    zone.append(liste,
      el("div", { class: "totals" },
        el("p", {}, el("span", { text: "Sous-total" }), el("span", { text: fmt(st) })),
        el("p", {}, el("span", { text: "Livraison" }), el("span", { text: "calculée à la commande" })),
        el("p", { class: "grand" }, el("span", { text: "Total" }), el("span", { text: fmt(st) }))
      ),
      el("div", { class: "cart-actions" },
        el("a", { class: "btn btn-light", href: "produits.html", text: "Continuer mes achats" }),
        el("a", { class: "btn", href: "commande.html", text: "Passer la commande" }))
    );
  };
  dessiner();
}

/* ---------- Page : commande ---------- */
function pageCommande() {
  const form = $("#order-form");
  const resume = $("#summary");
  const panier = lirePanier();

  if (!panier.length) {
    $("#checkout").replaceChildren(el("div", { class: "empty" },
      el("p", { text: "Votre panier est vide : ajoutez un produit avant de commander." }),
      el("a", { class: "btn", href: "produits.html", text: "Voir les produits" })));
    return;
  }

  const majResume = () => {
    const liv = LIVRAISON[$("#livraison").value];
    const st = sousTotal();
    const port = liv ? liv.prix : 0;
    resume.replaceChildren(
      ...panier.map((l) => el("div", { class: "line" },
        el("span", { text: `${produit(l.id).nom} × ${l.qte}` }),
        el("span", { text: fmt(produit(l.id).prix * l.qte) }))),
      el("div", { class: "line" }, el("span", { text: "Livraison" }), el("span", { text: liv ? fmt(port) : "à choisir" })),
      el("div", { class: "line" }, el("strong", { text: "Total" }), el("strong", { text: fmt(st + port) }))
    );
  };
  $("#livraison").addEventListener("change", majResume);
  majResume();

  const regles = {
    nom: (v) => (/^[A-Za-zÀ-ÿ\u0600-\u06FF' -]{2,}$/.test(v) ? "" : "Entrez votre nom (2 lettres minimum, sans chiffres)."),
    prenom: (v) => (/^[A-Za-zÀ-ÿ\u0600-\u06FF' -]{2,}$/.test(v) ? "" : "Entrez votre prénom (2 lettres minimum, sans chiffres)."),
    email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? "" : "Entrez une adresse e-mail valide, par exemple nom@exemple.com."),
    tel: (v) => (/^(\+216)?[2-579]\d{7}$/.test(v.replace(/\s/g, "")) ? "" : "Entrez un numéro tunisien de 8 chiffres, par exemple 22 123 456."),
    adresse: (v) => (v.length >= 8 ? "" : "Entrez une adresse complète (rue, ville, code postal)."),
    livraison: (v) => (v ? "" : "Choisissez un mode de livraison."),
    paiement: (v) => (v ? "" : "Choisissez un mode de paiement.")
  };

  const verifier = (nom) => {
    const champ = form.elements[nom];
    const erreur = regles[nom](champ.value.trim());
    $(`#err-${nom}`).textContent = erreur;
    champ.setAttribute("aria-invalid", erreur ? "true" : "false");
    return !erreur;
  };
  Object.keys(regles).forEach((nom) => form.elements[nom].addEventListener("blur", () => verifier(nom)));

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const resultats = Object.keys(regles).map(verifier);
    if (resultats.includes(false)) {
      const premier = Object.keys(regles).find((n) => form.elements[n].getAttribute("aria-invalid") === "true");
      form.elements[premier].focus();
      return;
    }
    const liv = LIVRAISON[form.elements.livraison.value];
    const total = sousTotal() + liv.prix;
    const numero = "BC-" + Date.now().toString().slice(-6);
    const conf = $("#confirmation");
    conf.replaceChildren(
      el("h2", { text: "Merci pour votre commande !" }),
      el("p", { text: `Commande ${numero} enregistrée au nom de ${form.elements.prenom.value.trim()} ${form.elements.nom.value.trim()}.` }),
      el("p", { text: `Livraison : ${liv.nom}, à ${form.elements.adresse.value.trim()}.` }),
      el("p", { text: `Total à payer : ${fmt(total)}. Un e-mail de confirmation (fictif) sera envoyé à ${form.elements.email.value.trim()}.` }),
      el("a", { class: "btn", href: "index.html", text: "Retour à l'accueil" })
    );
    conf.hidden = false;
    $("#checkout").hidden = true;
    sauverPanier([]);
    conf.scrollIntoView();
  });
}

/* ---------- Démarrage ---------- */
document.addEventListener("DOMContentLoaded", () => {
  majCompteur();
  const page = document.body.dataset.page;
  if (page === "home") pageAccueil();
  if (page === "catalog") pageCatalogue();
  if (page === "detail") pageFiche();
  if (page === "cart") pagePanier();
  if (page === "checkout") pageCommande();
});
