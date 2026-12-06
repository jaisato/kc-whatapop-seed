import { expect, test } from '@playwright/test';

// La API (server.mjs) vista desde fuera de la aplicación. Solo usa el contexto de peticiones de
// Playwright, sin abrir el navegador.
const API = 'http://localhost:5000';
const CALLBACK = 'leerDatosAjenos';

// json-server responde con res.jsonp(): con ?callback=, la respuesta era JavaScript que llamaba a
// esa función con los datos, y un <script src> de cualquier web leía db.json sin pasar por CORS.
test('?callback= no convierte la respuesta en JSONP', async ({ request }) => {
  for (const ruta of ['/db', '/products', '/products/3', '/users/1', '/no-existe']) {
    const respuesta = await request.get(`${API}${ruta}?callback=${CALLBACK}`);

    expect(respuesta.headers()['content-type'], ruta).toMatch(/^application\/json/);
    expect(await respuesta.text(), ruta).not.toContain(CALLBACK);
  }
});

test('los filtros siguen funcionando con ?callback=', async ({ request }) => {
  const sin = await (await request.get(`${API}/products?state=sold`)).json();
  const con = await (await request.get(`${API}/products?state=sold&callback=${CALLBACK}`)).json();

  expect(con).toEqual(sin);
});

// Un <img> o un fetch no-cors de otra web llegan sin Origin; el navegador sí manda Sec-Fetch-Site.
// Con un filtro _like de backtracking catastrófico, una sola petición así colgaba la API.
test('una petición de otro sitio se rechaza antes de llegar a json-server', async ({ request }) => {
  const respuesta = await request.get(`${API}/products?description_like=([^<]*)*$x`, {
    headers: { 'Sec-Fetch-Site': 'cross-site', 'Sec-Fetch-Mode': 'no-cors' },
    timeout: 5_000,
  });

  expect(respuesta.status()).toBe(403);
});

test('la aplicación (mismo sitio) y la barra de direcciones siguen llegando', async ({
  request,
}) => {
  for (const sitio of ['same-site', 'same-origin', 'none']) {
    const respuesta = await request.get(`${API}/products/3`, {
      headers: { 'Sec-Fetch-Site': sitio },
    });

    expect(respuesta.status(), sitio).toBe(200);
  }
});
