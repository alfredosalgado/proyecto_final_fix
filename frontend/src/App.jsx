import { BrowserRouter as Router } from 'react-router-dom'
import { AppRoutes } from './routes'
import Toast from './components/Toast'

const App = () => {
  return (
    <Router>
      <div className='App'>
        <AppRoutes />
        <Toast />
      </div>
    </Router>
  )
}

export default App
