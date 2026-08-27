import express from 'express'
import { ObjectId } from 'mongodb'
import { connectDb, db } from './db.js'
import { toNodeHandler } from 'better-auth/node'
import { auth, readSession } from './auth.js'

const app = express()
const port = Number(process.env.PORT) | 3000

app.all('/api/auth/*splat', toNodeHandler(auth))
app.use(express.json())

function readContent(request, maxLength) {
    return request.body?.content
}

app.post('/api/posts', async (request, response) => {
    // 글 저장 API
    // 1. 세션 검증 / 예외 처리
    const session = await readSession(request)
    const content = readContent(request)

    if (!session) {
        return response.status(401).json({message: '로그인이 필요한 기능입니다.'})
    }
})

function toObjectId(id) {
    return ObjectId.isValid(id) ? new ObjectId(id) : null
}

async function readAuthor(userId) {
    const userObjectId = toObjectId(userId)

    if (!userObjectId) {
        return null
    }

    const user = await db.collection('user').findOne({_id: userObjectId})

    if (!user) {
        return null
    }

    return {
        id: user._id.toString(),
        email: user.email
    }
}

async function readPost(post) {
    // 1개의 글 가져와서 쭈물딱
    const comments = await db.collection('comments').find({postId: post._id}).sort({createdAt: -1}).toArray()

    const commentsWithAuthours = []

    for (const comment of comments) {
        const author = await readAuthor(comment.userId)
    
        commentsWithAuthours.push({
            _id: comment._id,
            postId: comment.postId,
            userId: comment.userId,
            content: comment.content,
            createdAt: comment.createdAt,
            author: author
        })
    }

    const author = await readAuthor(post.userId)
    return {
        _id: post._id,
        userId: post.userId,
        content: post.content,
        createdAt: post.createdAt,
        author: author,
        comments: commentsWithAuthours
    }
}

async function readPosts() {
    const posts = await db.collection('posts').find().sort({createdAt: -1}).toArray()

    const postsWithAuthor = []
    for (const post of posts) {
        const postWithAuthor = await readPost(post)
        postsWithAuthor.push(postWithAuthor)
    }

    return postsWithAuthor
}

app.get('/api/posts', async (request, response) => {
    response.json({ posts: await readPosts() })
})

await connectDb()

app.listen(port, () => {
    console.log(`API 서버: http://localhost:${port}`)
})

