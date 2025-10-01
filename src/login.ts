import './style.css'
import './auth-styles.css'
import { signIn, checkAuth } from './auth'

document.addEventListener('DOMContentLoaded', async () => {
  const isAuthenticated = await checkAuth()
  if (isAuthenticated) {
    window.location.href = '/fleet.html'
    return
  }

  setupLoginForm()
})

function setupLoginForm() {
  const form = document.getElementById('loginForm') as HTMLFormElement
  form.addEventListener('submit', handleLogin)
}

async function handleLogin(e: Event) {
  e.preventDefault()

  const email = (document.getElementById('email') as HTMLInputElement).value
  const password = (document.getElementById('password') as HTMLInputElement).value
  const errorMessage = document.getElementById('errorMessage')!
  const submitBtn = (e.target as HTMLFormElement).querySelector('button[type="submit"]') as HTMLButtonElement

  errorMessage.style.display = 'none'
  submitBtn.disabled = true
  submitBtn.textContent = 'Signing in...'

  try {
    await signIn(email, password)
    window.location.href = '/fleet.html'
  } catch (error: any) {
    console.error('Login error:', error)
    errorMessage.textContent = error.message || 'Invalid email or password'
    errorMessage.style.display = 'block'
    submitBtn.disabled = false
    submitBtn.textContent = 'Sign In'
  }
}
