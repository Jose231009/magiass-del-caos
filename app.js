/* Las Magiass del Caos · stock, ventas, fiados y encargos (27/11/2026). Mismo esquema que «Al Día»: página estática en GitHub Pages y
   datos en Supabase, tablas mdc_* con RLS (cada fila es de su dueña y solo entran los usuarios de mdc_usuarios).
   La clave de abajo es la publicable (pública por diseño); la seguridad la dan las reglas de la base. Todo en pesos argentinos. */
(() => {
"use strict";
const SB_URL = "https://lsgeaonumjmjtexfjpsz.supabase.co";
const SB_KEY = "sb_publishable_Z4mUhhdIrto0LMInUA6_UQ_145LTUc5";
const sb = window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true, storageKey: "magiass-auth" } });

const TABLA = { productos: "mdc_productos", compras: "mdc_compras", ventas: "mdc_ventas", cobros: "mdc_cobros", encargos: "mdc_encargos" };
const CATS = ["Velas", "Sahumerios", "Tarot y oráculos", "Accesorios", "Hecho a mano", "Otros"];
const UNIDADES = { u: ["Unidades", "u."], kg: ["Kilos", "kg"], g: ["Gramos", "g"], m: ["Metros", "m"], ml: ["Mililitros", "ml"], paq: ["Paquetes", "paq."] };
const METODOS = ["Efectivo", "Transferencia", "Mercado Pago", "Tarjeta", "Otro"];
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const VISTAS = [["inicio", "Inicio", "home"], ["stock", "Stock", "box"], ["ventas", "Ventas", "bag"], ["deben", "Me deben", "coins"], ["encargos", "Encargos", "cal"]];
const CON_MES = new Set(["inicio", "ventas", "stock"]);

