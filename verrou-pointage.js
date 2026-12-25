/* NEPA – Verrouillage du pointage (à charger APRÈS le script principal de index.html)
   Superviseurs et responsables : modification du pointage uniquement le jour même, avant 17 h (heure de Casablanca).
   L'administrateur n'est pas concerné. Le verrou serveur équivalent est dans firestore.rules (v5). */
(function () {
  var CUT = 17;

  // Date et heure actuelles au Maroc (fuseau Africa/Casablanca, change tout seul pendant le Ramadan)
  function maNow() {
    var p = {};
    new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Casablanca", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { d: p.year + "-" + p.month + "-" + p.day, h: +p.hour };
  }
  function locked(d) {
    if (isAdmin()) return false;
    var n = maNow();
    return d !== n.d || n.h >= CUT;
  }
  function msg(d) {
    var n = maNow();
    if (!locked(d)) return "Modifiable aujourd’hui jusqu’à " + CUT + " h 00 (heure du Maroc, Casablanca).";
    return "🔒 Lecture seule : " + (d !== n.d ? "seul le pointage du jour peut être modifié" : "le pointage du jour est verrouillé depuis " + CUT + " h 00 (heure du Maroc)") + ". Pour une correction, contactez un administrateur.";
  }
  function deny() {
    if (locked(day)) { toast("Pointage verrouillé : modification impossible", 1); return true; }
    return false;
  }

  // La date par défaut est celle du Maroc (et non celle de l'appareil)
  try { day = maNow().d; } catch (e) {}

  // Applique le mode lecture seule sur la feuille affichée
  var lastState = null;
  function apply() {
    var lk = locked(day); lastState = lk;
    var rows = document.querySelector("#rows");
    if (rows && lk) rows.querySelectorAll("input,button,select").forEach(function (x) { x.disabled = true; });
    var save = document.querySelector('#main button[onclick="savePoint()"]');
    if (save && save.parentElement) save.parentElement.style.display = lk ? "none" : "";
    var sub = document.querySelector("#main .sub");
    if (sub && !isAdmin()) {
      var b = document.querySelector("#ptb");
      if (!b) { b = document.createElement("p"); b.id = "ptb"; b.className = "hint"; sub.insertAdjacentElement("afterend", b); }
      b.textContent = msg(day);
    }
  }

  // Enveloppes des fonctions d'origine
  var oPoint = window.rPoint, oRows = window.rRows;
  window.rPoint = async function () { var r = await oPoint.apply(this, arguments); apply(); return r; };
  window.rRows = function () { var r = oRows.apply(this, arguments); apply(); return r; };
  ["setS", "setA", "setL", "setN", "allP", "savePoint"].forEach(function (n) {
    var o = window[n];
    window[n] = function () { if (deny()) return; return o.apply(this, arguments); };
  });

  // Si 17 h 00 arrive pendant que la page est ouverte, elle se verrouille toute seule
  setInterval(function () {
    if (typeof page !== "undefined" && page === "point" && user && lastState !== null && locked(day) !== lastState) {
      if (locked(day)) toast("17 h 00 passées : le pointage est maintenant verrouillé", 1);
      window.rPoint();
    }
  }, 20000);
})();
