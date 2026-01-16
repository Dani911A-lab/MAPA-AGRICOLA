/* =====================================================
   MAPA HACIENDA — SCRIPT PRINCIPAL
   Compatible con HTML actual (sectores, lotes, modal)
===================================================== */

/* ================== VARIABLES ================== */
let loteActivo = null;
const estadoLotes = {}; // { lote-id : porcentaje }

/* ================== LOTES INTERACTIVOS ================== */
document.querySelectorAll('.lote').forEach(lote => {

  // Hover (levantar)
  lote.addEventListener('mouseenter', () => {
    lote.style.cursor = 'pointer';
    lote.style.transform = 'translateY(-3px)';
    lote.style.filter = 'drop-shadow(0 4px 6px rgba(0,0,0,.25))';
  });

  lote.addEventListener('mouseleave', () => {
    lote.style.transform = 'translateY(0)';
    lote.style.filter = 'none';
  });

  // Click
  lote.addEventListener('click', () => {
    loteActivo = lote;
    abrirModal(lote.id);
  });
});

/* ================== MODAL ================== */
const modal = document.getElementById('modalLote');
const inputPorcentaje = document.getElementById('inputPorcentaje');
const btnGuardar = document.getElementById('btnGuardar');
const btnCerrar = document.getElementById('btnCerrar');

function abrirModal(idLote){
  modal.style.display = 'flex';
  inputPorcentaje.value = estadoLotes[idLote] ?? '';
}

btnCerrar.addEventListener('click', () => {
  modal.style.display = 'none';
});

/* ================== GUARDAR PORCENTAJE ================== */
btnGuardar.addEventListener('click', () => {

  if(!loteActivo) return;

  const valor = parseInt(inputPorcentaje.value);

  if (isNaN(valor) || valor < 0 || valor > 100) {
    alert('Ingrese un porcentaje válido (0–100)');
    return;
  }

  estadoLotes[loteActivo.id] = valor;
  pintarLotePorcentaje(loteActivo, valor);

  modal.style.display = 'none';
});

/* ================== PINTAR LOTE POR % ================== */
function pintarLotePorcentaje(lote, porcentaje){

  // Limpia clip previo
  lote.style.clipPath = 'none';

  const svg = lote.ownerSVGElement;
  const bbox = lote.getBBox();

  const alto = bbox.height * (porcentaje / 100);
  const yInicio = bbox.y + (bbox.height - alto);

  const clipId = `clip-${lote.id}`;

  // Elimina clip anterior si existe
  const old = svg.querySelector(`#${clipId}`);
  if (old) old.remove();

  // Crea clipPath
  const clipPath = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
  clipPath.setAttribute('id', clipId);

  const rect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
  rect.setAttribute('x', bbox.x);
  rect.setAttribute('y', yInicio);
  rect.setAttribute('width', bbox.width);
  rect.setAttribute('height', alto);

  clipPath.appendChild(rect);
  svg.appendChild(clipPath);

  lote.style.clipPath = `url(#${clipId})`;
  lote.style.fill = 'rgba(60,160,60,0.65)';
}

/* ================== SELECTORES (BASE) ================== */
const selSector = document.getElementById('selSector');
const selLote = document.getElementById('selLote');

// Cargar sectores automáticamente
const sectores = [...document.querySelectorAll('.sector')].length;
for(let i = 1; i <= sectores; i++){
  const op = document.createElement('option');
  op.value = i;
  op.textContent = `Sector ${i}`;
  selSector.appendChild(op);
}

// Cambio de sector → filtrar lotes
selSector.addEventListener('change', () => {

  const sector = selSector.value;
  selLote.innerHTML = '<option>Lote</option>';

  document.querySelectorAll('.lote').forEach(lote => {
    lote.style.opacity = '1';
  });

  if(sector === 'Sector') return;

  document.querySelectorAll('.lote').forEach(lote => {
    if(!lote.id.startsWith(`lote-${sector}-`)){
      lote.style.opacity = '0.15';
    } else {
      const op = document.createElement('option');
      op.value = lote.id;
      op.textContent = lote.id;
      selLote.appendChild(op);
    }
  });
});

// Cambio de lote → enfocar
selLote.addEventListener('change', () => {
  const id = selLote.value;
  if(!id.startsWith('lote-')) return;

  document.querySelectorAll('.lote').forEach(l => {
    l.style.opacity = l.id === id ? '1' : '0.15';
  });
});
