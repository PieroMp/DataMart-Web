/* ============================================================
   Data Mart HJCH · interacción de la página
   ============================================================ */
(() => {
  const $ = (s) => document.querySelector(s);
  const esc = (v) => String(v).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const soles = (v) => "S/ " + Number(v).toLocaleString("es-PE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  /* ---------- Cabecera y menú ---------- */
  const cabecera = $("#cabecera"), menu = $("#menu"), menuBtn = $("#menuBtn");
  addEventListener("scroll", () => cabecera.classList.toggle("con-sombra", scrollY > 8), { passive: true });
  menuBtn.addEventListener("click", () => {
    const abierto = menu.classList.toggle("abierto");
    menuBtn.setAttribute("aria-expanded", abierto);
  });
  menu.addEventListener("click", (e) => {
    if (e.target.tagName === "A") { menu.classList.remove("abierto"); menuBtn.setAttribute("aria-expanded", "false"); }
  });
  const enlaces = [...menu.querySelectorAll("a[href^='#']")];
  const observadorMenu = new IntersectionObserver((ents) => {
    ents.forEach((en) => {
      if (en.isIntersecting) enlaces.forEach((a) => a.classList.toggle("activo", a.getAttribute("href") === "#" + en.target.id));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });
  document.querySelectorAll("main section[id]").forEach((s) => observadorMenu.observe(s));

  /* ---------- Anaquel RFM de la portada ---------- */
  let k = 0;
  $("#anaquel").innerHTML = SEGMENTOS.map((s) => `
    <div class="estante">
      <div class="estante__n">${s.total}</div>
      <div>
        <div class="estante__cajas">${Array.from({ length: s.total }, () => `<i style="background:${s.color};animation-delay:${(k++) * 9}ms"></i>`).join("")}</div>
        <div class="estante__nombre">${esc(s.nombre)}</div>
      </div>
    </div>`).join("");

  /* ---------- Contadores animados ---------- */
  const contar = (el) => {
    const fin = +el.dataset.contar, pre = el.dataset.prefijo || "", t0 = performance.now(), dur = 1100;
    const paso = (t) => {
      const p = Math.min(1, (t - t0) / dur), v = Math.round(fin * (1 - Math.pow(1 - p, 3)));
      el.textContent = pre + v.toLocaleString("es-PE").replace(/,/g, " ");
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  };
  const reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const observadorNum = new IntersectionObserver((ents) => {
    ents.forEach((en) => { if (en.isIntersecting) { if (!reducido) contar(en.target); observadorNum.unobserve(en.target); } });
  });
  document.querySelectorAll("[data-contar]").forEach((el) => observadorNum.observe(el));

  /* ---------- Arquitectura (flujo) ---------- */
  const ICO = {
    fuentes: '<svg viewBox="0 0 24 24"><path d="M6 2h9l5 5v15H6zM14 3v5h5"/></svg>',
    staging: '<svg viewBox="0 0 24 24"><ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5c0 1.7-3.6 3-8 3S4 6.7 4 5z"/></svg>',
    etl: '<svg viewBox="0 0 24 24"><path d="M3 7h12l-3-3 1.5-1.5L19 8l-5.5 5.5L12 12l3-3H3zM21 17H9l3 3-1.5 1.5L5 16l5.5-5.5L12 12l-3 3h12z"/></svg>',
    dm: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><circle cx="4" cy="4" r="2.5"/><circle cx="20" cy="4" r="2.5"/><circle cx="4" cy="20" r="2.5"/><circle cx="20" cy="20" r="2.5"/><path d="M5 5l5 5M19 5l-5 5M5 19l5-5M19 19l-5-5" stroke="#0B78B3" stroke-width="1.6"/></svg>',
    bi: '<svg viewBox="0 0 24 24"><rect x="3" y="12" width="4" height="9" rx="1"/><rect x="10" y="7" width="4" height="14" rx="1"/><rect x="17" y="3" width="4" height="18" rx="1"/></svg>'
  };
  const FLUJO = [
    { id: "fuentes", t: "Fuentes", s: "1 CSV y 4 Excel", d: "Los datos de origen del Centro Quirúrgico.", l: ["partes_quirurgicos.csv: 25 125 líneas de consumo por cirugía", "catalogo_medicamentos.xlsx: 105 medicamentos con precio y criticidad", "registro_lotes.xlsx: 403 lotes con fecha de vencimiento", "catalogo_especialidades.xlsx: 8 especialidades quirúrgicas", "inventario_diario.xlsx: 35 070 movimientos diarios por lote"] },
    { id: "staging", t: "Staging", s: "Base STG_HJCH", d: "Zona de aterrizaje: los archivos se copian tal como llegan, todo como texto, con el nombre del archivo de origen y la hora de carga.", l: ["5 tablas stg_ (una por archivo)", "Nada se descarta en la extracción", "Se vacía y se recarga en cada ejecución"] },
    { id: "etl", t: "ETL en SSIS", s: "5 paquetes", d: "Visual Studio con SQL Server Integration Services. Un paquete maestro ejecuta los demás en orden y registra la auditoría.", l: ["PKG_01: carga de staging desde los 5 archivos", "PKG_02: dimensiones con MERGE", "PKG_03: validación DQ01–DQ12, Lookups y carga de hechos", "PKG_04: cálculo RFM de los 11 cierres de mes (enero a noviembre)", "PKG_00: maestro y registro en etl_Auditoria"] },
    { id: "dm", t: "Data Mart", s: "Modelo estrella", d: "Base DM_Medicamentos_HJCH en SQL Server con 3 tablas de hechos y 5 dimensiones conformadas.", l: ["24 950 consumos, 35 070 filas de inventario y 1 155 filas RFM", "Claves sustitutas y miembros “desconocido” (-1)", "Reejecutable: no duplica hechos"] },
    { id: "bi", t: "Power BI", s: "Tablero interactivo", d: "Power BI Desktop conectado en modo Importar, con 26 medidas DAX y 3 páginas con filtros y navegación, publicado en el servicio de Power BI.", l: ["Costo, costo por parte y costo acumulado del año", "Stock valorizado, merma y días sin stock", "Indicadores KPI01 a KPI06 y segmento RFM"] }
  ];
  let flujoSel = 0;
  const pintarFlujo = () => {
    $("#flujo").innerHTML = FLUJO.map((f, i) => `
      <li><button role="tab" aria-selected="${i === flujoSel}" data-i="${i}">
        <span class="flujo__ico">${ICO[f.id]}</span><b>${f.t}</b><small>${f.s}</small>
      </button></li>`).join("");
    const f = FLUJO[flujoSel];
    $("#flujoDetalle").innerHTML = `<div><h3>${f.t}</h3><p>${f.d}</p></div><ul>${f.l.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>`;
  };
  $("#flujo").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { flujoSel = +b.dataset.i; pintarFlujo(); } });
  pintarFlujo();

  /* ---------- Modelo estrella ---------- */
  const TABLAS = {
    hc: { n: "Hecho_Consumo_Medicamentos", tipo: "Tabla de hechos · transaccional", g: "Una línea de medicamento por parte quirúrgico", f: "24 950", x: 320, y: 120, h: 1, c: ["id_consumo", "id_tiempo", "id_medicamento", "id_lote", "id_especialidad", "id_evento_origen", "nro_linea", "cantidad_consumida", "costo_consumo", "id_lote_etl"], r: ["dt", "dm", "dl", "de"] },
    hi: { n: "Hecho_Inventario_Diario", tipo: "Tabla de hechos · foto diaria", g: "Un lote de un medicamento por día", f: "35 070", x: 210, y: 300, h: 1, c: ["id_inventario", "id_tiempo", "id_medicamento", "id_lote", "entradas", "salidas", "mermas", "ajustes", "stock_final", "valor_stock", "id_lote_etl"], r: ["dt", "dm", "dl"] },
    hr: { n: "Hecho_RFM_Medicamento", tipo: "Tabla de hechos · foto mensual", g: "Un medicamento por cierre de mes", f: "1 155", x: 430, y: 300, h: 1, c: ["id_rfm", "id_tiempo", "id_medicamento", "id_segmento_rfm", "recencia_dias", "frecuencia", "monto", "id_lote_etl"], r: ["dt", "dm", "ds"] },
    dt: { n: "Dim_Tiempo", tipo: "Dimensión conformada", g: "Un día calendario (2024–2027)", f: "1 461", x: 90, y: 60, c: ["id_tiempo", "fecha_completa", "dia", "mes", "nombre_mes", "trimestre", "semestre", "anio", "dia_semana"] },
    dm: { n: "Dim_Medicamento", tipo: "Dimensión conformada", g: "Un medicamento del catálogo", f: "105", x: 550, y: 60, c: ["id_medicamento", "codigo_origen", "nombre_medicamento", "categoria", "unidad_medida", "criticidad", "stock_minimo", "precio_unitario"] },
    dl: { n: "Dim_Lote", tipo: "Dimensión", g: "Un lote de un medicamento (incluye “Sin lote”)", f: "404", x: 80, y: 200, c: ["id_lote", "codigo_lote", "codigo_medicamento", "fecha_vencimiento", "estado_lote", "laboratorio"] },
    de: { n: "Dim_Especialidad", tipo: "Dimensión", g: "Una especialidad quirúrgica (incluye “No especificada”)", f: "9", x: 560, y: 200, c: ["id_especialidad", "codigo_centro_costo", "nombre_especialidad", "ubicacion"] },
    ds: { n: "Dim_Segmento_RFM", tipo: "Dimensión", g: "Una combinación de puntajes R, F y M", f: "125", x: 320, y: 400, c: ["id_segmento_rfm", "score_recencia", "score_frecuencia", "score_monto", "nombre_segmento", "descripcion_segmento"] }
  };
  const svg = $("#estrella");
  let tablaSel = "hc";
  const pintarEstrella = () => {
    const lineas = [], nodos = [];
    for (const [id, t] of Object.entries(TABLAS)) {
      (t.r || []).forEach((d) => {
        const on = tablaSel === id || tablaSel === d;
        lineas.push(`<line class="rel ${on ? "on" : ""}" x1="${t.x}" y1="${t.y}" x2="${TABLAS[d].x}" y2="${TABLAS[d].y}"/>`);
      });
    }
    for (const [id, t] of Object.entries(TABLAS)) {
      const w = t.h ? 210 : 150, h = 48;
      const corto = t.h ? t.n.replace("_Medicamentos", "").replace("_Medicamento", "") : t.n;
      nodos.push(`<g class="nodo ${t.h ? "hecho" : "dim"} ${tablaSel === id ? "sel" : ""}" data-id="${id}" tabindex="0" role="button" aria-label="${t.n}">
        <rect x="${t.x - w / 2}" y="${t.y - h / 2}" width="${w}" height="${h}" rx="12"/>
        <text x="${t.x}" y="${t.y - 2}" text-anchor="middle">${corto}</text>
        <text class="sub" x="${t.x}" y="${t.y + 14}" text-anchor="middle">${t.f} filas</text></g>`);
    }
    svg.innerHTML = lineas.join("") + nodos.join("");
    $("#tablasChips").innerHTML = Object.entries(TABLAS).map(([id, x]) => `<button class="${x.h ? "hecho-chip" : ""}" data-id="${id}" aria-pressed="${id === tablaSel}">${x.n.replace("_Medicamentos", "").replace("Hecho_RFM_Medicamento", "Hecho_RFM")}</button>`).join("");
    const t = TABLAS[tablaSel];
    $("#modeloPanel").innerHTML = `
      <span class="modelo__tipo">${t.tipo}</span>
      <h3>${t.n}</h3>
      <p><b>Grano:</b> ${esc(t.g)}</p>
      <div class="modelo__filas">${t.f} <small style="font-size:15px;font-weight:600;color:var(--suave)">filas cargadas</small></div>
      <ul class="columnas">${t.c.map((c, i) => `<li class="${i === 0 ? "pk" : ""}">${c}</li>`).join("")}</ul>`;
  };
  const elegirTabla = (e) => { const g = e.target.closest(".nodo"); if (g) { tablaSel = g.dataset.id; pintarEstrella(); const n = svg.querySelector(`[data-id="${tablaSel}"]`); if (n) n.focus(); } };
  svg.addEventListener("click", elegirTabla);
  $("#tablasChips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { tablaSel = b.dataset.id; pintarEstrella(); } });
  svg.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); elegirTabla(e); } });
  pintarEstrella();

  /* ---------- Recorrido ETL ---------- */
  const dl = (filas) => "<dl>" + filas.map(([a, b, c]) => `<dt>${esc(a)}</dt><dd class="${c || ""}">${esc(b)}</dd>`).join("") + "</dl>";
  const CASOS = {
    ok: [
      ["Extracción", "PKG_01_Carga_Staging · origen de archivo plano", "El archivo CSV llega desde el registro de partes quirúrgicos. Cada línea es un medicamento usado en una cirugía.",
        "<pre>G1,PQ-2026-000001,1,2026-01-01,1,2026-Q1,CC-OP01,\nMED-0080,L26-080-01,Alta,2,0,2,8.18,16.36</pre>"],
      ["Staging", "PKG_01_Carga_Staging · tabla stg_Consumos", "La línea se guarda tal cual, toda como texto, con el archivo de origen y la hora de carga. Si un valor viene mal escrito, no se pierde.",
        dl([["numero_parte", "PQ-2026-000001"], ["nro_linea", "1"], ["fecha", "2026-01-01 (texto)"], ["codigo_medicamento", "MED-0080"], ["cantidad_consumida", "2 (texto)"], ["archivo_origen", "partes_quirurgicos.csv", "dato"]])],
      ["Validación", "PKG_03_Carga_Hechos · usp_Preparar_Consumos", "El registro pasa por las reglas de calidad. Las cumple todas y queda listo para cargarse.",
        dl([["DQ08 duplicado", "Primera vez que aparece", "ok"], ["DQ01 fecha", "2026-01-01 es válida", "ok"], ["DQ02 medicamento", "MED-0080 existe en el catálogo", "ok"], ["DQ03 cantidad", "2 es mayor o igual a 0", "ok"], ["DQ09 especialidad", "CC-OP01 existe", "ok"], ["DQ05 lote", "L26-080-01 pertenece a MED-0080", "ok"]])],
      ["Transformación", "PKG_03_Carga_Hechos · flujo de datos con Lookups", "Cuatro búsquedas cambian los códigos del archivo por las claves del Data Mart y una columna derivada calcula el costo con el precio del catálogo.",
        dl([["2026-01-01", "id_tiempo = 20260101", "dato"], ["MED-0080", "Ácido tranexámico 1 g/10 mL", "dato"], ["L26-080-01", "id_lote del lote encontrado", "dato"], ["CC-OP01", "Cirugía General", "dato"], ["costo_consumo", "2 × S/ 8.18 = S/ 16.36", "dato"]])],
      ["Carga", "PKG_03_Carga_Hechos · destino OLE DB", "El registro entra a Hecho_Consumo_Medicamentos. El número de parte se guarda para poder rastrear la cirugía de origen.",
        dl([["id_evento_origen", "PQ-2026-000001"], ["nro_linea", "1"], ["cantidad_consumida", "2"], ["costo_consumo", "16.36"], ["Resultado", "Cargado", "ok"]])],
      ["RFM y tablero", "PKG_04_Calculo_RFM · Power BI", "Al cierre de mes este consumo suma a la frecuencia y al monto del medicamento, y aparece en el tablero de Power BI.",
        dl([["Frecuencia", "+1 cirugía para Ácido tranexámico"], ["Monto", "+ S/ 16.36"], ["Tablero", "Costo de Cirugía General"]])]
    ],
    bad: [
      ["Extracción", "PKG_01_Carga_Staging · origen de archivo plano", "Este registro tiene la anomalía A6: se devolvieron más unidades de las que se despacharon, y el consumo sale negativo.",
        "<pre>G1,PQ-2026-000027,4,2026-01-02,1,2026-Q1,CC-OP03,\nMED-0083,L26-083-01,Alta,1,3,-2,1.15,-2.3</pre>"],
      ["Staging", "PKG_01_Carga_Staging · tabla stg_Consumos", "También entra a la staging: la extracción no filtra, solo copia.",
        dl([["numero_parte", "PQ-2026-000027"], ["cantidad_despachada", "1"], ["cantidad_devuelta", "3"], ["cantidad_consumida", "-2", "mal"], ["archivo_origen", "partes_quirurgicos.csv"]])],
      ["Validación", "PKG_03_Carga_Hechos · usp_Preparar_Consumos", "La regla DQ03 lo detiene: el consumo no puede ser negativo. No se carga al Data Mart, pero tampoco se borra.",
        dl([["DQ08 duplicado", "Primera vez que aparece", "ok"], ["DQ01 fecha", "2026-01-02 es válida", "ok"], ["DQ02 medicamento", "MED-0083 existe", "ok"], ["DQ03 cantidad", "-2 es menor que 0", "mal"]])],
      ["Rechazo", "PKG_03_Carga_Hechos · tabla etl_Rechazados", "Queda registrado con su motivo para que Farmacia lo corrija en el origen. Es uno de los 50 casos A6 detectados.",
        dl([["tabla_origen", "stg_Consumos"], ["regla_incumplida", "DQ03", "mal"], ["descripcion", "Consumo negativo: devuelto mayor que despachado (A6)"], ["estado", "Pendiente"]])],
      ["Auditoría", "PKG_00_Maestro_ETL · tabla etl_Auditoria", "La ejecución cuenta este registro como rechazado. Por eso el cuadre cierra sin diferencias.",
        dl([["Líneas leídas", "25 125"], ["Cargadas", "24 950", "ok"], ["Rechazadas", "175", "mal"], ["Estado", "Completado", "ok"]])]
    ]
  };
  let caso = "ok", paso = 0;
  const pintarPaso = () => {
    const L = CASOS[caso];
    $("#pasos").innerHTML = L.map((p, i) => {
      const alto = caso === "bad" && i === 2 && paso >= 2;
      const cls = alto ? "alto" : i < paso ? "hecho" : i === paso ? "actual" : "";
      return `<li><button class="${cls} ${i === paso ? "actual" : ""}" data-i="${i}" ${i === paso ? 'aria-current="step"' : ""}><i>${alto ? "✕" : i + 1}</i>${p[0]}</button></li>`;
    }).join("");
    const [t, pq, tx, d] = L[paso];
    $("#pasoTitulo").textContent = t; $("#pasoPaquete").textContent = pq; $("#pasoTexto").textContent = tx; $("#pasoDatos").innerHTML = d;
    $("#pasoAnt").disabled = paso === 0; $("#pasoSig").disabled = paso === L.length - 1;
  };
  $("#pasos").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) { paso = +b.dataset.i; pintarPaso(); } });
  $("#pasoAnt").addEventListener("click", () => { if (paso > 0) { paso--; pintarPaso(); } });
  $("#pasoSig").addEventListener("click", () => { if (paso < CASOS[caso].length - 1) { paso++; pintarPaso(); } });
  document.querySelectorAll(".conmutador__op").forEach((b) => b.addEventListener("click", () => {
    caso = b.dataset.caso; paso = 0;
    document.querySelectorAll(".conmutador__op").forEach((x) => { const on = x === b; x.classList.toggle("activo", on); x.setAttribute("aria-pressed", on); });
    pintarPaso();
  }));
  pintarPaso();

  /* ---------- Calculadora RFM ---------- */
  const sel = $("#selMed"), inR = $("#inR"), inF = $("#inF"), inM = $("#inM");
  RFM_MEDICAMENTOS.map((r, i) => [r[0], i]).sort((a, b) => a[0].localeCompare(b[0], "es")).forEach(([n, i]) => {
    const o = document.createElement("option"); o.value = i; o.textContent = n; sel.appendChild(o);
  });
  const pR = (d) => d === null ? 1 : d <= 7 ? 5 : d <= 30 ? 4 : d <= 90 ? 3 : d <= 180 ? 2 : 1;
  const pF = (f) => f <= 0 ? 1 : f >= 417 ? 5 : f >= 211 ? 4 : f >= 80 ? 3 : f >= 28 ? 2 : 1;
  const pM = (m, f) => f <= 0 ? 1 : m >= 10200.63 ? 5 : m >= 2926.38 ? 4 : m >= 1198.53 ? 3 : m >= 221.52 ? 2 : 1;
  const REGLAS = [
    ["Riesgo de Obsolescencia", "R = 1", (r) => r === 1, "No reponer sin validación de Farmacia y evaluar su redistribución antes de que venza.", "var(--s4)"],
    ["En Descenso", "R = 2", (r) => r === 2, "Reducir la cantidad de reposición y vigilar si el consumo se recupera.", "var(--s6)"],
    ["Crítico-Alta Rotación", "R ≥ 4, F ≥ 4 y M ≥ 4", (r, f, m) => r >= 4 && f >= 4 && m >= 4, "Priorizar su stock de seguridad y revisar su saldo a diario.", "var(--s3)"],
    ["Alto Valor-Consumo Esporádico", "M ≥ 4 y F ≤ 2", (r, f, m) => m >= 4 && f <= 2, "Comprar según la programación quirúrgica, no por stock fijo.", "var(--s5)"],
    ["Rotación Regular", "F ≥ 3", (r, f) => f >= 3, "Mantener la reposición habitual con el stock mínimo vigente.", "var(--s1)"],
    ["Bajo Consumo", "Ninguna de las anteriores", () => true, "Reponer en cantidades pequeñas y revisar si conviene mantenerlo en el catálogo.", "var(--s2)"]
  ];
  const barra = (id, n) => { $(id).innerHTML = [1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? "on" : ""}"></i>`).join(""); };
  let real = null;
  const calcular = () => {
    const f = real ? real[2] : +inF.value, sinUso = f === 0;
    const d = sinUso ? null : (real ? real[1] : +inR.value), m = real ? real[3] : +inM.value;
    const r = pR(d), F = pF(f), M = pM(m, f);
    $("#outR").textContent = sinUso ? "sin consumo" : d + " días";
    $("#outF").textContent = f.toLocaleString("es-PE");
    $("#outM").textContent = soles(m);
    $("#scR").textContent = r; $("#scF").textContent = F; $("#scM").textContent = M;
    barra("#brR", r); barra("#brF", F); barra("#brM", M);
    const i = REGLAS.findIndex((x) => x[2](r, F, M)), s = REGLAS[i];
    $("#vSeg").textContent = s[0]; $("#vAccion").textContent = s[3]; $("#veredicto").style.borderLeftColor = s[4];
    $("#reglas").innerHTML = REGLAS.map((x, j) => `<li class="${j === i ? "cumple" : ""}"><i style="background:${x[4]}"></i><span>${j + 1}. ${esc(x[0])}: ${esc(x[1])}${j === i ? " · se cumple primero" : ""}</span></li>`).join("");
  };
  [inR, inF, inM].forEach((el) => el.addEventListener("input", () => { sel.value = ""; real = null; calcular(); }));
  sel.addEventListener("change", () => {
    if (sel.value === "") { real = null; calcular(); return; }
    real = RFM_MEDICAMENTOS[+sel.value];
    inR.value = real[1] === null ? 365 : real[1]; inF.value = real[2]; inM.value = Math.min(83000, Math.round(real[3]));
    calcular();
  });
  calcular();

  /* ---------- Tabla de anomalías ---------- */
  const ANOMALIAS = [
    ["A1. Registros duplicados", "DQ08", "125", "rechazo", "Rechazado: se carga solo la primera ocurrencia."],
    ["A2. Especialidad vacía", "DQ09", "109", "corregido", "Corregido: se asigna “No especificada”."],
    ["A3. Precio con error decimal (×10)", "A3", "71", "obs", "Observación: el costo usa el precio del catálogo."],
    ["A4. Criticidad distinta al catálogo", "A4", "100", "obs", "Observación: se usa la criticidad del catálogo."],
    ["A5. Costo subvaluado en un trimestre", "A5", "1 trimestre", "obs", "Observación: el hecho usa cantidad × precio del catálogo."],
    ["A6. Devuelto mayor que despachado", "DQ03", "50", "rechazo", "Rechazado: consumo negativo."]
  ];
  $("#tablaAnomalias").innerHTML = ANOMALIAS.map(([a, r, n, c, t]) =>
    `<tr><td data-l="Anomalía">${a}</td><td data-l="Regla"><span class="chip chip--${c}">${r}</span></td><td class="num" data-l="Casos">${n}</td><td data-l="Tratamiento">${t}</td></tr>`).join("");

  /* ---------- Power BI ---------- */
  const marco = $("#pbiFrame");
  let pbiSel = 0;
  const urlPagina = (p) => POWERBI_URL + "&pageName=" + p.id;
  const pintarPbi = (cargar) => {
    $("#pbiTabs").innerHTML = PAGINAS_PBI.map((p, i) => `<button role="tab" aria-selected="${i === pbiSel}" data-i="${i}">${esc(p.nombre)}</button>`).join("");
    const p = PAGINAS_PBI[pbiSel];
    $("#pbiDesc").textContent = p.nombre + ": " + p.desc + ".";
    $("#pbiAbrir").href = urlPagina(p);
    if (cargar) { marco.src = urlPagina(p); }
  };
  $("#pbiTabs").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b || +b.dataset.i === pbiSel) return;
    pbiSel = +b.dataset.i; pintarPbi(true);
  });
  marco.addEventListener("load", () => { const c = document.querySelector(".pbi__cargando"); if (c) c.remove(); });
  pintarPbi(true);

  /* ---------- Botón volver arriba ---------- */
  const arriba = $("#arriba");
  addEventListener("scroll", () => arriba.classList.toggle("ver", scrollY > 700), { passive: true });

  /* ---------- Aparición al hacer scroll ---------- */
  const piezas = document.querySelectorAll(".seccion__cabeza, .foto, .banner__contenido, .tarjeta, .area, .hallazgo, .flujo, .modelo, .escenario, .calculadora, .cuadre, .tabla-envoltura, .pbi");
  if (!reducido) {
    const obs = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); obs.unobserve(en.target); } }), { threshold: 0.12 });
    piezas.forEach((p) => { p.classList.add("revelar"); obs.observe(p); });
  }
})();
