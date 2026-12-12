import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authAPI } from '../services/api'
import { useAuthStore } from '../store/store'
import { motion, useReducedMotion } from 'framer-motion'
import { Mail, Lock, Globe, Sparkles } from 'lucide-react'
import { AnimatedWorldMap } from '../components/AnimatedWorldMap'
import { PageTransitionLink, usePageTransition } from '../components/PageTransition'

export const Login = () => {
  const { isTransitioning, isRevealing } = usePageTransition()
  const prefersReducedMotion = useReducedMotion()
  const navigate = useNavigate()
  const { setToken, setUser } = useAuthStore()
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await authAPI.login(formData)
      const { access_token, user_id } = response.data

      setToken(access_token)
      setUser({ id: user_id, email: formData.email })
      localStorage.setItem('token', access_token)
      localStorage.setItem('user', JSON.stringify({ id: user_id, email: formData.email }))

      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.detail || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-slate-950 text-white md:flex-row">
      {/* Left Side: Illustration & Branding */}
      <div className="relative flex min-h-[300px] items-center justify-center overflow-hidden p-8 sm:p-12 md:min-h-screen md:w-1/2">
        <AnimatedWorldMap />

        <div className="relative z-10 max-w-lg text-center">
          <motion.img
            src="/images/chibi-travel-adventure.gif"
            alt="Illustrated travelers walking with suitcases through a bright travel destination"
            loading="eager"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: prefersReducedMotion ? 0 : 0.7, ease: 'easeOut' }}
            className="mx-auto mb-6 block aspect-[3/2] w-full max-w-[390px] rounded-3xl border border-white/35 object-cover shadow-2xl shadow-slate-950/35"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-slate-950/30 px-4 py-2 text-xs font-bold text-sky-100/80 backdrop-blur-sm sm:mb-8"
          >
            <Globe className="w-4 h-4 text-sky-200" /> EXPLORE THE WORLD
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-5 text-4xl font-extrabold leading-tight text-white drop-shadow-lg sm:text-5xl"
          >
            Your journey starts with a <span className="text-sky-300 italic">single click.</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-base font-medium leading-relaxed text-white/80 sm:text-lg"
          >
            Experience the future of travel planning with our AI-powered itinerary engine.
          </motion.p>

        </div>
      </div>

      {/* Right Side: Login Form */}
      <div className="flex flex-1 items-center justify-center border-slate-200/80 bg-gradient-to-br from-slate-50 via-sky-50 to-white p-8 text-slate-900 md:border-l md:p-12">
        <div className="w-full max-w-md">
          <motion.div
            initial={isTransitioning ? { opacity: 0, y: 24 } : { opacity: 1, y: 0 }}
            animate={isRevealing ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: prefersReducedMotion ? 0 : 0.75, ease: 'easeOut' }}
            className="space-y-8"
          >
            <div className="flex justify-between items-center mb-12">
              <Link to="/" className="flex items-center gap-2 group">
                <div className="p-2 bg-primary text-white rounded-xl group-hover:bg-primary-dark transition-colors">
                  <Globe className="w-6 h-6" />
                </div>
                <span className="text-xl font-bold tracking-tight text-slate-900">Travel<span className="text-sky-600">Planner</span></span>
              </Link>
            </div>

            <div className="space-y-3">
              <h1 className="text-4xl font-extrabold tracking-tight text-slate-900">Welcome back</h1>
              <p className="font-medium text-slate-600">Please enter your details to sign in.</p>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-2xl border border-red-300/25 bg-red-400/10 p-4 text-sm font-bold text-red-200"
              >
                {error}
              </motion.div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="px-1 text-xs font-black uppercase tracking-widest text-slate-600">Email Address</label>
                <div className="relative group">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 transition-colors group-focus-within:text-sky-600" />
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 py-4 pl-12 pr-6 font-semibold text-slate-900 shadow-sm shadow-slate-900/[0.03] placeholder:text-slate-400 transition-all focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-400/15"
                    placeholder="name@company.com"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="px-1">
                  <label className="text-xs font-black uppercase tracking-widest text-slate-600">Password</label>
                </div>
                <div className="relative group">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400 transition-colors group-focus-within:text-sky-600" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-slate-200 bg-white/90 py-4 pl-12 pr-6 font-semibold text-slate-900 shadow-sm shadow-slate-900/[0.03] placeholder:text-slate-400 transition-all focus:border-sky-400 focus:outline-none focus:ring-4 focus:ring-sky-400/15"
                    placeholder="Enter your password"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full btn-primary py-4 px-8 text-lg shadow-xl shadow-primary/20 flex items-center justify-center gap-3"
              >
                {loading ? <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : <><Sparkles className="w-5 h-5" /> Sign In</>}
              </button>
            </form>

            <div className="border-t border-white/10 pt-8 text-center">
              <p className="font-medium text-slate-600">
                Don't have an account?{' '}
                <PageTransitionLink to="/register" className="font-bold text-sky-700 transition-colors hover:text-sky-800">
                  Create Account
                </PageTransitionLink>
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}

