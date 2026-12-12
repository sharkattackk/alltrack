import client from './client.js'

const passwordsApi = {
  status: (options) => client.get('/passwords/status', options),
  initialize: (masterPassword) => client.post('/passwords/init', { master_password: masterPassword }),
  unlock: (masterPassword) => client.post('/passwords/unlock', { master_password: masterPassword }),
  lock: () => client.post('/passwords/lock'),
  sync: () => client.post('/passwords/sync'),
  listEntries: (options) => client.get('/passwords/entries', options),
  createEntry: (payload) => client.post('/passwords/entries', payload),
  updateEntry: (id, payload) => client.patch(`/passwords/entries/${id}`, payload),
  deleteEntry: (id) => client.delete(`/passwords/entries/${id}`),
  revealPassword: (id) => client.get(`/passwords/entries/${id}/password`),
}

export default passwordsApi
