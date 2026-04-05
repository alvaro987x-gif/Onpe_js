const BASE = 'http://localhost/onpe_sweb_php';

async function apiFetch(url) {
    try {
        const res  = await fetch(url);
        const json = JSON.parse(await res.text());
        return Array.isArray(json.data) ? json.data : (json.data ? [json.data] : []);
    } catch(e) {
        console.error('Error en:', url, e);
        return [];
    }
}

function getParam(name) {
    return new URLSearchParams(window.location.search).get(name) || '';
}

function limpiarNum(str) {
    if (!str) return 0;
    return parseInt(String(str).replace(/[^0-9]/g, '')) || 0;
}

function renderTabla(filas, ambito, nivelActual, nivel) {
    const tbody = document.getElementById('resultados');
    if (!tbody) return;

    const tituloCol = nivel === 'departamento' ? 'DEPARTAMENTO'
                    : nivel === 'provincia'    ? 'PROVINCIA'
                    : 'DISTRITO';

    let html = `
      <tr class="titulo_tabla">
        <td>${tituloCol}</td>
        <td>TOTAL ASISTENTES</td><td>% TOTAL ASISTENTES</td>
        <td>TOTAL AUSENTES</td><td>% TOTAL AUSENTES</td>
        <td>ELECTORES HÁBILES</td>
      </tr>`;

    let totalTV = 0, totalTA = 0, totalEH = 0;

    filas.forEach(f => {
        const dpd = f.DPD ?? '-';
        const tv  = limpiarNum(f.TV);
        const ta  = limpiarNum(f.TA);
        const eh  = limpiarNum(f.EH);
        const ptv = f.PTV ?? '-';
        const pta = f.PTA ?? '-';
        totalTV += tv; totalTA += ta; totalEH += eh;

        // Construir URL de drill-down
        let href = '#';
        if (nivel === 'departamento') {
            href = `./participacion_total.html?id=${ambito},${encodeURIComponent(dpd)}`;
        } else if (nivel === 'provincia') {
            href = `./participacion_total.html?id=${ambito},${encodeURIComponent(nivelActual)},${encodeURIComponent(dpd)}`;
        }

        const clickable = nivel !== 'distrito';
        const rowAttr   = clickable
            ? `onclick="location.href='${href}'"
               onmouseover="this.style.cursor='pointer';this.style.color='grey'"
               onmouseout="this.style.color='black'"`
            : '';

        html += `<tr ${rowAttr} style="color:black;">
          <td>${dpd}</td>
          <td>${f.TV ?? '-'}</td><td>${ptv}</td>
          <td>${f.TA ?? '-'}</td><td>${pta}</td>
          <td>${f.EH ?? '-'}</td>
        </tr>`;
    });

    const ptvTotal = totalEH > 0 ? (totalTV * 100.0 / totalEH).toFixed(3) + ' %' : '-';
    const ptaTotal = totalEH > 0 ? (totalTA * 100.0 / totalEH).toFixed(3) + ' %' : '-';
    html += `
      <tr style="font-weight:bold; background:#ddd;">
        <td>TOTALES</td>
        <td>${totalTV.toLocaleString()}</td><td>${ptvTotal}</td>
        <td>${totalTA.toLocaleString()}</td><td>${ptaTotal}</td>
        <td>${totalEH.toLocaleString()}</td>
      </tr>`;

    tbody.innerHTML = html;
}

(async () => {
    const id     = getParam('id');
    const partes = id.split(',').map(s => decodeURIComponent(s.trim())).filter(Boolean);
    const ambito = partes[0] ?? 'Nacional';

    if (partes.length <= 1) {
        const data = await apiFetch(`${BASE}/participacion/${ambito}`);
        renderTabla(data, ambito, ambito, 'departamento');
    } else if (partes.length === 2) {
        const dep  = partes[1];
        const data = await apiFetch(`${BASE}/participacion/${ambito}/${dep}`);
        renderTabla(data, ambito, dep, 'provincia');
    } else {
        const dep  = partes[1];
        const prov = partes[2];
        const data = await apiFetch(`${BASE}/participacion/${ambito}/${dep}/${prov}`);
        renderTabla(data, ambito, prov, 'distrito');
    }
})();
