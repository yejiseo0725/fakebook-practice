import { useEffect, useState } from "react"
import { ClipLoader } from "react-spinners"

function formatDate(date) {
    return new Date(date).toLocaleString('ko-KR')
}

export default function FeedPage() {
    const [feed, setFeed] = useState(null)

    useEffect(() => {
        async function loadFeed() {
            const response = await fetch('/api/posts')
            setFeed(await response.json())
        }

        loadFeed()
    }, [])

    if (!feed) {
        return <ClipLoader></ClipLoader>
    }

    console.log(feed);

    return (
        <>
            <section>
                <h2>피드</h2>

                {feed.posts.length === 0 && <p>
                아직 게시글이 없습니다.</p>}

                {feed.posts.map((post) => {
                    return <article key={post._id}>
                        <h3>{post.author ? post.author.email : '익명'}</h3>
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
                        </section>
                    </article>
                })}
            </section>
        </>
    )
}