const I = {
  home: '<path d="M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  box: '<path d="M12 2 3 6.5v11L12 22l9-4.5v-11zm0 2.2 6.3 3.1L12 10.5 5.7 7.3zM5 9l6 3v7.6l-6-3zm8 10.6V12l6-3v7.6z"/>',
  bag: '<path d="M7 7V6a5 5 0 0 1 10 0v1h3l-1 14H5L4 7zm2 0h6V6a3 3 0 0 0-6 0z"/>',
  coins: '<path d="M9 3c4 0 7 1.6 7 3.5S13 10 9 10 2 8.4 2 6.5 5 3 9 3Zm7 6.3c0 1.9-3 3.5-7 3.5S2 11.2 2 9.3V12c0 1.9 3 3.5 7 3.5s7-1.6 7-3.5zm-14 5.5V17c0 1.9 3 3.5 7 3.5 1 0 1.9-.1 2.8-.3A6 6 0 0 1 11 18c-4.3.2-8.2-1.3-9-3.2Zm16-3.8a5 5 0 1 1 0 10 5 5 0 0 1 0-10Zm-.8 2v2.2H15v1.6h2.2V20h1.6v-2.2H21v-1.6h-2.2V14z"/>',
  cal: '<path d="M7 2h2v2h6V2h2v2h2a2 2 0 0 1 2 2v13a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a2 2 0 0 1 2-2h2zM5 9v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9z"/>',
  star: '<path d="M12 1.5c.5 5.3 2.2 7.6 9.5 9.5v2c-7.3 1.9-9 4.2-9.5 9.5h-2c-.5-5.3-2.2-7.6-9.5-9.5v-2C7.8 9.1 9.5 6.8 10 1.5z"/>',
  tag: '<path d="M3 3h8.6l9.4 9.4-8.6 8.6L3 11.6zm4.5 6a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/>',
  wallet: '<path d="M3 7a3 3 0 0 1 3-3h12v3H6a1 1 0 0 0 0 2h15v10a2 2 0 0 1-2 2H6a3 3 0 0 1-3-3zm14 7.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3Z"/>',
  up: '<path d="M3 17 9.5 10.5l4 4L21 7v5h2V3h-9v2h5.6l-6.1 6.1-4-4L1.6 15.6z"/>',
};
const ico = (k, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${I[k] || ""}</svg>`;

// ---------- utilidades ----------
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const n0 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 0 });
const n3 = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 3 });
const pesos = (n) => (Number(n) < 0 ? "− " : "") + "$ " + n0.format(Math.abs(Math.round(Number(n) || 0)));
const cant = (n, u) => `${n3.format(Number(n) || 0)} ${(UNIDADES[u] || UNIDADES.u)[1]}`;
const num = (v) => { const x = Number(String(v ?? "").replace(",", ".")); return Number.isFinite(x) ? x : 0; };
const r2 = (x) => Math.round((Number(x) || 0) * 100) / 100;
const isoD = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const hoy = () => isoD(new Date());
const mesDe = (f) => String(f || "").slice(0, 7);
const sumaMes = (m, k) => { const [y, mo] = m.split("-").map(Number); const d = new Date(y, mo - 1 + k, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
const nombreMes = (m) => { const [y, mo] = m.split("-").map(Number); return `${MESES[mo - 1]} ${y}`; };
const ddmm = (f) => f ? `${String(f).slice(8, 10)}/${String(f).slice(5, 7)}` : "";
const diasHasta = (f) => { if (!f) return null; const [y, m, d] = f.split("-").map(Number); const a = new Date(y, m - 1, d), h = new Date(); h.setHours(0, 0, 0, 0); return Math.round((a - h) / 864e5); };
const clave = (s) => String(s || "").trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
const iniciales = (s) => String(s || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0] || "").join("").toUpperCase() || "?";
const ls = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
function toast(t, ms = 2800) { const el = $("toast"); el.textContent = t; el.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => (el.hidden = true), ms); }

const st = { user: null, demo: false, productos: [], compras: [], ventas: [], cobros: [], encargos: [], mes: mesDe(hoy()), vista: "inicio", cat: "todas", q: "", encF: "activos" };
{ const v = ls.get("mdc-vista"); if (VISTAS.some(x => x[0] === v)) st.vista = v; }

// ---------- datos ----------
async function iniciar() {
  if (location.hash.startsWith("#demo")) { demo(); return; }
  const { data } = await sb.auth.getSession();
  if (data.session) entrar(data.session.user); else mostrarLogin();
  sb.auth.onAuthStateChange((ev) => { if (ev === "SIGNED_OUT" && !st.demo) mostrarLogin(); });
}
function mostrarLogin() { $("vApp").hidden = true; $("vLogin").hidden = false; }
$("fLogin").addEventListener("submit", async (e) => {
  e.preventDefault(); $("lErr").textContent = ""; $("lBtn").disabled = true;
  const { data, error } = await sb.auth.signInWithPassword({ email: $("lEmail").value.trim(), password: $("lPass").value });
  $("lBtn").disabled = false;
  if (error) { $("lErr").textContent = "Correo o contraseña incorrectos."; return; }
  entrar(data.user);
});
async function salir() { await sb.auth.signOut(); ["productos", "compras", "ventas", "cobros", "encargos"].forEach(k => st[k] = []); mostrarLogin(); }
$("salir").onclick = salir;

async function entrar(user) {
  st.user = user; $("vLogin").hidden = true; $("vApp").hidden = false; $("whoMail").textContent = user.email || "";
  await cargar();
}
async function cargar() {
  if (st.demo) { render(); return; }
  const r = await Promise.all([
    sb.from(TABLA.productos).select("*").order("nombre"),
    sb.from(TABLA.compras).select("*").order("fecha", { ascending: false }),
    sb.from(TABLA.ventas).select("*").order("fecha", { ascending: false }),
    sb.from(TABLA.cobros).select("*").order("fecha"),
    sb.from(TABLA.encargos).select("*").order("fecha_entrega", { ascending: true, nullsFirst: false }),
  ]);
  if (r.some(x => x.error)) toast("No se pudieron leer tus datos. Probá de nuevo en un rato.");
  [st.productos, st.compras, st.ventas, st.cobros, st.encargos] = r.map(x => x.data || []);
  render();
}
window.addEventListener("focus", () => { if (st.user && !st.demo && document.visibilityState === "visible" && $("sheet").hidden) cargar(); });

// Altas, cambios y bajas. En el modo de ejemplo se hacen en memoria.
let idDemo = 1;
async function ins(k, fila) {
  if (st.demo) { const x = { id: "d" + idDemo++, creado: new Date().toISOString(), ...fila }; st[k].push(x); return x; }
  const { data, error } = await sb.from(TABLA[k]).insert(fila).select().single(); if (error) throw error; return data;
}
async function upd(k, id, cambio) {
  if (st.demo) { Object.assign(st[k].find(x => x.id === id) || {}, cambio); return; }
  const { error } = await sb.from(TABLA[k]).update(cambio).eq("id", id); if (error) throw error;
}
async function del(k, id) {
  if (st.demo) { st[k] = st[k].filter(x => x.id !== id); if (k === "ventas") st.cobros = st.cobros.filter(c => c.venta_id !== id); return; }
  const { error } = await sb.from(TABLA[k]).delete().eq("id", id); if (error) throw error;
}
async function moverStock(pid, delta) {
  if (!pid || !delta) return;
  if (st.demo) { const p = st.productos.find(x => x.id === pid); if (p) p.stock = r2(num(p.stock) + delta); return; }
  const { error } = await sb.rpc("mdc_mover_stock", { p_producto: pid, p_delta: delta }); if (error) throw error;
}

// ---------- cuentas ----------
const prod = (id) => st.productos.find(p => p.id === id);
const cobradoDe = (vid) => st.cobros.filter(c => c.venta_id === vid).reduce((a, c) => a + num(c.monto), 0);
const saldo = (v) => Math.max(0, r2(num(v.total) - num(v.pagado) - cobradoDe(v.id)));
const costoVenta = (v) => (v.items || []).reduce((a, it) => a + num(it.costo) * num(it.cantidad), 0);
const delMes = (lista, m) => lista.filter(x => mesDe(x.fecha) === m);
const activos = () => st.productos.filter(p => p.activo !== false);
const bajo = (p) => num(p.stock) <= num(p.minimo);
function deudores() {
  const g = new Map();
  st.ventas.filter(v => saldo(v) > 0).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha))).forEach(v => {
    const k = clave(v.cliente) || "(sin nombre)";
    if (!g.has(k)) g.set(k, { key: k, nombre: (v.cliente || "Sin nombre").trim(), total: 0, ventas: [] });
    const p = g.get(k); p.total = r2(p.total + saldo(v)); p.ventas.push(v); p.nombre = (v.cliente || p.nombre).trim();
  });
  return [...g.values()].sort((a, b) => b.total - a.total);
}
const encActivos = () => st.encargos.filter(e => e.estado === "pendiente" || e.estado === "listo");
const ordenEnc = (a, b) => (a.fecha_entrega || "9999").localeCompare(b.fecha_entrega || "9999");
function cuandoTxt(f) {
  const d = diasHasta(f); if (d === null) return ["Sin fecha", "neu"];
  if (d < 0) return [`Atrasado ${-d} ${-d === 1 ? "día" : "días"}`, "mal"];
  if (d === 0) return ["Hoy", "ojo"]; if (d === 1) return ["Mañana", "ojo"];
  return [d <= 7 ? `En ${d} días` : `Para el ${ddmm(f)}`, d <= 3 ? "ojo" : "neu"];
}
const itemsTxt = (v) => (v.items || []).map(it => num(it.cantidad) === 1 ? it.nombre : `${n3.format(num(it.cantidad))} × ${it.nombre}`).join(" · ") || "—";
const clientesConocidos = () => [...new Map([...st.ventas, ...st.encargos].filter(x => x.cliente).map(x => [clave(x.cliente), x.cliente.trim()])).values()].sort((a, b) => a.localeCompare(b, "es"));
const categorias = () => [...new Set([...CATS, ...st.productos.map(p => p.categoria).filter(Boolean)])];

// ---------- navegación ----------
function nav() {
  const badge = { deben: deudores().length, encargos: encActivos().length };
  const b = (k, cls) => badge[k] ? `<span class="badge${cls}">${badge[k]}</span>` : "";
  $("nav").innerHTML = VISTAS.map(([k, t, i]) => `<button data-go="${k}" ${st.vista === k ? 'aria-current="page"' : ""}><span class="ico">${ico(i, 16)}</span>${esc(t)}${b(k, "")}</button>`).join("");
  $("tabs").innerHTML = VISTAS.map(([k, t, i]) => `<button data-go="${k}" ${st.vista === k ? 'aria-current="page"' : ""}>${ico(i, 20)}${esc(t)}${b(k, "")}</button>`).join("");
}
function render() {
  nav();
  const t = VISTAS.find(v => v[0] === st.vista)[1];
  $("crumb").textContent = t; $("titulo").textContent = t;
  $("mesBox").hidden = !CON_MES.has(st.vista); $("mLbl").textContent = nombreMes(st.mes);
  $("avisoEjemplo").hidden = !st.demo;
  for (const [k] of VISTAS) $("v" + k[0].toUpperCase() + k.slice(1)).hidden = k !== st.vista;
  ({ inicio: vInicio, stock: vStock, ventas: vVentas, deben: vDeben, encargos: vEncargos })[st.vista]();
}
$("mPrev").onclick = () => { st.mes = sumaMes(st.mes, -1); render(); };
$("mNext").onclick = () => { st.mes = sumaMes(st.mes, 1); render(); };

// ---------- vistas ----------
const stat = (icono, titulo, valor, sub, cls = "") => `<div class="card stat ${cls}"><div class="ic">${ico(icono, 20)}</div><div><small>${titulo}</small><div class="v num">${valor}</div><div class="sub">${sub}</div></div></div>`;
const vacio = (t, s) => `<div class="vacio"><b>${t}</b>${s || ""}</div>`;

function vInicio() {
  const m = st.mes, ven = delMes(st.ventas, m), com = delMes(st.compras, m);
  const vendido = ven.reduce((a, v) => a + num(v.total), 0), invertido = com.reduce((a, c) => a + num(c.monto), 0);
  const ganancia = vendido - ven.reduce((a, v) => a + costoVenta(v), 0);
  const sinCosto = ven.some(v => (v.items || []).some(it => it.producto_id && !num(it.costo)));
  const deu = deudores(), debenTot = deu.reduce((a, p) => a + p.total, 0);
  const invTot = st.compras.reduce((a, c) => a + num(c.monto), 0), venTot = st.ventas.reduce((a, v) => a + num(v.total), 0);
  const rec = invTot ? venTot / invTot : 0;
  const valCosto = activos().reduce((a, p) => a + Math.max(0, num(p.stock)) * num(p.costo), 0), valPrecio = activos().reduce((a, p) => a + Math.max(0, num(p.stock)) * num(p.precio), 0);
  const prox = encActivos().sort(ordenEnc), semana = prox.filter(e => { const d = diasHasta(e.fecha_entrega); return d !== null && d <= 7; });
  const agot = activos().filter(bajo).sort((a, b) => num(a.stock) - num(b.stock));
  const fechaLarga = new Date().toLocaleDateString("es-AR", { weekday: "long", day: "numeric", month: "long" });
  const nombre = (st.user && st.user.user_metadata && st.user.user_metadata.nombre) || "";
  const recTxt = !invTot ? "Cuando anotes tus compras, acá ves cuánto ya recuperaste con las ventas."
    : rec >= 1 ? `Ya recuperaste todo lo invertido y vas <b>${pesos(venTot - invTot)}</b> arriba.` : `Ya recuperaste el <b>${Math.round(rec * 100)} %</b> con lo que vendiste.`;
  $("vInicio").innerHTML = `<div class="grid">
    <div class="card hola"><img class="ojo" src="marca-clara.png" alt=""><h2>¡Hola${nombre ? ", " + esc(nombre) : ""}!</h2>
      <p>Hoy es ${esc(fechaLarga)}. ${semana.length ? `Tenés <b>${semana.length} ${semana.length === 1 ? "encargo" : "encargos"}</b> para esta semana.` : "No tenés encargos para esta semana."}${deu.length ? ` Te deben <b>${pesos(debenTot)}</b>.` : ""}</p>
      <div class="acciones"><button class="btn sm" data-nuevo="venta">+ Nueva venta</button><button class="btn sm sec" data-nuevo="compra">Anotar compra</button><button class="btn sm sec" data-nuevo="encargo">Nuevo encargo</button></div></div>
    <div class="grid g4">
      ${stat("bag", `Vendiste en ${MESES[Number(m.slice(5)) - 1]}`, pesos(vendido), `${ven.length} ${ven.length === 1 ? "venta" : "ventas"}`, "oro")}
      ${stat("wallet", "Invertiste", pesos(invertido), "en mercadería y materiales")}
      ${stat("up", "Ganancia", `<span class="${ganancia < 0 ? "neg" : ""}">${pesos(ganancia)}</span>`, sinCosto ? "hay productos sin costo cargado" : "lo vendido menos lo que te costó")}
      ${stat("coins", "Te deben", pesos(debenTot), deu.length ? `${deu.length} ${deu.length === 1 ? "persona" : "personas"}` : "nadie, ¡bien!")}
    </div>
    <div class="grid g2">
      <div class="card"><div class="card-head"><h2>Lo que invertiste</h2><button class="ver" data-go="stock">Ver stock</button></div>
        <div class="fila-tot"><span>Invertiste en total <b class="num">${pesos(invTot)}</b></span><span>Vendiste en total <b class="num">${pesos(venTot)}</b></span></div>
        <div class="barra" role="img" aria-label="Recuperado ${Math.round(Math.min(rec, 1) * 100)} por ciento"><i style="width:${Math.min(100, rec * 100).toFixed(1)}%"></i></div>
        <p class="muted" style="margin:0 0 10px">${recTxt}</p>
        <div class="fila-tot"><span>Tu stock hoy vale <b class="num">${pesos(valCosto)}</b> a costo</span><span>y <b class="num">${pesos(valPrecio)}</b> a precio de venta</span></div></div>
      <div class="card"><div class="card-head"><h2>Quién te debe</h2>${deu.length ? '<button class="ver" data-go="deben">Ver todo</button>' : ""}</div>
        ${deu.length ? `<div class="lista">${deu.slice(0, 5).map(p => `<div class="item"><div class="av">${esc(iniciales(p.nombre))}</div><div class="tx"><b>${esc(p.nombre)}</b><span>${p.ventas.length} ${p.ventas.length === 1 ? "compra" : "compras"} · desde el ${ddmm(p.ventas[0].fecha)}</span></div><div class="der"><b class="num neg">${pesos(p.total)}</b></div></div>`).join("")}</div>`
          : vacio("Nadie te debe nada", "Cuando una venta quede sin pagar, aparece acá.")}</div>
    </div>
    <div class="grid g2">
      <div class="card"><div class="card-head"><h2>Encargos que vienen</h2><button class="ver" data-go="encargos">Ver todos</button></div>
        ${prox.length ? `<div class="lista">${prox.slice(0, 5).map(e => { const [t, c] = cuandoTxt(e.fecha_entrega); return `<div class="item"><div class="av">${ico("cal", 18)}</div><div class="tx"><b>${esc(e.cliente)}</b><span>${esc(e.detalle)}</span></div><div class="der"><span class="pill ${c}">${t}</span>${e.estado === "listo" ? '<div><span class="pill ok" style="margin-top:4px">Listo</span></div>' : ""}</div></div>`; }).join("")}</div>`
          : vacio("No tenés encargos pendientes", "Anotalos con «Nuevo encargo» y acá ves cuándo entregarlos.")}</div>
      <div class="card"><div class="card-head"><h2>Por agotarse</h2><button class="ver" data-go="stock">Ver stock</button></div>
        ${agot.length ? `<div class="lista">${agot.slice(0, 6).map(p => `<div class="item"><div class="av">${ico("box", 18)}</div><div class="tx"><b>${esc(p.nombre)}</b><span>${esc(p.categoria)}</span></div><div class="der"><span class="pill ${num(p.stock) <= 0 ? "mal" : "ojo"}">${num(p.stock) <= 0 ? "Agotado" : "Quedan " + cant(p.stock, p.unidad)}</span><div class="acts"><button class="mini oro" data-act="comprar" data-id="${p.id}">Compré más</button></div></div></div>`).join("")}</div>`
          : vacio(st.productos.length ? "Tenés stock de todo" : "Todavía no cargaste productos", st.productos.length ? "" : `<div style="margin-top:10px"><button class="btn sm" data-nuevo="producto">+ Cargar mi primer producto</button></div>`)}</div>
    </div></div>`;
}

function vStock() {
  const ps = activos(), com = delMes(st.compras, st.mes);
  const valCosto = ps.reduce((a, p) => a + Math.max(0, num(p.stock)) * num(p.costo), 0), valPrecio = ps.reduce((a, p) => a + Math.max(0, num(p.stock)) * num(p.precio), 0);
  const cats = ["todas", ...new Set(ps.map(p => p.categoria))];
  if (!cats.includes(st.cat)) st.cat = "todas";
  $("vStock").innerHTML = `<div class="grid">
    <div class="grid g4">
      ${stat("box", "Productos", String(ps.length), `${ps.filter(bajo).length} por agotarse`, "oro")}
      ${stat("wallet", "Tu stock vale", pesos(valCosto), "a lo que te costó")}
      ${stat("tag", "A precio de venta", pesos(valPrecio), valPrecio > valCosto ? `te dejaría ${pesos(valPrecio - valCosto)}` : "cargá los precios")}
      ${stat("up", `Invertiste en ${MESES[Number(st.mes.slice(5)) - 1]}`, pesos(com.reduce((a, c) => a + num(c.monto), 0)), `${com.length} ${com.length === 1 ? "compra" : "compras"}`)}
    </div>
    <div>
      <div class="filtros"><input id="sQ" type="search" placeholder="Buscar producto…" value="${esc(st.q)}" aria-label="Buscar producto">
        <div class="chips" role="group" aria-label="Categoría">${cats.map(c => `<button class="chip" data-cat="${esc(c)}" aria-pressed="${st.cat === c}">${c === "todas" ? "Todas" : esc(c)}</button>`).join("")}</div>
        <button class="btn sm" data-nuevo="producto" style="margin-left:auto">+ Producto</button></div>
      <div class="prods" id="prods"></div>
    </div>
    <div class="card"><div class="card-head"><h2>Compras de ${nombreMes(st.mes)}</h2><button class="btn sm ghost" data-nuevo="compra">+ Anotar compra</button></div>
      ${com.length ? `<div class="lista">${com.map(c => { const p = prod(c.producto_id); return `<div class="item"><div class="av">${ico(p ? "box" : "tag", 18)}</div><div class="tx"><b>${esc(c.concepto || (p && p.nombre) || "Compra")}</b><span>${ddmm(c.fecha)}${c.cantidad && p ? ` · ${cant(c.cantidad, p.unidad)} al stock` : ""}</span></div><div class="der"><b class="num">${pesos(c.monto)}</b><div class="acts"><button class="mini rojo" data-act="borrar-compra" data-id="${c.id}">Borrar</button></div></div></div>`; }).join("")}</div>`
        : vacio("No anotaste compras este mes", "Mercadería, materiales, frascos, mechas… todo lo que pongas para el negocio cuenta como inversión.")}</div>
  </div>`;
  pintarProds();
  $("sQ").addEventListener("input", (e) => { st.q = e.target.value; pintarProds(); });
}
function pintarProds() {
  const q = clave(st.q);
  const ps = activos().filter(p => (st.cat === "todas" || p.categoria === st.cat) && (!q || clave(p.nombre + " " + p.categoria).includes(q)))
    .sort((a, b) => (bajo(b) - bajo(a)) || a.nombre.localeCompare(b.nombre, "es"));
  $("prods").innerHTML = ps.length ? ps.map(p => {
    const s = num(p.stock), est = s <= 0 ? ["mal", "Agotado"] : bajo(p) ? ["ojo", "Poco stock"] : ["ok", "Hay stock"];
    const margen = num(p.costo) > 0 && num(p.precio) > 0 ? Math.round((num(p.precio) / num(p.costo) - 1) * 100) : null;
    return `<div class="card prod"><div class="top"><div><b>${esc(p.nombre)}</b><div class="cat">${esc(p.categoria)}</div></div><span class="pill ${est[0]}">${est[1]}</span></div>
      <div class="cant"><b class="num">${n3.format(s)}</b><span class="muted">${(UNIDADES[p.unidad] || UNIDADES.u)[1]} en stock</span></div>
      <div class="precios"><span>Costo <b class="num">${pesos(p.costo)}</b></span><span>Venta <b class="num">${pesos(p.precio)}</b>${margen !== null ? ` <span class="soft">(+${margen} %)</span>` : ""}</span></div>
      <div class="acts"><button class="mini oro" data-act="comprar" data-id="${p.id}">+ Compré más</button><button class="mini" data-act="vender" data-id="${p.id}">Vender</button><button class="mini" data-act="editar-prod" data-id="${p.id}">Editar</button></div></div>`;
  }).join("") : `<div class="card">${st.productos.length ? vacio("No hay productos con ese filtro") : vacio("Todavía no cargaste productos", `Cargá lo que tenés para vender: velas, sahumerios, mazos de tarot, accesorios…<div style="margin-top:12px"><button class="btn sm" data-nuevo="producto">+ Cargar mi primer producto</button></div>`)}</div>`;
}

function vVentas() {
  const ven = delMes(st.ventas, st.mes).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)) || String(b.creado).localeCompare(String(a.creado)));
  const tot = ven.reduce((a, v) => a + num(v.total), 0), deb = ven.reduce((a, v) => a + saldo(v), 0);
  const ganancia = tot - ven.reduce((a, v) => a + costoVenta(v), 0);
  $("vVentas").innerHTML = `<div class="grid">
    <div class="grid g4">
      ${stat("bag", "Vendiste", pesos(tot), `${ven.length} ${ven.length === 1 ? "venta" : "ventas"}`, "oro")}
      ${stat("wallet", "Ya cobraste", pesos(tot - deb), "de estas ventas")}
      ${stat("coins", "Falta cobrar", `<span class="${deb ? "neg" : ""}">${pesos(deb)}</span>`, "de ventas de este mes")}
      ${stat("up", "Ganancia", pesos(ganancia), "lo vendido menos lo que te costó")}
    </div>
    <div class="card"><div class="card-head"><h2>Ventas de ${nombreMes(st.mes)}</h2><button class="btn sm" data-nuevo="venta">+ Nueva venta</button></div>
      ${ven.length ? `<div class="lista">${ven.map(v => { const s = saldo(v); return `<div class="item"><div class="av">${esc(iniciales(v.cliente || "·"))}</div>
        <div class="tx"><b>${esc(v.cliente || "Venta sin nombre")}</b><span>${ddmm(v.fecha)} · ${esc(itemsTxt(v))}${v.encargo_id ? " · encargo" : ""}</span></div>
        <div class="der"><b class="num">${pesos(v.total)}</b>${s > 0 ? `<span class="pill mal">Debe ${pesos(s)}</span>` : '<span class="pill ok">Pagada</span>'}
          <div class="acts">${s > 0 ? `<button class="mini oro" data-act="cobrar-venta" data-id="${v.id}">Me pagó</button>` : ""}<button class="mini rojo" data-act="borrar-venta" data-id="${v.id}">Borrar</button></div></div></div>`; }).join("")}</div>`
        : vacio("No hay ventas en este mes", "Anotá cada venta y el stock se descuenta solo.")}</div></div>`;
}

function vDeben() {
  const deu = deudores(), tot = deu.reduce((a, p) => a + p.total, 0);
  $("vDeben").innerHTML = `<div class="grid">
    <div class="grid g2">${stat("coins", "Te deben en total", `<span class="${tot ? "neg" : ""}">${pesos(tot)}</span>`, deu.length ? `${deu.length} ${deu.length === 1 ? "persona" : "personas"}` : "nadie, ¡bien!", "oro")}
      ${stat("wallet", "Cobraste este mes de deudas viejas", pesos(st.cobros.filter(c => mesDe(c.fecha) === mesDe(hoy())).reduce((a, c) => a + num(c.monto), 0)), "pagos que llegaron después")}</div>
    <div class="card"><div class="card-head"><h2>Quién te debe</h2></div>
      ${deu.length ? `<div class="lista">${deu.map(p => `<div class="item persona" style="flex-wrap:wrap"><div class="av">${esc(iniciales(p.nombre))}</div>
        <div class="tx"><b>${esc(p.nombre)}</b><span>${p.ventas.length} ${p.ventas.length === 1 ? "compra" : "compras"} sin pagar · la primera del ${ddmm(p.ventas[0].fecha)}</span></div>
        <div class="der"><b class="num neg">${pesos(p.total)}</b><div class="acts"><button class="mini oro" data-act="cobrar-persona" data-id="${esc(p.key)}">Me pagó</button></div></div>
        <div class="sub-ventas" style="flex-basis:100%">${p.ventas.map(v => `<div><span>${ddmm(v.fecha)} · ${esc(itemsTxt(v))}</span><span class="num">${pesos(saldo(v))}${cobradoDe(v.id) + num(v.pagado) > 0 ? ` <span class="soft">(de ${pesos(v.total)})</span>` : ""}</span></div>`).join("")}</div></div>`).join("")}</div>`
        : vacio("Nadie te debe nada", "Cuando anotes una venta como «Me lo debe» o «Pagó una parte», la persona aparece acá.")}</div></div>`;
}

function vEncargos() {
  const filtros = { activos: ["Para hacer y listos", e => e.estado === "pendiente" || e.estado === "listo"], entregados: ["Entregados", e => e.estado === "entregado"] };
  const lista = st.encargos.filter(filtros[st.encF][1]).sort(st.encF === "activos" ? ordenEnc : (a, b) => ordenEnc(b, a));
  const act = encActivos(), sena = act.reduce((a, e) => a + num(e.sena), 0), falta = act.reduce((a, e) => a + Math.max(0, num(e.precio) - num(e.sena)), 0);
  $("vEncargos").innerHTML = `<div class="grid">
    <div class="grid g4">
      ${stat("cal", "Para hacer", String(st.encargos.filter(e => e.estado === "pendiente").length), "encargos pendientes", "oro")}
      ${stat("star", "Listos para entregar", String(st.encargos.filter(e => e.estado === "listo").length), "esperando que los retiren")}
      ${stat("wallet", "Señas cobradas", pesos(sena), "de encargos sin entregar")}
      ${stat("coins", "Falta cobrar al entregar", pesos(falta), "precio menos seña")}
    </div>
    <div class="filtros"><div class="seg" role="group" aria-label="Qué encargos ver">${Object.entries(filtros).map(([k, [t]]) => `<button data-encf="${k}" aria-pressed="${st.encF === k}">${t}</button>`).join("")}</div>
      <button class="btn sm" data-nuevo="encargo" style="margin-left:auto">+ Nuevo encargo</button></div>
    ${lista.length ? `<div class="prods">${lista.map(e => {
      const [t, c] = cuandoTxt(e.fecha_entrega), falta = Math.max(0, num(e.precio) - num(e.sena));
      const tel = String(e.telefono || "").replace(/\D/g, "");
      const est = e.estado === "listo" ? '<span class="pill ok">Listo</span>' : e.estado === "entregado" ? '<span class="pill neu">Entregado</span>' : '<span class="pill oro">Para hacer</span>';
      return `<div class="card enc"><div class="top"><div><b>${esc(e.cliente)}</b>${tel ? `<div class="cat"><a href="https://wa.me/${tel}" target="_blank" rel="noopener" style="color:var(--oro-osc);font-weight:700">WhatsApp ${esc(e.telefono)}</a></div>` : ""}</div>
        <div style="text-align:right">${est}${e.estado !== "entregado" ? `<div style="margin-top:4px"><span class="pill ${c}">${t}</span></div>` : ""}</div></div>
        <div class="det">${esc(e.detalle)}</div>
        <div class="montos"><span>Precio <b class="num">${pesos(e.precio)}</b></span><span>Seña <b class="num">${pesos(e.sena)}</b></span>${e.estado !== "entregado" ? `<span>Falta <b class="num">${pesos(falta)}</b></span>` : ""}</div>
        <div class="acts" style="justify-content:flex-start">${e.estado === "pendiente" ? `<button class="mini" data-act="enc-listo" data-id="${e.id}">Ya está listo</button>` : ""}
          ${e.estado !== "entregado" ? `<button class="mini oro" data-act="enc-entregar" data-id="${e.id}">Entregar</button><button class="mini" data-act="enc-editar" data-id="${e.id}">Editar</button>` : ""}
          <button class="mini rojo" data-act="enc-borrar" data-id="${e.id}">Borrar</button></div></div>`; }).join("")}</div>`
      : `<div class="card">${vacio(st.encF === "activos" ? "No tenés encargos pendientes" : "Todavía no entregaste encargos", st.encF === "activos" ? "Anotá quién te pidió qué, para cuándo y cuánto te dejó de seña." : "")}</div>`}
  </div>`;
}

// ---------- hoja (formularios) ----------
function abrir(titulo, html, alMontar) {
  $("sheetT").textContent = titulo; $("sheetBody").innerHTML = html; $("sheet").hidden = false; $("sheetBg").hidden = false;
  if (alMontar) alMontar();
  const f = $("sheetBody").querySelector("input:not([type=hidden]):not([type=checkbox]),select,textarea"); if (f && window.matchMedia("(min-width:861px)").matches) f.focus();
}
function cerrar() { $("sheet").hidden = true; $("sheetBg").hidden = true; $("sheetBody").innerHTML = ""; }
$("sheetX").onclick = cerrar; $("sheetBg").onclick = cerrar;
document.addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("sheet").hidden) cerrar(); });
function confirmar(texto, boton = "Sí, borrar") {
  return new Promise((ok) => {
    abrir("¿Seguro?", `<p style="margin:0 0 16px">${texto}</p><div class="f2"><button class="btn ghost" id="cNo">Cancelar</button><button class="btn peligro" id="cSi">${esc(boton)}</button></div>`);
    $("cNo").onclick = () => { cerrar(); ok(false); }; $("cSi").onclick = () => { cerrar(); ok(true); };
  });
}
async function guardando(btn, fn) {
  btn.disabled = true;
  try { await fn(); } catch (e) { console.error(e); toast("No se pudo guardar. Revisá la conexión y probá de nuevo."); btn.disabled = false; return false; }
  return true;
}
const opcMetodos = (sel) => METODOS.map(m => `<option ${m === sel ? "selected" : ""}>${m}</option>`).join("");
const datalistClientes = () => `<datalist id="dlCli">${clientesConocidos().map(c => `<option value="${esc(c)}"></option>`).join("")}</datalist>`;

function menuNuevo() {
  const op = [["venta", "bag", "Nueva venta", "Descuenta del stock; si no te pagan, queda en «Me deben»"], ["compra", "wallet", "Anotar una compra", "Mercadería o materiales: suma a lo invertido"],
    ["encargo", "cal", "Nuevo encargo", "Quién, qué, para cuándo y la seña"], ["producto", "box", "Nuevo producto", "Algo nuevo para tu stock"]];
  abrir("¿Qué querés anotar?", `<div class="menu">${op.map(([k, i, t, s]) => `<button data-nuevo="${k}"><span class="ic">${ico(i, 20)}</span><span><b>${t}</b><span>${s}</span></span></button>`).join("")}</div>`);
}

// Venta: uno o varios productos (o algo que no está en el stock), y cuánto pagó.
function formVenta(pre = {}) {
  const ps = activos().sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  const opcProd = (sel) => `<option value="">Elegí un producto…</option>${ps.map(p => `<option value="${p.id}" ${p.id === sel ? "selected" : ""}>${esc(p.nombre)} (quedan ${n3.format(num(p.stock))})</option>`).join("")}<option value="__otro">Otra cosa (no está en el stock)</option>`;
  const linea = (pid) => { const p = prod(pid); return `<div class="renglon"><label>Producto<select class="lP">${opcProd(pid)}</select></label>
    <label>Cant.<input class="lC" type="number" inputmode="decimal" step="any" min="0" value="1"></label>
    <label>Precio c/u<input class="lPr" type="number" inputmode="decimal" step="any" min="0" value="${p ? num(p.precio) : ""}" placeholder="0"></label>
    <button type="button" class="quitar" aria-label="Quitar">×</button>
    <label class="otro" hidden>¿Qué vendiste?<input class="lN" maxlength="80" placeholder="Ej.: Lectura de tarot"></label></div>`; };
  abrir("Nueva venta", `<form id="fV" autocomplete="off">
    <label>Cliente<input id="vCli" list="dlCli" maxlength="80" placeholder="Nombre (si te pagó todo, es opcional)" value="${esc(pre.cliente || "")}"></label>${datalistClientes()}
    <div id="vLineas" style="display:grid;gap:10px">${linea(pre.pid || (ps.length ? "" : "__otro"))}</div>
    <button type="button" class="add-line" id="vAdd">+ Agregar otro producto</button>
    <div class="total"><span>Total</span><b class="num" id="vTot">$ 0</b></div>
    <div class="seg ancho" id="vPago" role="group" aria-label="Cuánto pagó"><button type="button" data-p="todo" aria-pressed="true">Pagó todo</button><button type="button" data-p="parte" aria-pressed="false">Pagó una parte</button><button type="button" data-p="nada" aria-pressed="false">Me lo debe</button></div>
    <label id="vParteL" hidden>¿Cuánto te pagó?<input id="vParte" type="number" inputmode="decimal" step="any" min="0"></label>
    <div class="f2"><label>Fecha<input id="vFecha" type="date" value="${hoy()}" required></label><label>Cómo pagó<select id="vMet">${opcMetodos("Efectivo")}</select></label></div>
    <div class="hint" id="vHint"></div>
    <button class="btn" type="submit" id="vOk">Guardar venta</button></form>`, () => {
    let pago = "todo";
    const lineas = () => [...$("vLineas").querySelectorAll(".renglon")];
    const leer = () => lineas().map(r => { const pid = r.querySelector(".lP").value, p = prod(pid); return { r, pid, p, otro: pid === "__otro", nombre: pid === "__otro" ? r.querySelector(".lN").value.trim() : (p ? p.nombre : ""), cantidad: num(r.querySelector(".lC").value), precio: num(r.querySelector(".lPr").value) }; });
    const total = () => r2(leer().reduce((a, l) => a + l.cantidad * l.precio, 0));
    const recalc = () => {
      $("vTot").textContent = pesos(total());
      const falta = leer().filter(l => l.p && l.cantidad > num(l.p.stock));
      $("vHint").textContent = falta.length ? `Ojo: de ${falta.map(l => l.p.nombre).join(", ")} te quedan menos de lo que estás vendiendo. Igual se puede guardar.` : "";
    };
    const enlazar = (r) => {
      const sel = r.querySelector(".lP");
      const mostrarOtro = () => { r.querySelector(".otro").hidden = sel.value !== "__otro"; };
      sel.addEventListener("change", () => { const p = prod(sel.value); if (p) r.querySelector(".lPr").value = num(p.precio); mostrarOtro(); recalc(); });
      r.querySelectorAll("input").forEach(i => i.addEventListener("input", recalc));
      r.querySelector(".quitar").onclick = () => { if (lineas().length > 1) { r.remove(); recalc(); } };
      mostrarOtro();
    };
    lineas().forEach(enlazar);
    $("vAdd").onclick = () => { $("vLineas").insertAdjacentHTML("beforeend", linea("")); enlazar(lineas().at(-1)); };
    $("vPago").querySelectorAll("button").forEach(b => b.onclick = () => { pago = b.dataset.p; $("vPago").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("vParteL").hidden = pago !== "parte"; $("vMet").disabled = pago === "nada"; });
    recalc();
    $("fV").onsubmit = async (e) => {
      e.preventDefault();
      const ls_ = leer().filter(l => l.cantidad > 0 && (l.p || (l.otro && l.nombre)));
      if (!ls_.length) { $("vHint").textContent = "Elegí al menos un producto (o escribí qué vendiste) con su cantidad."; return; }
      const tot = r2(ls_.reduce((a, l) => a + l.cantidad * l.precio, 0));
      const pagado = pago === "todo" ? tot : pago === "nada" ? 0 : Math.min(tot, num($("vParte").value));
      const cliente = $("vCli").value.trim();
      if (pagado < tot && !cliente) { $("vHint").textContent = "Poné el nombre de quien te debe, así aparece en «Me deben»."; $("vCli").focus(); return; }
      const items = ls_.map(l => ({ producto_id: l.p ? l.p.id : null, nombre: l.nombre, cantidad: l.cantidad, precio: l.precio, costo: l.p ? num(l.p.costo) : 0 }));
      const ok = await guardando($("vOk"), async () => {
        await ins("ventas", { fecha: $("vFecha").value || hoy(), cliente: cliente || null, items, total: tot, pagado: r2(pagado), metodo: pago === "nada" ? null : $("vMet").value });
        for (const it of items) await moverStock(it.producto_id, -it.cantidad);
      });
      if (!ok) return;
      cerrar(); toast(pagado < tot ? `Venta guardada · ${cliente} te debe ${pesos(tot - pagado)}` : "Venta guardada"); await cargar();
    };
  });
}

// Compra: mercadería que suma al stock (y puede actualizar el costo) o materiales sueltos. Todo suma a lo invertido.
function formCompra(pid) {
  const ps = activos().sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  let modo = ps.length ? "prod" : "otro";
  abrir("Anotar una compra", `<form id="fC" autocomplete="off">
    <div class="seg ancho" id="cModo" role="group" aria-label="Qué compraste"><button type="button" data-m="prod" aria-pressed="${modo === "prod"}" ${ps.length ? "" : "disabled"}>Algo que vendo</button><button type="button" data-m="otro" aria-pressed="${modo === "otro"}">Materiales u otra cosa</button></div>
    <div id="cProd" ${modo === "prod" ? "" : "hidden"} style="display:grid;gap:12px">
      <label>Producto<select id="cP">${ps.map(p => `<option value="${p.id}" ${p.id === pid ? "selected" : ""}>${esc(p.nombre)} (tenés ${n3.format(num(p.stock))})</option>`).join("")}</select></label>
      <label>¿Cuántos compraste?<input id="cCant" type="number" inputmode="decimal" step="any" min="0" placeholder="0"></label></div>
    <label id="cOtroL" ${modo === "otro" ? "" : "hidden"}>¿Qué compraste?<input id="cCon" maxlength="80" placeholder="Ej.: Cera de soja, mechas, frascos"></label>
    <label>¿Cuánto pagaste en total?<input id="cMonto" class="num" type="number" inputmode="decimal" step="any" min="0" placeholder="0" required></label>
    <label class="chk" id="cCostoL" ${modo === "prod" ? "" : "hidden"}><input type="checkbox" id="cCosto" checked><span id="cCostoTx">Actualizar lo que te cuesta cada uno</span></label>
    <label>Fecha<input id="cFecha" type="date" value="${hoy()}" required></label>
    <div class="hint" id="cHint"></div>
    <button class="btn" type="submit" id="cOk">Guardar compra</button></form>`, () => {
    const pinta = () => {
      $("cModo").querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b.dataset.m === modo));
      $("cProd").hidden = modo !== "prod"; $("cOtroL").hidden = modo !== "otro"; $("cCostoL").hidden = modo !== "prod";
      const q = num($("cCant").value), m = num($("cMonto").value), p = prod($("cP").value);
      $("cCostoTx").textContent = q > 0 && m > 0 ? `Actualizar el costo a ${pesos(m / q)} cada uno${p && num(p.costo) ? ` (antes ${pesos(p.costo)})` : ""}` : "Actualizar lo que te cuesta cada uno";
    };
    $("cModo").querySelectorAll("button").forEach(b => b.onclick = () => { modo = b.dataset.m; pinta(); });
    ["cCant", "cMonto"].forEach(id => $(id).addEventListener("input", pinta)); $("cP") && $("cP").addEventListener("change", pinta);
    pinta();
    $("fC").onsubmit = async (e) => {
      e.preventDefault();
      const monto = num($("cMonto").value), q = num($("cCant").value), p = modo === "prod" ? prod($("cP").value) : null;
      if (modo === "prod" && (!p || q <= 0)) { $("cHint").textContent = "Decime cuántos compraste."; return; }
      if (modo === "otro" && !$("cCon").value.trim()) { $("cHint").textContent = "Escribí qué compraste."; return; }
      const ok = await guardando($("cOk"), async () => {
        await ins("compras", { fecha: $("cFecha").value || hoy(), producto_id: p ? p.id : null, cantidad: p ? q : null, monto: r2(monto), concepto: p ? p.nombre : $("cCon").value.trim() });
        if (p) { await moverStock(p.id, q); if ($("cCosto").checked && monto > 0) await upd("productos", p.id, { costo: r2(monto / q) }); }
      });
      if (!ok) return;
      cerrar(); toast(p ? `Compra guardada · +${cant(q, p.unidad)} de ${p.nombre}` : "Compra guardada"); await cargar();
    };
  });
}

function formProducto(p) {
  const nuevo = !p; p = p || { unidad: "u", minimo: 2, categoria: "" };
  abrir(nuevo ? "Nuevo producto" : "Editar producto", `<form id="fP" autocomplete="off">
    <label>Nombre<input id="pN" maxlength="120" required placeholder="Ej.: Vela de soja lavanda" value="${esc(p.nombre || "")}"></label>
    <div class="f2"><label>Categoría<input id="pCat" list="dlCat" maxlength="40" placeholder="Velas, sahumerios…" value="${esc(p.categoria || "")}"></label>
      <label>Se cuenta en<select id="pU">${Object.entries(UNIDADES).map(([k, [t]]) => `<option value="${k}" ${k === p.unidad ? "selected" : ""}>${t}</option>`).join("")}</select></label></div>
    <datalist id="dlCat">${categorias().map(c => `<option value="${esc(c)}"></option>`).join("")}</datalist>
    <div class="f2"><label>Te cuesta (cada uno)<input id="pCo" type="number" inputmode="decimal" step="any" min="0" placeholder="0" value="${nuevo ? "" : num(p.costo)}"></label>
      <label>Lo vendés a<input id="pPr" type="number" inputmode="decimal" step="any" min="0" placeholder="0" value="${nuevo ? "" : num(p.precio)}"></label></div>
    <div class="f2"><label>${nuevo ? "¿Cuántos tenés ahora?" : "Cuántos tenés (corregir)"}<input id="pS" type="number" inputmode="decimal" step="any" placeholder="0" value="${nuevo ? "" : num(p.stock)}"></label>
      <label>Avisarme cuando queden<input id="pM" type="number" inputmode="decimal" step="any" min="0" value="${num(p.minimo)}"></label></div>
    ${nuevo ? '<label class="chk" id="pInvL" hidden><input type="checkbox" id="pInv" checked><span id="pInvTx"></span></label>' : ""}
    <div class="hint" id="pHint"></div>
    <button class="btn" type="submit" id="pOk">${nuevo ? "Guardar producto" : "Guardar cambios"}</button>
    ${nuevo ? "" : '<button class="btn peligro" type="button" id="pDel">Borrar producto</button>'}</form>`, () => {
    const pinta = () => { if (!nuevo) return; const s = num($("pS").value), c = num($("pCo").value); $("pInvL").hidden = !(s > 0 && c > 0); $("pInvTx").textContent = `Sumar lo que ya tenés a lo invertido (${pesos(s * c)})`; };
    ["pS", "pCo"].forEach(id => $(id).addEventListener("input", pinta)); pinta();
    $("fP").onsubmit = async (e) => {
      e.preventDefault();
      const fila = { nombre: $("pN").value.trim(), categoria: $("pCat").value.trim() || "Otros", unidad: $("pU").value, costo: r2(num($("pCo").value)), precio: r2(num($("pPr").value)), stock: num($("pS").value), minimo: num($("pM").value) };
      if (!fila.nombre) { $("pHint").textContent = "Poné el nombre del producto."; return; }
      const ok = await guardando($("pOk"), async () => {
        if (nuevo) {
          const x = await ins("productos", fila);
          if (fila.stock > 0 && fila.costo > 0 && $("pInv").checked) await ins("compras", { fecha: hoy(), producto_id: x.id, cantidad: fila.stock, monto: r2(fila.stock * fila.costo), concepto: `${fila.nombre} (lo que ya tenías)` });
        } else await upd("productos", p.id, fila);
      });
      if (!ok) return;
      cerrar(); toast(nuevo ? "Producto guardado" : "Cambios guardados"); await cargar();
    };
    if (!nuevo) $("pDel").onclick = async () => {
      if (!(await confirmar(`¿Borrar <b>${esc(p.nombre)}</b> del stock? Las ventas y compras que ya anotaste quedan como están.`))) { formProducto(p); return; }
      try { await del("productos", p.id); toast("Producto borrado"); } catch { toast("No se pudo borrar."); }
      await cargar();
    };
  });
}

function formEncargo(en) {
  const nuevo = !en; en = en || {};
  abrir(nuevo ? "Nuevo encargo" : "Editar encargo", `<form id="fE" autocomplete="off">
    <div class="f2"><label>¿Quién lo pidió?<input id="eCli" list="dlCli" maxlength="120" required value="${esc(en.cliente || "")}"></label>
      <label>Teléfono (opcional)<input id="eTel" type="tel" inputmode="tel" maxlength="30" placeholder="Para escribirle por WhatsApp" value="${esc(en.telefono || "")}"></label></div>${datalistClientes()}
    <label>¿Qué te pidió?<textarea id="eDet" maxlength="500" required placeholder="Ej.: 3 velas de miel con cuarzo rosa, envueltas para regalo">${esc(en.detalle || "")}</textarea></label>
    <label>¿Para cuándo?<input id="eF" type="date" value="${esc(en.fecha_entrega || "")}"></label>
    <div class="f2"><label>Precio total<input id="eP" type="number" inputmode="decimal" step="any" min="0" placeholder="0" value="${nuevo ? "" : num(en.precio)}"></label>
      <label>Te dejó de seña<input id="eS" type="number" inputmode="decimal" step="any" min="0" placeholder="0" value="${nuevo ? "" : num(en.sena)}"></label></div>
    <div class="hint" id="eHint"></div>
    <button class="btn" type="submit" id="eOk">${nuevo ? "Guardar encargo" : "Guardar cambios"}</button></form>`, () => {
    $("fE").onsubmit = async (e) => {
      e.preventDefault();
      const fila = { cliente: $("eCli").value.trim(), telefono: $("eTel").value.trim() || null, detalle: $("eDet").value.trim(), fecha_entrega: $("eF").value || null, precio: r2(num($("eP").value)), sena: r2(num($("eS").value)) };
      if (!fila.cliente || !fila.detalle) { $("eHint").textContent = "Completá quién lo pidió y qué te pidió."; return; }
      if (fila.sena > fila.precio && fila.precio > 0) { $("eHint").textContent = "La seña no puede ser más que el precio."; return; }
      const ok = await guardando($("eOk"), () => nuevo ? ins("encargos", fila) : upd("encargos", en.id, fila));
      if (!ok) return;
      cerrar(); toast(nuevo ? "Encargo guardado" : "Cambios guardados"); await cargar();
    };
  });
}

// Entregar un encargo = pasa a ventas (con la seña como parte de lo pagado). Si salió del stock, se descuenta.
function formEntregar(en) {
  const falta = Math.max(0, r2(num(en.precio) - num(en.sena)));
  const ps = activos().sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
  abrir("Entregar encargo", `<form id="fEn" autocomplete="off">
    <p style="margin:0"><b>${esc(en.cliente)}</b> · ${esc(en.detalle)}</p>
    <div class="total"><span>Precio ${pesos(en.precio)} · seña ${pesos(en.sena)}</span><b class="num">Falta ${pesos(falta)}</b></div>
    ${falta > 0 ? `<div class="seg ancho" id="enPago" role="group" aria-label="¿Te pagó lo que faltaba?"><button type="button" data-p="todo" aria-pressed="true">Me pagó lo que faltaba</button><button type="button" data-p="parte" aria-pressed="false">Una parte</button><button type="button" data-p="nada" aria-pressed="false">Me lo debe</button></div>
    <label id="enParteL" hidden>¿Cuánto te pagó ahora?<input id="enParte" type="number" inputmode="decimal" step="any" min="0"></label>` : ""}
    ${ps.length ? `<div class="f2"><label>¿Salió de tu stock? (opcional)<select id="enP"><option value="">No, lo hice aparte</option>${ps.map(p => `<option value="${p.id}">${esc(p.nombre)}</option>`).join("")}</select></label>
      <label>¿Cuántos?<input id="enQ" type="number" inputmode="decimal" step="any" min="0" value="1"></label></div>` : ""}
    <div class="f2"><label>Fecha<input id="enF" type="date" value="${hoy()}" required></label><label>Cómo pagó<select id="enM">${opcMetodos("Efectivo")}</select></label></div>
    <button class="btn" type="submit" id="enOk">Marcar como entregado</button></form>`, () => {
    let pago = "todo";
    if ($("enPago")) $("enPago").querySelectorAll("button").forEach(b => b.onclick = () => { pago = b.dataset.p; $("enPago").querySelectorAll("button").forEach(x => x.setAttribute("aria-pressed", x === b)); $("enParteL").hidden = pago !== "parte"; });
    $("fEn").onsubmit = async (e) => {
      e.preventDefault();
      const extra = falta <= 0 ? 0 : pago === "todo" ? falta : pago === "nada" ? 0 : Math.min(falta, num($("enParte").value));
      const p = $("enP") ? prod($("enP").value) : null, q = p ? Math.max(1, num($("enQ").value)) : 1;
      const item = { producto_id: p ? p.id : null, nombre: p ? p.nombre : en.detalle.slice(0, 80), cantidad: q, precio: r2(num(en.precio) / q), costo: p ? num(p.costo) : 0 };
      const ok = await guardando($("enOk"), async () => {
        const v = await ins("ventas", { fecha: $("enF").value || hoy(), cliente: en.cliente, items: [item], total: r2(num(en.precio)), pagado: r2(Math.min(num(en.precio), num(en.sena) + extra)), metodo: $("enM").value, encargo_id: en.id });
        await upd("encargos", en.id, { estado: "entregado", venta_id: v.id });
        if (p) await moverStock(p.id, -q);
      });
      if (!ok) return;
      const debe = falta - extra; cerrar(); toast(debe > 0 ? `Entregado · ${en.cliente} te debe ${pesos(debe)}` : "Entregado y cobrado"); await cargar();
    };
  });
}

// «Me pagó»: el pago se aplica a sus compras más viejas primero. Sirve para pagos parciales.
function formCobro(nombre, ventas) {
  const debe = r2(ventas.reduce((a, v) => a + saldo(v), 0));
  abrir("Me pagó", `<form id="fCo" autocomplete="off">
    <p style="margin:0"><b>${esc(nombre)}</b> te debe <b class="num">${pesos(debe)}</b>.</p>
    <label>¿Cuánto te pagó?<input id="coM" class="num" type="number" inputmode="decimal" step="any" min="0" value="${debe}" required></label>
    <div class="f2"><label>Fecha<input id="coF" type="date" value="${hoy()}" required></label><label>Cómo pagó<select id="coMet">${opcMetodos("Efectivo")}</select></label></div>
    <div class="hint" id="coHint">Si te pagó una parte, poné solo lo que te dio: el resto sigue en «Me deben».</div>
    <button class="btn" type="submit" id="coOk">Guardar pago</button></form>`, () => {
    $("fCo").onsubmit = async (e) => {
      e.preventDefault();
      let resto = Math.min(debe, r2(num($("coM").value)));
      if (resto <= 0) { $("coHint").textContent = "Poné cuánto te pagó."; return; }
      const pagado = resto;
      const ok = await guardando($("coOk"), async () => {
        for (const v of [...ventas].sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)))) {
          const m = Math.min(resto, saldo(v)); if (m <= 0) continue;
          await ins("cobros", { venta_id: v.id, fecha: $("coF").value || hoy(), monto: r2(m), metodo: $("coMet").value }); resto = r2(resto - m); if (resto <= 0) break;
        }
      });
      if (!ok) return;
      cerrar(); toast(debe - pagado > 0 ? `Anotado · todavía te debe ${pesos(debe - pagado)}` : `Anotado · ${nombre} ya no te debe nada`); await cargar();
    };
  });
}

// ---------- clics ----------
document.addEventListener("click", async (e) => {
  const b = e.target.closest("button,a"); if (!b) return;
  const d = b.dataset;
  if (d.go) { st.vista = d.go; ls.set("mdc-vista", st.vista); render(); window.scrollTo({ top: 0, behavior: "smooth" }); return; }
  if (d.nuevo) { ({ venta: () => formVenta(), compra: () => formCompra(), encargo: () => formEncargo(), producto: () => formProducto() })[d.nuevo](); return; }
  if (d.cat !== undefined && b.classList.contains("chip")) { st.cat = d.cat; document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c.dataset.cat === st.cat)); pintarProds(); return; }
  if (d.encf) { st.encF = d.encf; vEncargos(); return; }
  if (!d.act) return;
  const id = d.id;
  try {
    switch (d.act) {
      case "comprar": formCompra(id); break;
      case "vender": formVenta({ pid: id }); break;
      case "editar-prod": formProducto(prod(id)); break;
      case "cobrar-venta": { const v = st.ventas.find(x => x.id === id); formCobro(v.cliente || "Esta venta", [v]); break; }
      case "cobrar-persona": { const p = deudores().find(x => x.key === id); if (p) formCobro(p.nombre, p.ventas); break; }
      case "borrar-venta": {
        const v = st.ventas.find(x => x.id === id);
        if (!(await confirmar(`¿Borrar la venta${v.cliente ? " a <b>" + esc(v.cliente) + "</b>" : ""} de ${pesos(v.total)}? Lo vendido vuelve al stock y se borran sus pagos.`))) return;
        for (const it of v.items || []) await moverStock(it.producto_id, num(it.cantidad));
        if (v.encargo_id) await upd("encargos", v.encargo_id, { estado: "listo", venta_id: null }).catch(() => {});
        await del("ventas", v.id); toast("Venta borrada"); await cargar(); break;
      }
      case "borrar-compra": {
        const c = st.compras.find(x => x.id === id), p = prod(c.producto_id);
        if (!(await confirmar(`¿Borrar la compra de ${pesos(c.monto)}?${p && c.cantidad ? ` Se descuentan ${cant(c.cantidad, p.unidad)} de ${esc(p.nombre)}.` : ""}`))) return;
        if (p && c.cantidad) await moverStock(p.id, -num(c.cantidad));
        await del("compras", c.id); toast("Compra borrada"); await cargar(); break;
      }
      case "enc-listo": await upd("encargos", id, { estado: "listo" }); toast("¡Listo para entregar!"); await cargar(); break;
      case "enc-entregar": formEntregar(st.encargos.find(x => x.id === id)); break;
      case "enc-editar": formEncargo(st.encargos.find(x => x.id === id)); break;
      case "enc-borrar": {
        const en = st.encargos.find(x => x.id === id);
        if (!(await confirmar(`¿Borrar el encargo de <b>${esc(en.cliente)}</b>?${en.venta_id ? " La venta que generó queda anotada." : ""}`))) return;
        await del("encargos", id); toast("Encargo borrado"); await cargar(); break;
      }
    }
  } catch (err) { console.error(err); toast("No se pudo guardar. Revisá la conexión y probá de nuevo."); }
});
$("fab").onclick = menuNuevo;

// ---------- app instalable: se actualiza sola ----------
if ("serviceWorker" in navigator) {
  const habia = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("sw.js", { updateViaCache: "none" }).then(reg => {
    window.addEventListener("focus", () => reg.update().catch(() => {}));
    setInterval(() => reg.update().catch(() => {}), 10 * 60 * 1000);
  }).catch(() => {});
  let recargando = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (habia && !recargando && $("sheet").hidden) { recargando = true; location.reload(); } });
}

// ---------- modo de ejemplo (#demo): datos inventados en memoria, nada se guarda ----------
function demo() {
  st.demo = true; st.user = { email: "ejemplo" }; $("vLogin").hidden = true; $("vApp").hidden = false; $("whoMail").textContent = "DATOS DE EJEMPLO";
  const v = location.hash.split("/")[1]; if (VISTAS.some(x => x[0] === v)) st.vista = v;
  const f = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return isoD(d); };
  const P = [["Vela de soja lavanda", "Velas", 2200, 5500, 14], ["Vela de miel con cuarzo", "Velas", 3800, 9000, 3], ["Sahumerio de palo santo (caja)", "Sahumerios", 1500, 3500, 22],
    ["Sahumerio de mirra (caja)", "Sahumerios", 1400, 3200, 0], ["Mazo Rider-Waite", "Tarot y oráculos", 18000, 32000, 4], ["Oráculo de la Luna", "Tarot y oráculos", 15000, 27000, 1],
    ["Pulsera de ojo turco", "Accesorios", 1200, 3800, 18], ["Atrapasueños mediano", "Hecho a mano", 4500, 12000, 6]];
  st.productos = P.map(([nombre, categoria, costo, precio, stock], i) => ({ id: "p" + i, nombre, categoria, unidad: "u", costo, precio, stock, minimo: 2, activo: true }));
  st.compras = [{ id: "c1", fecha: f(-20), producto_id: "p0", cantidad: 20, monto: 44000, concepto: "Vela de soja lavanda" }, { id: "c2", fecha: f(-12), producto_id: null, cantidad: null, monto: 23500, concepto: "Cera de soja 5 kg y mechas" },
    { id: "c3", fecha: f(-6), producto_id: "p4", cantidad: 3, monto: 54000, concepto: "Mazo Rider-Waite" }, { id: "c4", fecha: f(-35), producto_id: "p2", cantidad: 30, monto: 45000, concepto: "Sahumerio de palo santo (caja)" }];
  const it = (i, q) => ({ producto_id: "p" + i, nombre: P[i][0], cantidad: q, precio: P[i][3], costo: P[i][2] });
  const V = [[-1, "Carla Gómez", [it(0, 2), it(2, 1)], "todo"], [-2, "Sofía", [it(4, 1)], "parte", 20000], [-3, null, [it(6, 3)], "todo"], [-5, "Marcela R.", [it(1, 1), it(7, 1)], "nada"],
    [-8, "Lucía", [it(5, 1)], "todo"], [-9, "Carla Gómez", [{ producto_id: null, nombre: "Lectura de tarot", cantidad: 1, precio: 15000, costo: 0 }], "nada"], [-15, "Ana", [it(0, 3)], "todo"], [-33, "Marcela R.", [it(2, 2)], "nada"]];
  st.ventas = V.map(([k, cliente, items, p, parte], i) => { const total = items.reduce((a, x) => a + x.cantidad * x.precio, 0); return { id: "v" + i, fecha: f(k), cliente, items, total, pagado: p === "todo" ? total : p === "nada" ? 0 : parte, metodo: "Efectivo", creado: f(k) }; });
  st.cobros = [{ id: "k1", venta_id: "v7", fecha: f(-4), monto: 3000, metodo: "Transferencia" }];
  st.encargos = [{ id: "e1", cliente: "Romina", telefono: "+54 9 11 5555-1234", detalle: "3 velas de miel con cuarzo rosa, envueltas para regalo", fecha_entrega: f(2), precio: 27000, sena: 10000, estado: "pendiente" },
    { id: "e2", cliente: "Vale", telefono: "", detalle: "Atrapasueños grande con plumas blancas", fecha_entrega: f(0), precio: 18000, sena: 5000, estado: "listo" },
    { id: "e3", cliente: "Gaby", telefono: "", detalle: "Kit de limpieza energética: sahumerios + vela blanca + sal", fecha_entrega: f(6), precio: 14000, sena: 0, estado: "pendiente" },
    { id: "e4", cliente: "Mariana", telefono: "", detalle: "Lectura de tarot por videollamada", fecha_entrega: f(-1), precio: 15000, sena: 15000, estado: "pendiente" }];
  render();
}

iniciar();
})();
