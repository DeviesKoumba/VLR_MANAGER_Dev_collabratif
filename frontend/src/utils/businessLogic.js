import { WK } from './constants';

// Structure rapport SEMAINE: groupé par Jour
export const buildWeekReport = (data) => {
  const byDay = {};
  const DAYS_ORDER = ["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"];
  data.forEach(o => {
    const d = o.jour || "";
    if (!byDay[d]) byDay[d] = { jour: d, offrandes: [], total: 0 };
    byDay[d].offrandes.push({ type: o.type, montant: o.montant, donateur: o.donateur || "" });
    byDay[d].total += (o.montant || 0);
  });
  const jours = DAYS_ORDER.filter(d => byDay[d]).map(d => byDay[d]);
  const grandTotal = jours.reduce((s, j) => s + j.total, 0);
  return { semaine: WK, jours, grandTotal };
};

// Structure rapport MOIS: groupé par Semaine  Jour
export const buildMonthReport = (data) => {
  const byWeek = {};
  data.forEach(o => {
    const w = o.semaine || "Sem";
    if (!byWeek[w]) byWeek[w] = { semaine: w, jours: {}, total: 0 };
    const d = o.jour || "";
    if (!byWeek[w].jours[d]) byWeek[w].jours[d] = { jour: d, offrandes: [], total: 0 };
    byWeek[w].jours[d].offrandes.push({ type: o.type, montant: o.montant, donateur: o.donateur || "" });
    byWeek[w].jours[d].total += (o.montant || 0);
    byWeek[w].total += (o.montant || 0);
  });
  const semaines = Object.values(byWeek).map(w => ({
    ...w,
    jours: Object.values(w.jours)
  }));
  const grandTotal = semaines.reduce((s, w) => s + w.total, 0);
  return { semaines, grandTotal };
};
