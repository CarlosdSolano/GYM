import { useState } from "react";

const DIA = 864e5;
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { alert("No se pudo guardar: almacenamiento lleno."); return false; } };
async function hash(t) {
  const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t));
  return [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
}

// Cuenta con acceso ilimitado (solo se guarda el hash de la clave)
const ADMIN = { u: "admin@repo90.app", h: "9dfbe93a6659bb58f0312c27765a9b23c51b73b4294b98f0f2c1a83ea14ae0c6" };
// Duraciones al estilo de las cadenas de gimnasios en Colombia; precios en COP editables
const MEMBRESIAS = [
  { id: "mensual", nombre: "Mensual sin permanencia", precio: 14900, dias: 30 },
  { id: "trimestral", nombre: "Trimestral", precio: 38900, dias: 90 },
  { id: "semestral", nombre: "Semestral", precio: 69900, dias: 180 },
  { id: "anual", nombre: "Anual", precio: 119900, dias: 365 },
];

const PLANES = { inicio: ["Inicio", 3], fuerza: ["Progreso", 4], recomp: ["Recomposición 90", 5] };
const LUGARES = { completo: "Gimnasio completo", basico: "Gimnasio pequeño", casa: "Casa con mancuernas", cuerpo: "Sin equipo / parque" };
const DISC = { no: "Ninguna", piernas: "Movilidad reducida en piernas / silla de ruedas", brazos: "Limitación en brazos", visual: "Visual", otra: "Otra" };
const METAS = { grasa: "Perder grasa", musculo: "Ganar músculo", recomp: "Recomposición", salud: "Salud general" };

// Orden en cada lista: completo, básico, casa, sin equipo
const EJ = {
  Pecho: ["Press de banca", "Press con mancuernas", "Press en el piso", "Flexiones"],
  Espalda: ["Jalón al pecho", "Remo con mancuerna", "Remo con mancuerna", "Remo invertido"],
  Hombro: ["Press en máquina", "Press militar", "Press militar", "Flexiones en pica"],
  Pierna: ["Prensa", "Sentadilla goblet", "Sentadilla goblet", "Sentadilla"],
  Cadera: ["Hip thrust", "Peso muerto rumano", "Peso muerto rumano", "Puente de glúteo"],
  Brazos: ["Curl y extensión en polea", "Curl y extensión", "Curl y extensión", "Fondos en banco"],
  Core: ["Crunch en polea", "Plancha", "Plancha", "Plancha"],
};
const SENTADO = { Pecho: "Press de pecho sentado (máquina o banda)", Espalda: "Remo sentado (máquina o banda)", Hombro: "Elevaciones sentado", Brazos: "Curl y extensión sentado", Core: "Anti-rotación con banda sentado" };
const PIERNAS_SOLO = { Pierna: "Sentadilla a una silla", Cadera: "Puente de glúteo", Core: "Bicicleta abdominal (piernas)" };
const DIAS = {
  3: [["Lunes", "Miércoles", "Viernes"], [["Pierna", "Pecho", "Espalda", "Core"], ["Cadera", "Hombro", "Espalda", "Brazos"], ["Pierna", "Pecho", "Cadera", "Core"]]],
  4: [["Lunes", "Martes", "Jueves", "Viernes"], [["Pecho", "Espalda", "Hombro", "Brazos"], ["Pierna", "Cadera", "Core"], ["Espalda", "Pecho", "Hombro", "Brazos"], ["Cadera", "Pierna", "Core"]]],
  5: [["Lunes", "Martes", "Miércoles", "Viernes", "Sábado"], [["Pecho", "Hombro", "Brazos"], ["Pierna", "Cadera", "Core"], ["Espalda", "Brazos", "Core"], ["Pecho", "Espalda", "Hombro"], ["Pierna", "Cadera", "Core"]]],
};

