const BASE = 'http://localhost/onpe_sweb_php';

async function apiFetch(url) {
    try {
        const res  = await fetch(url);
        const json = JSON.parse(await res.text());
        return Array.isArray(json.data) ? json.data : [];
    } catch(e) {
        console.error('Error en:', url, e);
        return [];
    }
}

function llenarSelect(selectId, datos, valorKey, textoKey) {
    const sel = document.getElementById(selectId);
    sel.innerHTML = '<option value="">--SELECCIONE--</option>';
    datos.forEach(item => {
        const opt = document.createElement('option');
        opt.value = item[valorKey];
        opt.textContent = item[textoKey];
        sel.appendChild(opt);
    });
}

function limpiarSelect(selectId) {
    document.getElementById(selectId).innerHTML = '<option value="">--SELECCIONE--</option>';
}

function ocultarSecciones() {
    document.getElementById('seccionMesas').style.display = 'none';
    document.getElementById('seccionActa').style.display  = 'none';
}

// 1. Ámbito → Departamentos
document.getElementById('cdgoAmbito').addEventListener('change', async function () {
    ocultarSecciones();
    limpiarSelect('cdgoDep');
    limpiarSelect('cdgoProv');
    limpiarSelect('cdgoDist');
    limpiarSelect('actas_ubigeo');
    const ruta = this.value === 'E' ? 'Extranjero' : 'Peru';
    const data = await apiFetch(`${BASE}/actas/ubigeo/${ruta}`);
    llenarSelect('cdgoDep', data, 'Detalle', 'Detalle');
});

// 2. Departamento → Provincias
document.getElementById('cdgoDep').addEventListener('change', async function () {
    ocultarSecciones();
    limpiarSelect('cdgoProv');
    limpiarSelect('cdgoDist');
    limpiarSelect('actas_ubigeo');
    if (!this.value) return;
    const ambito = document.getElementById('cdgoAmbito').value === 'E' ? 'Extranjero' : 'Peru';
    const data = await apiFetch(`${BASE}/actas/ubigeo/${ambito}/${this.value}`);
    llenarSelect('cdgoProv', data, 'Detalle', 'Detalle');
});

// 3. Provincia → Distritos
document.getElementById('cdgoProv').addEventListener('change', async function () {
    ocultarSecciones();
    limpiarSelect('cdgoDist');
    limpiarSelect('actas_ubigeo');
    if (!this.value) return;
    const dep  = document.getElementById('cdgoDep').value;
    const data = await apiFetch(`${BASE}/actas/ubigeo/Peru/${dep}/${this.value}`);
    llenarSelect('cdgoDist', data, 'Detalle', 'Detalle');
});

// 4. Distrito → Locales de votación
document.getElementById('cdgoDist').addEventListener('change', async function () {
    ocultarSecciones();
    limpiarSelect('actas_ubigeo');
    if (!this.value) return;
    const dep  = document.getElementById('cdgoDep').value;
    const prov = document.getElementById('cdgoProv').value;
    const data = await apiFetch(`${BASE}/actas/ubigeo/Peru/${dep}/${prov}/${this.value}`);
    llenarSelect('actas_ubigeo', data, 'RazonSocial', 'RazonSocial');
});

// 5. Local → Mesas
document.getElementById('actas_ubigeo').addEventListener('change', async function () {
    ocultarSecciones();
    if (!this.value) return;
    const prov  = document.getElementById('cdgoProv').value;
    const dist  = document.getElementById('cdgoDist').value;
    const local = this.value;
    const data  = await apiFetch(`${BASE}/actas/ubigeo/Peru/${prov}/${dist}/${local}`);
    renderMesas(data);
});

// 6. Renderizar tabla de mesas
function renderMesas(mesas) {
    const seccion = document.getElementById('seccionMesas');
    const tbody   = document.getElementById('tbodyMesas');
    const total   = document.getElementById('totalMesas');

    if (mesas.length === 0) {
        tbody.innerHTML = '<tr><td>No hay mesas disponibles.</td></tr>';
        seccion.style.display = 'block';
        return;
    }

    let filas = '';
    for (let i = 0; i < mesas.length; i += 10) {
        const celdas = mesas.slice(i, i + 10).map(m =>
            `<td bgcolor="#C1C1C1" style="cursor:pointer" onclick="verActa('${m.idGrupoVotacion}')">
                <a href="#">${m.idGrupoVotacion}</a>
             </td>`
        ).join('');
        filas += `<tr>${celdas}</tr>`;
    }

    tbody.innerHTML       = filas;
    total.textContent     = `Total de mesas: ${mesas.length}`;
    seccion.style.display = 'block';
}

// 7. Click en mesa → detalle del acta
// Campos reales que devuelve sp_getGrupoVotacion:
//   Departamento, Provincia, Distrito, RazonSocial, Direccion,
//   idLocalVotacion, idGrupoVotacion, nCopia, idEstadoActa,
//   ElectoresHabiles, TotalVotantes, P1, P2, VotosBlancos, VotosNulos, VotosImpugnados
async function verActa(idMesa) {
    const data = await apiFetch(`${BASE}/actas/numero/${idMesa}`);
    if (data.length === 0) return;
    const a = data[0];

    document.getElementById('seccionMesas').style.display = 'none';
    document.getElementById('seccionActa').style.display  = 'block';

    const selLocal = document.getElementById('actas_ubigeo');

    document.getElementById('actaMesa').textContent       = a.idGrupoVotacion ?? idMesa;
    document.getElementById('actaCopia').textContent      = a.nCopia ?? '-';
    document.getElementById('actaDep').textContent        = a.Departamento ?? '-';
    document.getElementById('actaProv').textContent       = a.Provincia ?? '-';
    document.getElementById('actaDist').textContent       = a.Distrito ?? '-';
    document.getElementById('actaLocal').textContent      = a.RazonSocial ?? selLocal.options[selLocal.selectedIndex].text;
    document.getElementById('actaDireccion').textContent  = a.Direccion ?? '-';
    document.getElementById('actaElectores').textContent  = a.ElectoresHabiles ?? '-';
    document.getElementById('actaVotantes').textContent   = a.TotalVotantes ?? '-';
    document.getElementById('actaEstado').textContent     = a.idEstadoActa == 1 ? 'ACTA ELECTORAL NORMAL' : 'ACTA ELECTORAL RESUELTA';
    document.getElementById('actaPPK').textContent        = a.P1 ?? '-';
    document.getElementById('actaFP').textContent         = a.P2 ?? '-';
    document.getElementById('actaBlanco').textContent     = a.VotosBlancos ?? '-';
    document.getElementById('actaNulos').textContent      = a.VotosNulos ?? '-';
    document.getElementById('actaImpugnados').textContent = a.VotosImpugnados ?? '-';
    document.getElementById('actaTotal').textContent      = a.TotalVotantes ?? '-';
}

// Botón Regresar
document.getElementById('btnRegresar').addEventListener('click', function () {
    document.getElementById('seccionActa').style.display  = 'none';
    document.getElementById('seccionMesas').style.display = 'block';
});

// Inicializar: cargar departamentos de Perú al abrir la página
(async () => {
    const data = await apiFetch(`${BASE}/actas/ubigeo/Peru`);
    llenarSelect('cdgoDep', data, 'Detalle', 'Detalle');
})();
