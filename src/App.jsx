import { BrowserRouter, Link, Route, Routes } from "react-router-dom"
import FeedPage from './pages/FeedPage'
import AccountPanel from './components/AccountPanel'

export default function App() {
  return (
    <>
      <BrowserRouter>

        <header>
          <h1>
            <Link to="/">Fakebook</Link>
          </h1>
          <AccountPanel></AccountPanel>
        </header>
      
        <main>
          <Routes>
            <Route path="/" element={<FeedPage />}></Route>
            <Route path="users/:userId" element={<FeedPage />}></Route>
            <Route path="*" element={<p>페이지가 없습니다.</p>}></Route>
          </Routes>
        </main>

      </BrowserRouter>
    </>
  )
}