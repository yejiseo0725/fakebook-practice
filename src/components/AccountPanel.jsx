import { useState } from "react"
import { ClipLoader } from "react-spinners"
import { authClient } from "../../auth-client" 
import { Link } from "react-router-dom"

export default function AccountPanel() {
    const { data: session, isPending } = authClient.useSession()
    const [message, setMessage] = useState('')

    // 회원가입 버튼이 클릭되면 회원 가입을 실제로 시켜준다.
    async function signUp(event) {
        event.preventDefault()
        const form = event.currentTarget
        const fields = new FormData(form)
        const email = fields.get('email')
        const {error} = await authClient.signUp.email({
            name: email,
            email,
            password: fields.get('password')
        })

        if (error) {
            return setMessage(error.message)
        }
        form.reset()
    }

    // 로그아웃 기능
    async function signOut() {
        await authClient.signOut()
        setMessage('')
    }

    async function signIn(event) {
        event.preventDefault
        const form = event.currentTarget
        const fields = new FormData(form)
        const {error} = await authClient.signIn.email({
            email: fields.get('email'),
            password: fields.get('password')
        })

        if (error) {
            setMessage('로그인 정보에 문제가 있습니다. 다시 확인 해 주세요.')
        }

        form.reset()
    }

    // 로그인 관련 통신 중인지 여부 알기
    if(isPending) {
        return <ClipLoader></ClipLoader>
    }

    // 로그인 통신 종료, 그래서 로그인이 맞는지 아닌지 여부 알기
    if(session) {
        return (
            <section>
                <h2>내 정보</h2>
                <p>
                    <Link to={`/users/${session.user.id}`}>
                        {session.user.email}
                    </Link>
                </p>
                <button onClick={signOut}>로그아웃</button>
            </section>
        )
    }

    // 로그아웃 상태일 때 화면
    return (
        <>
            <section>
                <h2>회원가입</h2>
                <form onSubmit={signUp}>
                    <label htmlFor="email">이메일 아이디
                        <input type="text" name="email" required/>
                    </label>
                    <label htmlFor="password">비밀번호
                        <input type="password" name="password" minLength="8" required/>
                    </label>
                    <button>회원가입</button>
                </form>
                <p>{message}</p>
            </section>

            <section>
                <h2>로그인</h2>
                <form onSubmit={signIn}>
                    <label htmlFor="login-email">이메일 아이디
                        <input type="text" name="email" id="login-email" required />
                    </label>
                    <label htmlFor="login-password">비밀번호
                        <input type="password" name="password" id="login-password" required />
                    </label>
                    <button>로그인</button>
                </form>
            </section>

            <p>{message}</p>
        </>
    )
}