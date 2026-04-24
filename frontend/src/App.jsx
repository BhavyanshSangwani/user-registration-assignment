import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Register from './pages/Register'
import Display from './pages/Display'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/display" element={<Display />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App