import { useEffect, useState, useRef } from "react"
import { Link, useParams } from 'react-router-dom'
import { ClipLoader } from "react-spinners"
import { authClient } from "../../auth-client"

function formatDate(date) {
    return new Date(date).toLocaleString('ko-KR')
}

export default function FeedPage() {
    const { userId } = useParams()
    const [feed, setFeed] = useState(null)
    const { data: session } = authClient.useSession()
    const postInputRef = useRef(null)

    async function loadFeed() {

        let url = '/api/posts'

        if(userId) {
            url = `/api/users/${userId}/posts`
        }
        const response = await fetch(url)
        setFeed(await response.json())
    }

    useEffect(() => {
        setFeed(null)
        loadFeed()
    }, [userId])

    async function createPost(event) {
        event.preventDefault()
        await fetch('/api/posts', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ content: postInputRef.current.value })
        })

        postInputRef.current.value = ''
        await loadFeed()
    }

    async function createComment(event, postId) {
        event.preventDefault()
        const form = event.currentTarget
        const formData = new FormData(form)
        await fetch(`/api/posts/${postId}/comments`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json'},
            body: JSON.stringify({content: formData.get('content')})
        })
        form.reset()
        await loadFeed()
    }

    if (!feed) {
        return <ClipLoader></ClipLoader>
    }

    console.log(feed)

    return (
        <>
            <section>
                <h2>
                    {feed.user ? `${feed.user.email}의 피드` : '피드'}
                </h2>

                {session && !userId && (
                    <form onSubmit={createPost}>
                        <label htmlFor="post-content">새 글 작성
                            <textarea 
                                ref={postInputRef}
                                rows="4"
                                maxLength="1000" 
                                required 
                            />
                        </label>
                        <button>게시</button>
                    </form>
                )}

                {feed.posts.length === 0 && <p>아직 게시글이 없습니다.</p>}

                {feed.posts.map((post) => {
                    return <article key={post._id}>
                        <h3>{post.author ? (
                            <Link to={`/users/${post.author.id}`}>
                                {post.author.email}
                            </Link>
                        ): '익명'}</h3>
                        <p>
                            <small>{formatDate(post.createdAt)}</small>
                        </p>
                        <p>{post.content}</p>

                        <section>
                            <h4>댓글 {post.comments.length}개</h4>
                            {post.comments.map((comment) => (
                                <article key={comment._id}>
                                    <p>
                                        <strong>
                                            {comment.author ? comment.author.email : '익명'}
                                        </strong>
                                    </p>
                                    <p>
                                        <small>{formatDate(comment.createdAt)}</small>
                                    </p>
                                    <p>{comment.content}</p>
                                </article>
                            ))}

                            {session && (
                                <form onSubmit={(event) => {
                                    createComment(event, post._id)}}>
                                    <label>
                                        <input name="content" type="text" maxLength="300" required />
                                    </label>
                                    <button>댓글 등록</button>
                                </form>
                            )}
                        </section>
                    </article>
                })}
            </section>
        </>
    )
}