// Vite 개발 서버(5173) 자체의 동작 방식을 설정하는 파일
// 백엔드(3000) 와 프론트엔드(5173) 를 연결하기 위해 설정을 추가한 것

import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  
  // 프론트엔드(5173)이 /api 로 시작하는 주소로 요청을 보내면,
  // 백엔드(3000) 로 대신 전달해 줘
  server: {
    proxy: {
      '/api': 'http://localhost:3000'
    }
  }
})
