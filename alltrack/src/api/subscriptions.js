import client from './client.js'

const subscriptionsApi = {
  list: (options) => client.get('/subscriptions', options),
  get: (id, options) => client.get(`/subscriptions/${id}`, options),
  create: (payload) => client.post('/subscriptions', payload),
  update: (id, payload) => client.patch(`/subscriptions/${id}`, payload),
  remove: (id) => client.delete(`/subscriptions/${id}`),
}

export default subscriptionsApi
