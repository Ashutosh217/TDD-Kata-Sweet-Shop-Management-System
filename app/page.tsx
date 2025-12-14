'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { FiShoppingBag, FiTrendingUp, FiUsers, FiZap, FiCheckCircle, FiShield } from 'react-icons/fi'
import { createSupabaseClient } from '@/lib/supabase/client'
import LoginForm from '@/components/auth/LoginForm'
import RegisterForm from '@/components/auth/RegisterForm'

export default function Home() {
  const [isLogin, setIsLogin] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const supabase = createSupabaseClient()

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        setIsAuthenticated(true)
        router.push('/dashboard')
      }
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) {
        setIsAuthenticated(true)
        router.push('/dashboard')
      } else {
        setIsAuthenticated(false)
      }
    })

    return () => subscription.unsubscribe()
  }, [router])

  if (isAuthenticated) {
    return null
  }

  const features = [
    {
      icon: <FiShoppingBag className="w-6 h-6" />,
      title: 'Real-Time Inventory',
      desc: 'Track every sweet, candy, and treat with instant stock updates.',
      color: 'from-pink-400 to-purple-400',
    },
    {
      icon: <FiTrendingUp className="w-6 h-6" />,
      title: 'Smart Analytics',
      desc: 'Beautiful insights and sales data to make better decisions.',
      color: 'from-cyan-400 to-blue-400',
    },
    {
      icon: <FiUsers className="w-6 h-6" />,
      title: 'Team Management',
      desc: 'Role-based access control for admins and staff members.',
      color: 'from-yellow-400 to-orange-400',
    },
    {
      icon: <FiZap className="w-6 h-6" />,
      title: 'Lightning Fast',
      desc: 'Optimized performance for smooth, responsive experience.',
      color: 'from-green-400 to-emerald-400',
    },
  ]

  const benefits = [
    'Instant stock updates',
    'Secure authentication',
    'Beautiful UI/UX',
    'Mobile responsive',
    'Admin controls',
    'Purchase tracking',
  ]

  return (
    <main className="min-h-screen relative overflow-hidden">
      {/* Animated background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
          }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute -left-20 top-20 h-96 w-96 rounded-full bg-gradient-to-br from-[#ff7bd8]/40 to-[#7ce7ff]/30 blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.3, 0.6, 0.3],
          }}
          transition={{ duration: 10, repeat: Infinity, delay: 1 }}
          className="absolute right-0 bottom-0 h-[500px] w-[500px] rounded-full bg-gradient-to-tr from-[#f8e16c]/40 to-[#ffb86b]/30 blur-3xl"
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 lg:px-12 py-8 md:py-12 relative">
        {/* Hero Section */}
        <div className="flex flex-col lg:flex-row gap-10 lg:gap-16 items-center mb-16 lg:mb-24">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="flex-1 w-full space-y-6 lg:space-y-8"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <span className="pill w-fit shadow-sm mb-6">
                <span className="h-2 w-2 rounded-full bg-[#ff7bd8] inline-block" />
                Sweet Shop Management System
              </span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-4xl md:text-5xl lg:text-7xl font-extrabold leading-tight"
            >
              <span className="glow-title">Run your candy empire</span>
              <br />
              <span className="text-white/90">with confidence</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-lg md:text-xl text-[var(--muted)] max-w-2xl leading-relaxed"
            >
              A delightful, professional-grade dashboard for managing your sweet shop inventory,
              sales, and team. Beautiful design meets powerful functionality.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl"
            >
              {benefits.map((benefit, index) => (
                <motion.div
                  key={benefit}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.6 + index * 0.1 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <FiCheckCircle className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                  <span className="text-white/80">{benefit}</span>
                </motion.div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right Auth Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="flex-1 w-full max-w-md lg:max-w-lg"
          >
            <div className="glass-strong rounded-3xl p-6 md:p-8 soft-shadow shine-border">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <p className="text-sm text-[var(--muted)]">Welcome back</p>
                  <h2 className="text-2xl md:text-3xl font-bold">Sweet Shop Portal</h2>
                </div>
                <span className="badge-soft text-xs md:text-sm">
                  <FiShield className="w-3 h-3" />
                  Secure
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-5">
                <button
                  type="button"
                  onClick={() => setIsLogin(true)}
                  className={`py-3 px-4 rounded-xl font-semibold transition-all ${
                    isLogin ? 'primary-button text-black' : 'ghost-button'
                  }`}
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => setIsLogin(false)}
                  className={`py-3 px-4 rounded-xl font-semibold transition-all ${
                    !isLogin ? 'primary-button text-black' : 'ghost-button'
                  }`}
                >
                  Register
                </button>
              </div>

              <div className="divider mb-5" />
              {isLogin ? <LoginForm /> : <RegisterForm />}
            </div>
            <p className="text-center text-sm text-[var(--muted)] mt-4">
              Trusted by sweet shops and bakeries worldwide
            </p>
          </motion.div>
        </div>

        {/* Features Section */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.6 }}
          className="mb-16"
        >
          <div className="text-center mb-12">
            <span className="pill mx-auto mb-4">
              <FiZap className="w-4 h-4" />
              Features
            </span>
            <h2 className="text-3xl md:text-4xl font-bold mb-3">
              Everything you need to succeed
            </h2>
            <p className="text-[var(--muted)] text-lg max-w-2xl mx-auto">
              Powerful features designed for modern sweet shop management
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1 + index * 0.1 }}
                className="glass-card rounded-2xl p-6 shine-border hover:scale-105 transition-transform cursor-pointer"
              >
                <div
                  className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-4 text-white`}
                >
                  {feature.icon}
                </div>
                <h3 className="text-lg font-bold mb-2">{feature.title}</h3>
                <p className="text-sm text-[var(--muted)]">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </main>
  )
}
