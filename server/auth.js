import { mongodbAdapter } from '@better-auth/mongo-adapter'
import { betterAuth } from 'better-auth'
import { fromNodeHeaders } from 'better-auth/node'
import { client, db } from './db.js'

export const auth = betterAuth({
  appName: 'Fakebook',
  database: mongodbAdapter(db, {
    client,
    transaction: false
  }),
  emailAndPassword: {
    enabled: true
  },
  baseURL: {
    allowedHosts: ['localhost:*', '127.0.0.1:*'],
    fallback: 'http://localhost:3000/',
    protocol: 'http'
  }
})

export async function readSession(request) {
  return auth.api.getSession({
    headers: fromNodeHeaders(request.headers)
  })
}