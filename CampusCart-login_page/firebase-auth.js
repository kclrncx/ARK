import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-app.js'
import {
  createUserWithEmailAndPassword,
  getAuth,
  reload,
  sendEmailVerification,
  signInWithEmailAndPassword,
  signOut,
  updateProfile
} from 'https://www.gstatic.com/firebasejs/13.5.0/firebase-auth.js'

const firebaseConfig = {
  apiKey: 'AIzaSyCvDhKjiV6CBfzKjp_L3i-tS6pgcxSIGlg',
  authDomain: 'campuscart-21f9b.firebaseapp.com',
  projectId: 'campuscart-21f9b',
  storageBucket: 'campuscart-21f9b.firebasestorage.app',
  messagingSenderId: '760907395257',
  appId: '1:760907395257:web:07988c6d37afa04dc2eb68',
  measurementId: 'G-F5EG0LKS5B'
}

const app = initializeApp(firebaseConfig)
const auth = getAuth(app)
const form = document.getElementById('form')
const errorMessage = document.getElementById('error-message')
const firstnameInput = document.getElementById('firstname-input')
const emailInput = document.getElementById('email-input')
const passwordInput = document.getElementById('password-input')
const submitButton = form.querySelector('button[type="submit"]')

form.addEventListener('valid-submit', async () => {
  errorMessage.classList.remove('success')
  submitButton.disabled = true

  try {
    if (firstnameInput) {
      const credential = await createUserWithEmailAndPassword(
        auth,
        emailInput.value.trim(),
        passwordInput.value
      )
      try {
        await updateProfile(credential.user, { displayName: firstnameInput.value.trim() })
        await sendEmailVerification(credential.user)
      } finally {
        await signOut(auth)
      }
      showMessage(`We sent a verification link to ${emailInput.value.trim()}. Verify your email, then log in.`, true)
    } else {
      const credential = await signInWithEmailAndPassword(
        auth,
        emailInput.value.trim(),
        passwordInput.value
      )
      await reload(credential.user)

      if (!credential.user.emailVerified) {
        try {
          await sendEmailVerification(credential.user)
        } finally {
          await signOut(auth)
        }
        showMessage('Your email is not verified yet. We sent a new verification link; open it before logging in.')
        return
      }

      showMessage(`Welcome back, ${credential.user.displayName || credential.user.email}.`, true)
    }
  } catch (error) {
    showMessage(getFriendlyError(error.code))
  } finally {
    submitButton.disabled = false
  }
})

function showMessage(message, success = false) {
  errorMessage.textContent = message
  errorMessage.classList.toggle('success', success)
}

function getFriendlyError(code) {
  const messages = {
    'auth/email-already-in-use': 'An account already exists for this email. Try logging in.',
    'auth/invalid-credential': 'Email or password is incorrect.',
    'auth/invalid-email': 'Enter a valid email address.',
    'auth/operation-not-allowed': 'Email and password sign-in is not enabled in Firebase yet.',
    'auth/too-many-requests': 'Too many attempts. Please wait a little and try again.',
    'auth/user-disabled': 'This account has been disabled.',
    'auth/weak-password': 'Choose a stronger password with at least 6 characters.'
  }

  return messages[code] || 'Could not complete that request. Check your connection and try again.'
}
