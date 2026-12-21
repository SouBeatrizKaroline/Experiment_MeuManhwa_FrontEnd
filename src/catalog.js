export const limits = { obra: 140, imagem: 2048, sinopse: 3000, opiniao: 1500 }

export function validCover(value) {
  if (typeof value !== 'string' || !/^https?:\/\//i.test(value) || /[\s\\]/.test(value)) return false
  try {
    const url = new URL(value)
    return Boolean(url.hostname && !url.username && !url.password)
  } catch {
    return false
  }
}

export function isBook(value) {
  return (
    typeof value?._id === 'string' &&
    value._id.length > 0 &&
    typeof value.obra === 'string' &&
    value.obra.trim().length > 0 &&
    typeof value.opiniao === 'string' &&
    typeof value.sinopse === 'string'
  )
}

export function readSaved() {
  try {
    const items = JSON.parse(localStorage.getItem('meu-manhwa:lista') || '[]')
    return Array.isArray(items) ? items.filter(isBook) : []
  } catch {
    return []
  }
}

function normalize(text) {
  return text.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
}

export function findBooks(items, query, order) {
  const term = normalize(query)
  const results = items.filter((item) => normalize(item.obra + ' ' + item.sinopse).includes(term))
  if (order === 'title') results.sort((a, b) => a.obra.localeCompare(b.obra, 'pt-BR'))
  return results
}

export function prepend(items, book) {
  return [book, ...items.filter((item) => item._id !== book._id)]
}