function rutina(p) {
  const i = Object.keys(LUGARES).indexOf(p.lugar);
  const [nombres, grupos] = DIAS[PLANES[p.plan][1]];
  const suave = +p.edad >= 60 || +p.edad < 18 || p.disc !== "no";
  const series = suave ? "2–3 × 10–15" : p.meta === "musculo" ? "4 × 8–12" : "3 × 10–15";
  const cardio = p.meta === "grasa" ? "25 min de cardio suave" : p.meta === "musculo" ? "10 min de cardio" : "15–20 min de cardio";
  return nombres.map((dia, d) => {
    const ej = grupos[d].map((g) => {
      if (p.disc === "piernas") return SENTADO[g];
      if (p.disc === "brazos") return PIERNAS_SOLO[g];
      return EJ[g][i];
    }).filter(Boolean);
    if (!ej.length) ej.push(p.disc === "piernas" ? SENTADO.Espalda : PIERNAS_SOLO.Pierna, p.disc === "piernas" ? SENTADO.Core : PIERNAS_SOLO.Core);
    return { dia, ej: [...new Set(ej)], series, cardio };
  });
}

function nutricion(p) {
  const kg = +p.peso, cm = +p.altura, a = +p.edad;
  const imc = kg / (cm / 100) ** 2;
  const basal = 10 * kg + 6.25 * cm - 5 * a + (p.sexo === "h" ? 5 : -161);
  let kcal = basal * (PLANES[p.plan][1] >= 5 ? 1.55 : 1.4);
  if (a >= 18 && imc >= 18.5) kcal += p.meta === "grasa" ? -400 : p.meta === "musculo" ? 250 : p.meta === "recomp" ? -150 : 0;
  const prot = Math.min(kg, 25 * (cm / 100) ** 2) * (a < 18 ? 1.2 : 1.6);
  return { kcal: Math.round(kcal / 50) * 50, prot: Math.round(prot / 5) * 5, imc: imc.toFixed(1) };
}

const COMIDAS = [
  ["Desayuno", "Huevos + avena o arepa + fruta"],
  ["Almuerzo", "Pollo, res magra o lentejas + arroz o papa + verduras"],
  ["Merienda", "Leche o yogur + banano + maní"],
  ["Cena", "Atún, huevo o fríjoles + carbohidrato + ensalada"],
];
const SUPLEMENTOS = [
  ["1. Creatina monohidrato", "3–5 g al día. Mucha evidencia en fuerza y músculo y bajo costo por porción."],
  ["2. Proteína de suero o vegetal", "Solo si no llegas a tu proteína con comida. Compara el precio por cada 25 g de proteína."],
  ["3. Cafeína", "Opcional antes de entrenar. Evítala si tienes problemas cardíacos, ansiedad, insomnio o embarazo."],
  ["Vitamina D, hierro, B12", "Solo si un examen o un profesional lo indica."],
];

const Campo = ({ label, children }) => <label>{label}{children}</label>;
const Sel = ({ o, ...r }) => <select {...r}>{Object.entries(o).map(([k, v]) => <option key={k} value={k}>{Array.isArray(v) ? `${v[0]} (${v[1]} días)` : v}</option>)}</select>;

function Login({ onIn, onVolver }) {
  const [f, set] = useState({ u: "", c: "" });
  const entrar = async (e) => {
    e.preventDefault();
    const u = f.u.trim().toLowerCase(), h = await hash(u + ":" + f.c);
    const cuenta = load("cuenta:" + u);
    const esperado = u === ADMIN.u ? ADMIN.h : cuenta?.h;
    if (esperado && esperado !== h) return alert("Contraseña incorrecta");
    if (!cuenta) {
      // La cuenta nueva hereda lo que se hizo como invitado
      const inv = load("cuenta:invitado");
      if (!save("cuenta:" + u, { registros: [], ...inv, h, alta: load("inicio", Date.now()) })) return;
      localStorage.removeItem("cuenta:invitado");
    }
    onIn(u);
  };
  return (
    <form onSubmit={entrar}>
      <h1>Recomposición 90</h1>
      <p>Entra o crea tu cuenta para seguir con tu rutina.</p>
      <Campo label="Correo"><input type="email" required value={f.u} onChange={(e) => set({ ...f, u: e.target.value })} /></Campo>
      <Campo label="Contraseña"><input type="password" required minLength="8" value={f.c} onChange={(e) => set({ ...f, c: e.target.value })} /></Campo>
      <button>Continuar</button>
      {onVolver && <button type="button" onClick={onVolver}>Volver</button>}
    </form>
  );
}

