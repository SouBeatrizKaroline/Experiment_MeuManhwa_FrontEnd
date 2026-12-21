import test from 'node:test'
import assert from 'node:assert/strict'
import { findBooks, prepend, validCover, readSaved } from '../src/catalog.js'
import { loadCatalog, recommend } from '../src/api.js'

const book = {
  _id: '123',
  obra: 'Céu',
  sinopse: 'A estação das chuvas',
  opiniao: 'Gostei.',
  imagem: 'https://example.org/1',
}
const other = { ...book, _id: '456', obra: 'Água', sinopse: 'Rio' }

test('busca por título e sinopse sem exigir acentos ou maiúsculas', () => {
  assert.deepEqual(findBooks([book, other], ' CEU '), [book])
  assert.deepEqual(findBooks([book, other], 'estacao'), [book])
  assert.deepEqual(findBooks([book], 'sol'), [])
})

test('ordena sem modificar a lista e evita duplicatas após publicar', () => {
  const list = [book, other]
  assert.deepEqual(findBooks(list, '', 'title'), [other, book])
  assert.deepEqual(list, [book, other])
  assert.deepEqual(prepend(list, other), [other, book])
})

test('valida o link da capa', () => {
  assert.equal(validCover(book.imagem), true)
  for (const url of ['', null, 'file:///x', 'data:image/png,x', 'https://x:y@site.com', 'https://a b']) {
    assert.equal(validCover(url), false)
  }
})

test('tolera dados locais corrompidos ou indisponíveis', (t) => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  })
  const storage = { getItem: () => '{' }
  Object.defineProperty(globalThis, 'localStorage', { configurable: true, value: storage })
  assert.deepEqual(readSaved(), [])
  storage.getItem = () => JSON.stringify([null, book])
  assert.deepEqual(readSaved(), [book])
  storage.getItem = () => {
    throw new Error('indisponível')
  }
  assert.deepEqual(readSaved(), [])
})

test('trata respostas da API e só confirma uma indicação válida', async (t) => {
  const mock = t.mock.method(globalThis, 'fetch', async () => Response.json([book, null, other]))
  assert.deepEqual(await loadCatalog(), [other, book])
  mock.mock.mockImplementation(async () => Response.json({ error: 'Campo inválido' }, { status: 400 }))
  await assert.rejects(recommend(book), /Campo inválido/)
  mock.mock.mockImplementation(async () => new Response('erro', { status: 503 }))
  await assert.rejects(recommend(book), /confirmar/)
  mock.mock.mockImplementation(async () => Response.json({}))
  await assert.rejects(recommend(book), /confirmar/)
  await assert.rejects(loadCatalog(), /inesperada/)
  mock.mock.mockImplementation(async (_, options) => {
    assert.equal(options.method, 'POST')
    assert.deepEqual(JSON.parse(options.body), book)
    return Response.json(book, { status: 201 })
  })
  assert.deepEqual(await recommend(book), book)
})
