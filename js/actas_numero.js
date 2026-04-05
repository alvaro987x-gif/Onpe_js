const BASE = 'http://localhost/onpe_sweb_php';


function validText(input, event, maxLen) {
    const charCode = event.which || event.keyCode;
    if (charCode < 48 || charCode > 57) return false;
    if (input.value.length >= maxLen * 2) return false;
    return true;
}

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

// Campos reales de sp_getGrupoVotacion:
async function actas_bscarPrNmroMesa(form) {
    const nroMesa = document.getElementById('nroMesa').value.trim();
    if (!nroMesa) { alert('Ingrese un número de acta.'); return; }

    const idGrupo    = nroMesa.padStart(6, '0');
    const divDetalle = document.getElementById('divDetalle');
    divDetalle.innerHTML = '<div class="contenido-resultados"><p>Buscando...</p></div>';

    const data = await apiFetch(`${BASE}/actas/numero/${idGrupo}`);

    if (data.length === 0) {
        divDetalle.innerHTML = `
          <div class="contenido-resultados"><p>&nbsp;</p>
            <div class="row">
              <div class="tab-info">EL NÚMERO DE MESA QUE HA INGRESADO NO EXISTE</div>
            </div>
          </div>`;
        return;
    }

    const a          = data[0];
    const estadoActa = a.idEstadoActa == 1 ? 'ACTA ELECTORAL NORMAL' : 'ACTA ELECTORAL RESUELTA';

    divDetalle.innerHTML = `
      <div class="contenido-resultados"><p>&nbsp;</p>
        <div class="row">
          <div class="tab-content">
            <div class="tab-info-desc">

              <div class="row">
                <div class="col-xs-3 col-md-4">
                  <div class="mesap01">
                    <img src="images/mp-sin.jpg" class="img-responsive">
                    Si requiere la imagen del acta, solicítela a través del procedimiento de acceso a la información pública.
                  </div>
                </div>

                <div class="col-xs-9 col-md-8">

                  <div class="col-xs-12">
                    <p class="subtitle1">ACTA ELECTORAL</p>
                    <table class="table13" cellspacing="0">
                      <thead><tr><th>Mesa N°</th><th>N° Copia</th></tr></thead>
                      <tbody><tr>
                        <td>${a.idGrupoVotacion ?? idGrupo}</td>
                        <td>${a.nCopia ?? '-'}</td>
                      </tr></tbody>
                    </table>
                  </div>

                  <div class="col-xs-12">
                    <p class="subtitle1">INFORMACIÓN UBIGEO</p>
                    <table class="table14" cellspacing="0">
                      <tbody>
                        <tr class="titulo_tabla">
                          <td>Departamento</td><td>Provincia</td><td>Distrito</td>
                          <td>Local de votación</td><td>Dirección</td>
                        </tr>
                        <tr>
                          <td>${a.Departamento ?? '-'}</td>
                          <td>${a.Provincia ?? '-'}</td>
                          <td>${a.Distrito ?? '-'}</td>
                          <td>${a.RazonSocial ?? '-'}</td>
                          <td>${a.Direccion ?? '-'}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <div class="col-xs-12">
                    <p class="subtitle1">INFORMACIÓN MESA</p>
                    <table class="table15" cellspacing="0">
                      <tbody>
                        <tr class="titulo_tabla">
                          <td>Electores hábiles</td><td>Total votantes</td><td>Estado del acta</td>
                        </tr>
                        <tr>
                          <td>${a.ElectoresHabiles ?? '-'}</td>
                          <td>${a.TotalVotantes ?? '-'}</td>
                          <td>${estadoActa}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                </div>
              </div>

              <div class="col-xs-12 pbot30_acta">
                <p class="subtitle1">LISTA DE RESOLUCIONES</p>
                <span class="glyphicon glyphicon-info-sign" aria-hidden="true"></span>
                No hay resoluciones para el acta seleccionada
              </div>

              <div class="col-xs-12">
                <p class="subtitle1">INFORMACIÓN DEL ACTA ELECTORAL</p>
                <div class="cont-tabla1">
                  <table class="table06">
                    <tbody>
                      <tr class="titulo_tabla">
                        <td colspan="2">Organización política</td><td>Total de Votos</td>
                      </tr>
                      <tr>
                        <td>PERUANOS POR EL KAMBIO</td>
                        <td><img width="40px" height="40px" src="images/simbolo_pkk.jpg"></td>
                        <td>${a.P1 ?? '-'}</td>
                      </tr>
                      <tr>
                        <td>FUERZA POPULAR</td>
                        <td><img width="40px" height="40px" src="images/simbolo_keyko.jpg"></td>
                        <td>${a.P2 ?? '-'}</td>
                      </tr>
                      <tr><td colspan="2">VOTOS EN BLANCO</td><td>${a.VotosBlancos ?? '-'}</td></tr>
                      <tr><td colspan="2">VOTOS NULOS</td><td>${a.VotosNulos ?? '-'}</td></tr>
                      <tr><td colspan="2">VOTOS IMPUGNADOS</td><td>${a.VotosImpugnados ?? '-'}</td></tr>
                      <tr><td colspan="2">TOTAL DE VOTOS EMITIDOS</td><td>${a.TotalVotantes ?? '-'}</td></tr>
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>`;
}

// Buscar con Enter
document.getElementById('nroMesa').addEventListener('keydown', function(e) {
    if (e.key === 'Enter') actas_bscarPrNmroMesa(document.getElementById('myform'));
});
