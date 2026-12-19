/* Definisi kolom & formatter yang dipakai index.html dan admin.html */
(function () {
  const CHANNELS = [
    { key: "kredit_onus",  label: "Kredit On Us",  group: "Regular", sub: "Kredit-On us",  type: "kredit", us: "on"  },
    { key: "kredit_offus", label: "Kredit Off Us", group: "Regular", sub: "Kredit-Off us", type: "kredit", us: "off" },
    { key: "debit_onus",   label: "Debit On Us",   group: "Regular", sub: "Debit-On us",   type: "debit",  us: "on"  },
    { key: "debit_offus",  label: "Debit Off Us",  group: "Regular", sub: "Debit-Off us",  type: "debit",  us: "off" },
    { key: "label_privat", label: "Label Privat",  group: "Regular", sub: "Label Privat",  type: "lain"  },
    { key: "cicilan",      label: "Cicilan",       group: "Cicilan",  sub: null,           type: "lain"  },
    { key: "prabayar",     label: "Prabayar",      group: "Prabayar", sub: null,           type: "lain"  },
    { key: "qr",           label: "QR",            group: "QR",       sub: null,           type: "qr"    }
  ];
  const METRICS = ["sv", "trx", "mdf"];
  const ALL_KEYS = ["total"].concat(CHANNELS.map(c => c.key));
  const FIELDS = ALL_KEYS.reduce((a, k) => a.concat(METRICS.map(m => k + "_" + m)), []);

  const nf = new Intl.NumberFormat("id-ID");
  const nf2 = new Intl.NumberFormat("id-ID", { maximumFractionDigits: 2 });

  function num(v) { return nf.format(Math.round(v || 0)); }
  function rp(v) { return "Rp " + num(v); }
  function rpShort(v) {
    v = v || 0;
    const a = Math.abs(v);
    if (a >= 1e12) return "Rp " + nf2.format(v / 1e12) + " T";
    if (a >= 1e9)  return "Rp " + nf2.format(v / 1e9)  + " M";
    if (a >= 1e6)  return "Rp " + nf2.format(v / 1e6)  + " Jt";
    if (a >= 1e3)  return "Rp " + nf2.format(v / 1e3)  + " Rb";
    return rp(v);
  }
  function pct(v, d) { return new Intl.NumberFormat("id-ID", { maximumFractionDigits: d == null ? 1 : d, minimumFractionDigits: d == null ? 1 : d }).format((v || 0) * 100) + "%"; }

  function parseISO(d) { const [y, m, dd] = d.split("-").map(Number); return new Date(Date.UTC(y, m - 1, dd)); }
  function dateLong(d)  { return parseISO(d).toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }); }
  function dateShort(d) { return parseISO(d).toLocaleDateString("id-ID", { day: "numeric", month: "short", timeZone: "UTC" }); }
  function dateTable(d) { return parseISO(d).toLocaleDateString("id-ID", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "UTC" }); }

  function stamp(iso, cfg) {
    if (!iso) return "—";
    const dt = new Date(iso);
    const tz = (cfg && cfg.TIMEZONE) || "Asia/Makassar";
    const d = dt.toLocaleDateString("id-ID", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: tz });
    const t = dt.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", timeZone: tz });
    return d + " · " + t + " " + ((cfg && cfg.TIMEZONE_LABEL) || "");
  }
  function ago(iso) {
    if (!iso) return "";
    const s = Math.max(0, (Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return "baru saja";
    if (s < 3600) return Math.floor(s / 60) + " menit lalu";
    if (s < 86400) return Math.floor(s / 3600) + " jam lalu";
    return Math.floor(s / 86400) + " hari lalu";
  }

  /* Jumlahkan beberapa baris tanggal menjadi satu baris agregat */
  function sumRows(rows) {
    const o = {};
    FIELDS.forEach(f => { o[f] = rows.reduce((s, r) => s + (Number(r[f]) || 0), 0); });
    return o;
  }

  /* Nama merchant dari nama file: "MURNI_X_BEAUTIVERS.xlsx" -> "MURNI" */
  function merchantFromFile(name) {
    let s = String(name || "").replace(/\.[^.]+$/, "");
    s = s.replace(/[_]+/g, " ").replace(/\s+/g, " ").trim();
    const cut = s.replace(/\s+x\s+beaut\S*.*$/i, "").trim();   // buang akhiran "X BEAUTIVERS..."
    return cut || s;
  }

  /* Gabungkan baris per kunci (mis. per tanggal atau per merchant) */
  function groupSum(rows, keyFn) {
    const m = new Map();
    rows.forEach(r => { const k = keyFn(r); if (!m.has(k)) m.set(k, []); m.get(k).push(r); });
    return [...m.entries()].map(([k, rs]) => Object.assign(sumRows(rs), { key: k, n: rs.length }));
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }

  window.EDC = { CHANNELS, METRICS, ALL_KEYS, FIELDS, num, rp, rpShort, pct, dateLong, dateShort, dateTable, stamp, ago, sumRows, groupSum, merchantFromFile, esc };
})();
