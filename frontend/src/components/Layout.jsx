import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'
import Toast from './Toast'

const Layout = () => {
  return (
    <div className='d-flex flex-column min-vh-100'>
      <Navbar />

      <main className='flex-grow-1'>
        <Outlet />
      </main>

      <Footer />
      <Toast />
    </div>
  )
}

export default Layout
