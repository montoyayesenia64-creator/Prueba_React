import test from 'node:test';
import assert from 'node:assert/strict';
import {
  decodePersistentValue,
  readPersistentValue,
  writePersistentValue,
} from '../src/utils/persistence.js';

function memoryStorage(initial = {}) {
  const data = new Map(Object.entries(initial));
  const writes = [];
  return {
    data,
    writes,
    getItem: key => data.get(key) ?? null,
    setItem(key, value) {
      writes.push([key, value]);
      data.set(key, value);
    },
  };
}

test('una clave nueva admite la semilla y una colección vacía existente se conserva', () => {
  const seed = [{ id: 'inicial' }];
  const storage = memoryStorage({ orders: '[]' });
  assert.deepEqual(readPersistentValue('orders', seed, storage).value, []);
  assert.equal(writePersistentValue('new', seed, seed, storage).ok, true);
  assert.deepEqual(JSON.parse(storage.data.get('new')), seed);
  assert.equal(storage.data.get('orders'), '[]');
});

test('preferencias válidas mantienen campos adicionales y completan valores iniciales', () => {
  const initial = Object.freeze({ language: 'es-CO', symbol: '$' });
  const result = decodePersistentValue('{"symbol":"COP", "custom":true}', initial);
  assert.deepEqual(result.value, { language: 'es-CO', symbol: 'COP', custom: true });
  assert.equal(result.canPersist, true);
  assert.deepEqual(initial, { language: 'es-CO', symbol: '$' });
});

test('JSON corrupto y esquemas incompatibles quedan intactos ante lectura y escritura', () => {
  for (const raw of ['{incompleto', '', 'null', '{}', '"texto"', '42']) {
    const storage = memoryStorage({ orders: raw });
    assert.equal(readPersistentValue('orders', [], storage).canPersist, false);
    assert.equal(writePersistentValue('orders', [{ id: 'nuevo' }], [], storage).ok, false);
    assert.equal(storage.data.get('orders'), raw);
    assert.equal(storage.writes.length, 0);
  }
  for (const raw of ['[]', 'null', 'false']) {
    const storage = memoryStorage({ settings: raw });
    assert.equal(writePersistentValue('settings', { language: 'es' }, {}, storage).ok, false);
    assert.equal(storage.data.get('settings'), raw);
    assert.equal(storage.writes.length, 0);
  }
});

test('datos corrompidos después de la primera lectura tampoco se sobrescriben', () => {
  const storage = memoryStorage({ orders: '[{"id":"original"}]' });
  const read = readPersistentValue('orders', [], storage);
  assert.equal(read.canPersist, true);
  storage.data.set('orders', '{cambio-de-otra-pestana');
  assert.equal(writePersistentValue('orders', read.value, [], storage).ok, false);
  assert.equal(storage.data.get('orders'), '{cambio-de-otra-pestana');
  assert.equal(storage.writes.length, 0);
});

test('permisos denegados y cuota agotada se reportan sin ocultar el fallo ni cambiar datos', () => {
  const denied = { getItem() { throw new Error('denied'); } };
  assert.equal(readPersistentValue('orders', [], denied).error, 'unavailable');
  assert.equal(writePersistentValue('orders', [], [], denied).ok, false);

  const full = memoryStorage({ orders: '[{"id":"original"}]' });
  full.setItem = () => { throw new Error('quota'); };
  assert.equal(writePersistentValue('orders', [{ id: 'nuevo' }], [], full).ok, false);
  assert.equal(full.data.get('orders'), '[{"id":"original"}]');
});

test('un setter con tipo incorrecto no reemplaza datos válidos', () => {
  const storage = memoryStorage({ orders: '[{"id":"original"}]' });
  assert.equal(writePersistentValue('orders', { wrong: true }, [], storage).ok, false);
  assert.equal(storage.data.get('orders'), '[{"id":"original"}]');
  assert.equal(storage.writes.length, 0);
});
