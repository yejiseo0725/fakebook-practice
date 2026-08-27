import { closeDb, connectDb, db } from './db.js'
import { auth } from './auth.js'

async function createUser(email) {
    const result = await auth.api.signUpEmail({
        body: {
            name: email,
            email: email,
            password: 'fakebook1234'
        }
    })
    return result.user.id
}

await connectDb()
await db.dropDatabase()

const minjiId = await createUser('minji@fakebook.test')
const junsuId = await createUser('junsu@fakebook.test')
const seoyeonId = await createUser('seoyeon@fakebook.test')

await db.collection('session').deleteMany({})

// 해당 사용자가 만든 Post 글 생성
async function createPost(userId, content, createAt) {
    await db.collection('posts').insertOne({
        userId,
        content,
        createAt
    })
}

await createPost(
    minjiId,
    '환영해요! 1번 글입니다.',
    new Date()
)

await createPost(
    junsuId,
    '2번 글입니다.',
    new Date()
)

await createPost(
    seoyeonId,
    '3번 글입니다....',
    new Date()
)


// 해당 Post 글에 달린 댓글 생성
const comments = [
    {
        postId: postId1,
        userId: minjiId,
        content: '1번 댓글입니다!',
        createdAt: new Date()
    },
    {
        postId: postId2,
        userId: junsuId,
        content: '2번 댓글입니다!',
        createdAt: new Date()
    },
    {
        postId: postId3,
        userId: seoyeonId,
        content: '3번 댓글입니다!',
        createdAt: new Date()
    },
    
]
await db.collection('comments').insertMany(comments)

// 종료
console.log('seeding 완료!')
await closeDb()