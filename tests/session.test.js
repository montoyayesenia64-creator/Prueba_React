import test from 'node:test';
import assert from 'node:assert/strict';
import { clearSession, getSession, normalizeRole, rolePath } from '../src/utils/session.js';

const storage = (entries = {}) => {
  const data = new Map(Object.entries(entries));
  return {
    getItem: key => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: key => data.delete(key),
  };
};
function setup(local = {}, session = {}) {
  globalThis.localStorage = storage(local);
  globalThis.sessionStorage = storage(session);
}

test('los roles históricos comparten las rutas canónicas', () => {
  for (const [role, expected] of Object.entries({ Administrador: 'admin', Admin: 'admin', Cliente: 'cliente', Operador: 'operario', Operario: 'operario', Técnico: 'tecnico', Tecnico: 'tecnico' })) {
    assert.equal(normalizeRole(role), expected);
    assert.equal(rolePath(role), '/' + expected);
  }
  assert.equal(normalizeRole('visitante'), null);
  assert.equal(rolePath(null), '/login');
});

test('la sesión actual prevalece y adapta los datos sin almacenar contraseña', () => {
  setup({ usuarioPrintSmart: JSON.stringify({ correo: 'CLIENTE@printsmart3d.com', rol: 'Cliente' }) }, { rolActual: 'Admin', clienteEmail: 'administrador@printsmart3d.com' });
  assert.equal(getSession().role, 'cliente');
  assert.equal(getSession().email, 'cliente@printsmart3d.com');
  assert.equal(getSession().contrasena, undefined);
});

test('el contrato legado se conserva únicamente cuando no hay sesión actual', () => {
  setup({}, { rolActual: 'Tecnico', clienteNombre: 'Perfil anterior', clienteEmail: 'tecnico@printsmart3d.com' });
  assert.equal(getSession().role, 'tecnico');
  assert.equal(getSession().name, 'Perfil anterior');
});

test('los datos corruptos no reactivan una sesión antigua ni se eliminan', () => {
  setup({ usuarioPrintSmart: '{invalido' }, { rolActual: 'Cliente', clienteEmail: 'cliente@printsmart3d.com' });
  assert.equal(getSession(), null);
  assert.equal(localStorage.getItem('usuarioPrintSmart'), '{invalido');
  setup({ usuarioPrintSmart: JSON.stringify({ rol: 'Admin', correo: 'sin-correo' }) });
  assert.equal(getSession(), null);
});

test('cerrar sesión conserva carrito, pedidos y claves ajenas', () => {
  setup({ usuarioPrintSmart: '{}', carritoPrintSmart: '[1]', 'printsmart.orders.v1': '[2]' }, { rolActual: 'Cliente', clienteNombre: 'Perfil', clienteEmail: 'cliente@printsmart3d.com', ajena: 'conservar' });
  clearSession();
  assert.equal(localStorage.getItem('usuarioPrintSmart'), null);
  assert.equal(sessionStorage.getItem('rolActual'), null);
  assert.equal(sessionStorage.getItem('clienteNombre'), null);
  assert.equal(sessionStorage.getItem('clienteEmail'), null);
  assert.equal(localStorage.getItem('carritoPrintSmart'), '[1]');
  assert.equal(localStorage.getItem('printsmart.orders.v1'), '[2]');
  assert.equal(sessionStorage.getItem('ajena'), 'conservar');
});
