import * as wallet from './app/api/wallet/route'
import * as launches from './app/api/launches/route'

export default {
  async fetch(request: Request) {
    const path = new URL(request.url).pathname
    const route = path === '/api/wallet' ? wallet : path === '/api/launches' ? launches : null
    if (!route) return new Response('Not found', {status:404})
    if (request.method === 'GET') return route.GET(request)
    if (request.method === 'POST') return route.POST(request)
    return new Response(null, {status:405, headers:{Allow:'GET, POST'}})
  }
}
