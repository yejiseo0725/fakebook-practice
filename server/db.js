import { MongoClient } from 'mongodb'

export const client = new MongoClient('mongodb://127.0.0.1:27017')

export const db = client.db('fakebook')

export async function connectDb() {
    await client.connect()
}

export async function closeDb() {
    await client.close()
}