function Datos({ inicial, onOk }) {
  const [p, set] = useState(inicial ?? { plan: "inicio", edad: "", sexo: "h", peso: "", altura: "", lugar: "completo", disc: "no", meta: "recomp" });
  const c = (k) => ({ value: p[k], onChange: (e) => set({ ...p, [k]: e.target.value }) });
  const num = (k, min, max) => <input type="number" step="any" required min={min} max={max} {...c(k)} />;
  return (
    <form onSubmit={(e) => { e.preventDefault(); onOk(p); }}>
      <h2>Tu plan</h2>
      <Campo label="Plan"><Sel o={PLANES} {...c("plan")} /></Campo>
      <Campo label="Edad">{num("edad", 14, 90)}</Campo>
      <Campo label="Sexo (para calcular calorías)"><Sel o={{ h: "Hombre", m: "Mujer" }} {...c("sexo")} /></Campo>
      <Campo label="Peso (kg)">{num("peso", 30, 250)}</Campo>
      <Campo label="Altura (cm)">{num("altura", 120, 230)}</Campo>
      <Campo label="Dónde entrenas"><Sel o={LUGARES} {...c("lugar")} /></Campo>
      <Campo label="Discapacidad"><Sel o={DISC} {...c("disc")} /></Campo>
      <Campo label="Objetivo"><Sel o={METAS} {...c("meta")} /></Campo>
      <button>Crear mi rutina</button>
    </form>
  );
}

function achicar(file, ok) {
  const img = new Image();
  img.onload = () => {
    const k = Math.min(1, 600 / Math.max(img.width, img.height));
    const cv = Object.assign(document.createElement("canvas"), { width: img.width * k, height: img.height * k });
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    URL.revokeObjectURL(img.src);
    ok(cv.toDataURL("image/jpeg", 0.7));
  };
  img.src = URL.createObjectURL(file);
}

function Progreso({ regs, onAdd }) {
  const [r, set] = useState({});
  const medidas = { peso: "Peso (kg)", cintura: "Cintura (cm)", cadera: "Cadera (cm)", pecho: "Pecho (cm)", brazo: "Brazo (cm)", muslo: "Muslo (cm)" };
  return (
    <>
      <form onSubmit={(e) => { e.preventDefault(); if (onAdd({ ...r, fecha: new Date().toLocaleDateString("es-CO") })) { set({}); e.target.reset(); } }}>
        <h2>Registro semanal</h2>
        {Object.entries(medidas).map(([k, v]) => <Campo key={k} label={v}><input type="number" step="any" min="1" required={k === "peso"} value={r[k] ?? ""} onChange={(e) => set({ ...r, [k]: e.target.value })} /></Campo>)}
        <Campo label="Foto (opcional)"><input type="file" accept="image/*" onChange={(e) => e.target.files[0] && achicar(e.target.files[0], (foto) => set((x) => ({ ...x, foto })))} /></Campo>
        <button>Guardar semana</button>
      </form>
      {[...regs].reverse().map((x, i) => (
        <article key={i}>
          <b>{x.fecha}</b>
          <p>{Object.entries(medidas).filter(([k]) => x[k]).map(([k, v]) => `${v}: ${x[k]}`).join(" · ")}</p>
          {x.foto && <img src={x.foto} alt={"Progreso " + x.fecha} />}
        </article>
      ))}
    </>
  );
}

const inicio = () => {
  let t = load("inicio");
  if (!t) { t = Date.now(); save("inicio", t); }
  return t;
};
const leerCuenta = (u) => load("cuenta:" + u) ?? { alta: inicio(), registros: [] };

