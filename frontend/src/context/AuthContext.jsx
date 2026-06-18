import { createContext, useContext, useReducer, useEffect } from 'react'
import client from '../api/client'

const AuthContext = createContext(null)

const initialState = {
  user: null,
  token: null,
  isAuthenticated: false,
  loading: true,
}

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return {
        ...state,
        user: action.payload.user,
        token: action.payload.token,
        isAuthenticated: true,
        loading: false,
      }
    case 'LOGOUT':
      return {
        ...state,
        user: null,
        token: null,
        isAuthenticated: false,
        loading: false,
      }
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState)

  useEffect(() => {
    const token = localStorage.getItem('token')
    if (!token) {
      dispatch({ type: 'SET_LOADING', payload: false })
      return
    }
    client.get('/auth/me')
      .then((res) => {
        dispatch({ type: 'LOGIN', payload: { token, user: res.data } })
      })
      .catch(() => {
        localStorage.removeItem('token')
        dispatch({ type: 'LOGOUT' })
      })
  }, [])

  const login = (token, user) => {
    localStorage.setItem('token', token)
    dispatch({ type: 'LOGIN', payload: { token, user } })
  }

  const logout = () => {
    localStorage.removeItem('token')
    dispatch({ type: 'LOGOUT' })
  }

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
