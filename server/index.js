import express from 'express'
import { ObjectId } from 'mongodb'
import { connectDb, db } from './db.js'
import { toNodeHandler } from 'better-auth/node'
import { auth, readSession } from './auth.js'

const app = express()
const port = Number(process.env.PORT) || 3000

app.all('/api/auth/*splat', toNodeHandler(auth))
app.use(express.json())

function readContent(request, maxLength) {
  return request.body?.content
}

app.post('/api/posts', async (request, response) => {
  //글 저장 API
  //1. 세션 검증 / 예외처리
  const session = await readSession(request)
  const content = readContent(request)

  if (!session) {
    return response.status(401).json({message: '로그인이 필요한 기능입니다.'})
  }

  if (!content) {
    return response.status(400).json({message: '글이 없습니다.'})
  }

  //2. 글저장
  const post = {
    userId: session.user.id,
    content: content,
    createdAt: new Date()
  }

  // DB에 실제로 넣어준다
  const result = await db.collection('posts').insertOne(post)
  response.status(201).json({
    _id: result.insertedId,
    userId: post.userId,
    content: post.content,
    createdAt: post.createdAt
  })

  
})

app.post('/api/posts/:postId/comments', async (request, response) => {
  const session = await readSession(request)
  const postId = toObjectId(request.params.postId)
  const content = readContent(request)

  if (!session || !postId || !content) return response.status(401).json({message: 'Something went wrong!!'})
  
  // 원래는 위와 같은 에러 처리 몇개 더 해줌. !postId / !content 상황

  //게시글 존재 확인
  const postExists = await db.collection('posts').findOne({ _id: postId })
  if (!postExists) return response.status(404).json({ message: '게시글이 없습니다.'})

  const comment = {
    postId,
    userId: session.user.id,
    content,
    createdAt: new Date()
  }

  const result = await db.collection('comments').insertOne(comment)
  response.status(201).json({
    _id: result.insertedId,
    postId: comment.postId,
    userId: comment.userId,
    content: comment.content,
    createdAt: comment.createdAt
  })
})

function toObjectId(id) {
  return ObjectId.isValid(id) ? new ObjectId(id) : null
}

async function readAuthor(userId) {
  //1명 사용자 가져오기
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
  //1개의 글 가져와서 주물딱
  const comments = await db.collection('comments').find({postId: post._id}).sort({createdAt: -1}).toArray()

  const commentsWithAuthors = []

  for (const comment of comments) {
    const author = await readAuthor(comment.userId)

    commentsWithAuthors.push({
      _id: comment._id,
      postId: comment.postId,
      userId: comment.userId,
      content: comment.content,
      createdAt: comment.createdAt,
      author,
    })
  }


  const author = await readAuthor(post.userId)
  return {
    _id: post._id,
    userId: post.userId,
    content: post.content,
    createdAt: post.createdAt,
    author: author,
    comments: commentsWithAuthors
  }
}

async function readPosts(userId) {
  //여러개의 글 가져오기: userId 가 있으면 해당 유저의 데이터만 리턴 하도록. userId 가 없으면 그냥 현재처럼 전체 데이터를 리턴하도록
  let filter = {}

  if (userId) {
    filter = { userId: userId }
  }
  
  const posts = await db.collection('posts').find(filter).sort({createdAt: -1}).toArray()

  const postsWithAuthor = []
  for (const post of posts) {
    const postWithAuthor = await readPost(post)
    postsWithAuthor.push(postWithAuthor)
  }

  return postsWithAuthor

}

app.get('/api/users/:userId/posts', async (request, response) => {
  const user = await readAuthor(request.params.userId)

  if (!user) {
    return response.status(404).json({message: '사용자고 꼭 필요합니다!~'})
  }

  response.json({
    user,
    posts: await readPosts(user.id)
  })
})

app.get('/api/posts', async (request, response) => {
  response.json({ posts: await readPosts() })
})


await connectDb()

app.listen(port, () => {
  console.log(`API 서버: http://localhost:${port}`)
})