export default function App() {
  const [user, setUser] = useState(() => load("sesion") ?? "invitado");
  const [cta, setCta] = useState(() => leerCuenta(user));
  const [tab, setTab] = useState("Rutina");
  const [registro, setRegistro] = useState(false);
  const entrar = (u) => { save("sesion", u); setUser(u); setCta(leerCuenta(u)); setRegistro(false); };
  const salir = () => { localStorage.removeItem("sesion"); setUser("invitado"); setCta(leerCuenta("invitado")); setTab("Rutina"); };
  const guardar = (cambio) => { const n = { ...cta, ...cambio }; if (!save("cuenta:" + user, n)) return false; setCta(n); return true; };

  const invitado = user === "invitado", ilimitado = user === ADMIN.u;
  const resta = Math.ceil((cta.alta + 7 * DIA - Date.now()) / DIA);
  const vencido = !ilimitado && resta <= 0 && !(cta.pagoHasta > Date.now());

  if (registro || (invitado && vencido)) return <main><Login onIn={entrar} onVolver={vencido ? null : () => setRegistro(false)} /></main>;
  if (vencido) return (
    <main>
      <h2>Elige tu plan</h2>
      <p>Terminó tu semana gratis. Todos los planes incluyen rutinas, progreso y alimentación.</p>
      {MEMBRESIAS.map((m) => (
        <article key={m.id}>
          <b>{m.nombre}</b>
          <p>${m.precio.toLocaleString("es-CO")} COP · {m.dias} días</p>
          <button onClick={() => guardar({ membresia: m.id, pagoHasta: Date.now() + m.dias * DIA })}>Elegir</button>
        </article>
      ))}
      <button onClick={salir}>Salir</button>
    </main>
  );
  if (!cta.perfil) return <main><Datos onOk={(perfil) => guardar({ perfil })} /></main>;

  const p = cta.perfil, n = nutricion(p);
  return (
    <main>
      {!ilimitado && resta > 0 && <small>Prueba gratis: {resta} día(s)</small>}
      {ilimitado && <small>Acceso ilimitado</small>}
      {tab === "Rutina" && <>
        <h2>{PLANES[p.plan][0]} · {METAS[p.meta]}</h2>
        {(p.disc !== "no" || +p.edad < 18 || +p.edad >= 60) && <p className="aviso">Antes de empezar, consulta con un médico o fisioterapeuta. Esta rutina es una guía general y se debe ajustar a tu caso.</p>}
        {rutina(p).map((d) => <article key={d.dia}><b>{d.dia}</b><ul>{d.ej.map((e) => <li key={e}>{e} — {d.series}</li>)}</ul><p>{d.cardio}</p></article>)}
      </>}
      {tab === "Progreso" && <Progreso regs={cta.registros} onAdd={(r) => guardar({ registros: [...cta.registros, r], perfil: { ...p, peso: r.peso } })} />}
      {tab === "Comida" && <>
        <h2>Alimentación</h2>
        <p>Estimado: <b>{n.kcal} kcal</b> y <b>{n.prot} g de proteína</b> al día (IMC {n.imc}).</p>
        {COMIDAS.map(([t, d]) => <article key={t}><b>{t}</b><p>{d}</p></article>)}
        <p className="aviso">Orientación general. Con enfermedades, embarazo o alergias, consulta a un nutricionista.</p>
        <h2>Suplementos (precio-calidad)</h2>
        {+p.edad < 18 ? <p>Para menores de 18 no recomendamos suplementos sin indicación médica.</p> : <>
          {SUPLEMENTOS.map(([t, d]) => <article key={t}><b>{t}</b><p>{d}</p></article>)}
          <p className="aviso">Busca registro INVIMA y consulta antes si tienes enfermedad renal o hepática o tomas medicamentos.</p>
        </>}
      </>}
      {tab === "Perfil" && <><Datos inicial={p} onOk={(perfil) => { guardar({ perfil }); setTab("Rutina"); }} />{invitado ? <button onClick={() => setRegistro(true)}>Crear cuenta o entrar</button> : <button onClick={salir}>Cerrar sesión</button>}</>}
      <nav>{["Rutina", "Progreso", "Comida", "Perfil"].map((t) => <button key={t} aria-current={t === tab} onClick={() => setTab(t)}>{t}</button>)}</nav>
    </main>
  );
}
