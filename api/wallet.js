// GET /api/wallet -> cuánta plata hay en la "bolsa" según la app Wallet (BudgetBakers).
// Suma el saldo de las cuentas que Wallet cuenta en sus estadísticas: las archivadas o
// marcadas "excluir de estadísticas" (ej. colecciones, cripto) no entran. Solo soles (PEN).
const { send, authorized, fail } = require('./_lib/util');

module.exports = async (req, res) => {
  if (!authorized(req, res)) return;
  const token = String(process.env.WALLET_TOKEN || '').trim();
  if (!token) return send(res, 503, { error: 'Falta configurar WALLET_TOKEN en Vercel.' });
  const currency = String(process.env.WALLET_CURRENCY || 'PEN').trim().toUpperCase();
  try {
    const r = await fetch('https://rest.budgetbakers.com/wallet/v1/api/accounts?limit=200', {
      headers: { 'Authorization': 'Bearer ' + token, 'Accept': 'application/json' }
    });
    const data = await r.json().catch(() => ({}));
    if (r.status === 409) return send(res, 503, { error: 'Wallet todavía está sincronizando. Prueba en unos minutos.' });
    if (r.status === 401 || r.status === 403) return send(res, 502, { error: 'Wallet rechazó el token (¿venció o no hay Premium?).' });
    if (!r.ok) return send(res, 502, { error: data.message || ('Wallet respondió ' + r.status) });

    let total = 0;
    const accounts = [];
    for (const a of data.accounts || []) {
      if (a.archived || a.excludeFromStats) continue;
      const cur = String(a.currencyCode || (a.balance && a.balance.currencyCode) || '').toUpperCase();
      if (cur !== currency) continue;
      const bal = Number(a.balance && (a.balance.currentBalance ?? a.balance.value)) || 0;
      total += bal;
      accounts.push({ name: a.name, balance: Math.round(bal * 100) / 100 });
    }
    send(res, 200, { total: Math.round(total * 100) / 100, currency, accounts, at: new Date().toISOString() });
  } catch (e) { fail(res, e); }
};
