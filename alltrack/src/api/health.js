import client from './client.js'

export default function getHealth(options) {
  return client.get('/health', options)
}
