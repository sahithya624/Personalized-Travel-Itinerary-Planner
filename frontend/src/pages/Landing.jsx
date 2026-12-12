import React, { useEffect, useState } from 'react'
import { PageTransitionLink } from '../components/PageTransition'
import { Zap, MapPin, Watch, Globe, Instagram, Facebook } from 'lucide-react'
import { motion, useReducedMotion } from 'framer-motion'
import { AnimatedWorldMap } from '../components/AnimatedWorldMap'

export const Landing = () => {
  const prefersReducedMotion = useReducedMotion()
  const [activeSection, setActiveSection] = useState('')
  useEffect(() => {
    const sections = ['features', 'how-it-works', 'about-us', 'contact-us']
      .map((sectionId) => document.getElementById(sectionId))
      .filter(Boolean)

    if (!('IntersectionObserver' in window) || sections.length === 0) return undefined

    const observer = new IntersectionObserver((entries) => {
      const visibleSections = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => Math.abs(a.boundingClientRect.top) - Math.abs(b.boundingClientRect.top))

      if (visibleSections[0]) setActiveSection(visibleSections[0].target.id)
    }, { rootMargin: '-20% 0px -60% 0px', threshold: 0 })

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [])

  const navLinkClass = (sectionId) => `relative rounded-full px-3 py-2 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200 ${
    activeSection === sectionId ? 'bg-white/10 text-sky-200' : 'text-white/80 hover:text-white'
  }`

  const features = [
    {
      icon: <Zap className="w-6 h-6" />,
      title: 'AI-Powered Planning',
      description: 'Personalized itineraries generated instantly using advanced AI models tailored to your taste.',
    },
    {
      icon: <MapPin className="w-6 h-6" />,
      title: 'Smart Route Optimization',
      description: 'Minimized travel time and maximum experience with algorithmically optimized routes.',
    },
    {
      icon: <span className="text-2xl font-black">â‚¹</span>,
      title: 'Budget-Conscious',
      description: 'Stay within your budget with real-time INR cost estimations and smart recommendations.',
    },
    {
      icon: <Watch className="w-6 h-6" />,
      title: 'Time Management',
      description: 'Perfect pacing for your travel style - choose between relaxed, moderate, or fast tracks.',
    },
  ]

  const teamMembers = [
    {
      initials: 'GN',
      name: 'G. Nagasahithya',
      description: 'Brings the big picture into focus, turning travel inspiration into plans that feel clear, personal, and full of possibility.',
    },
    {
      initials: 'GL',
      name: 'G. Likhitha',
      description: 'Cares about the details that make a journey feel effortless, from the first idea to the final itinerary.',
    },
    {
      initials: 'BS',
      name: 'B. Saritha',
      description: 'Keeps travelers at the heart of the experience, making each plan feel welcoming, practical, and memorable.',
    },
  ]

  const planningSteps = [
    {
      number: '01',
      title: 'Share your plans',
      description: 'Choose where and when you want to travel, along with your group size and daily budget.',
      icon: <MapPin className="h-6 w-6" />,
    },
    {
      number: '02',
      title: 'Make it your style',
      description: 'Pick the pace, travel style, and interests that make a trip feel like yours.',
      icon: <Globe className="h-6 w-6" />,
    },
    {
      number: '03',
      title: 'Explore your itinerary',
      description: 'Get a day-by-day plan with activity ideas, local food suggestions, and practical tips.',
      icon: <Zap className="h-6 w-6" />,
    },
  ]

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  }

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 }
  }

  return (
    <div className="relative isolate min-h-screen text-white selection:bg-primary/30">
      <div
        className="fixed inset-0 z-0 overflow-hidden bg-slate-950 pointer-events-none"
        aria-hidden="true"
      >
        <AnimatedWorldMap className="scale-110" showOverlay={false} />
        <div className="absolute inset-0 bg-slate-950/55" />
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/25 via-transparent to-slate-950/80" />
        <div className="absolute inset-y-0 left-0 w-full bg-gradient-to-r from-slate-950/45 via-transparent to-transparent" />
      </div>
      {/* Navigation */}
      <nav className="fixed inset-x-0 top-0 z-50 w-full px-6 py-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between rounded-3xl border border-transparent bg-transparent px-6 py-3 shadow-none">
            <div className="flex items-center space-x-2 group cursor-pointer">
              <div className="p-2 bg-primary text-white rounded-xl shadow-lg shadow-primary/20 transition-transform group-hover:rotate-12">
                <Globe className="w-5 h-5" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">Travel<span className="text-primary">Planner</span></span>
            </div>

            <div className="hidden md:flex items-center space-x-8">
              <a
                href="#features"
                className={navLinkClass('features')}
                aria-current={activeSection === 'features' ? 'location' : undefined}
                onClick={() => setActiveSection('features')}
              >Features</a>
              <a
                href="#how-it-works"
                className={navLinkClass('how-it-works')}
                aria-current={activeSection === 'how-it-works' ? 'location' : undefined}
                onClick={() => setActiveSection('how-it-works')}
              >How it works</a>
              <a
                href="#about-us"
                className={navLinkClass('about-us')}
                aria-current={activeSection === 'about-us' ? 'location' : undefined}
                onClick={() => setActiveSection('about-us')}
              >About Us</a>
              <a
                href="#contact-us"
                className={navLinkClass('contact-us')}
                aria-current={activeSection === 'contact-us' ? 'location' : undefined}
                onClick={() => setActiveSection('contact-us')}
              >Contact Us</a>
            </div>

            <div className="flex items-center space-x-4">
              <PageTransitionLink to="/login" className="text-white/85 hover:text-white text-sm font-bold transition-colors">Sign In</PageTransitionLink>
              <PageTransitionLink to="/register" className="btn-primary py-2 px-5 text-sm shadow-none">
                Get Started
              </PageTransitionLink>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative z-10 flex min-h-[min(860px,100svh)] items-center overflow-hidden bg-transparent px-6 pb-20 pt-32">
        <div className="absolute left-[-8rem] top-1/4 -z-10 h-80 w-80 rounded-full bg-sky-400/15 blur-[120px]" />
        <div className="max-w-7xl mx-auto w-full">
          <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-16 items-center">
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, x: -30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-2xl p-1 sm:p-3 md:p-5"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-sky-200 text-xs font-bold mb-6">
                <span className="relative flex h-2 w-2">
                  {!prefersReducedMotion && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-sky-300 opacity-75"></span>}
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-sky-300"></span>
                </span>
                AI-POWERED EXPLORATION
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold text-white leading-[1.08] mb-6 tracking-tight drop-shadow-lg">
                Plan your next <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-sky-300 via-cyan-200 to-emerald-200 italic">adventure</span> in seconds.
              </h1>
              <p className="text-lg sm:text-xl text-white/85 mb-10 max-w-lg leading-relaxed drop-shadow">
                The most advanced AI travel companion that handles the complexity of planning so you can focus on the experience.
              </p>
            </motion.div>

            <motion.div
              className="relative h-[300px] max-w-2xl sm:h-[360px] lg:h-[420px] lg:max-w-none"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1, delay: 0.2, ease: "easeOut" }}
            >
              <svg
                className="absolute inset-0 h-full w-full overflow-visible"
                viewBox="0 0 600 420"
                preserveAspectRatio="none"
                role="img"
                aria-label="Animated route from your starting point to your planned destination"
              >
                <defs>
                  <linearGradient id="journey-route-gradient" x1="0" y1="1" x2="1" y2="0">
                    <stop offset="0%" stopColor="#7dd3fc" />
                    <stop offset="100%" stopColor="#a7f3d0" />
                  </linearGradient>
                </defs>
                <motion.path
                  d="M 62 340 C 125 118, 280 120, 292 222 S 438 362, 540 72"
                  fill="none"
                  stroke="url(#journey-route-gradient)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeDasharray="8 12"
                  animate={prefersReducedMotion ? {} : { strokeDashoffset: [0, -40] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "linear" }}
                />
                <circle cx="62" cy="340" r="8" fill="#7dd3fc" />
                <circle cx="540" cy="72" r="9" fill="#a7f3d0" />
                {!prefersReducedMotion ? (
                  <path d="M -10 -7 L 11 0 L -10 7 L -5 0 Z" fill="#ffffff" stroke="#38bdf8" strokeWidth="2">
                    <animateMotion
                      dur="6s"
                      repeatCount="indefinite"
                      rotate="auto"
                      path="M 62 340 C 125 118, 280 120, 292 222 S 438 362, 540 72"
                    />
                  </path>
                ) : (
                  <circle cx="292" cy="222" r="7" fill="#ffffff" stroke="#38bdf8" strokeWidth="3" />
                )}
              </svg>

              <div className="absolute right-0 top-2 rounded-2xl border border-white/20 bg-slate-950/55 px-4 py-3 text-white shadow-xl backdrop-blur-md sm:right-4 sm:top-12 sm:px-5 sm:py-4">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-emerald-200/15 p-3 text-emerald-200"><MapPin className="h-5 w-5" /></div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-emerald-100/70 sm:text-xs">Planned destination</p>
                    <p className="mt-1 text-base font-bold sm:text-lg">Your next stop</p>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-2 left-0 rounded-2xl border border-white/20 bg-slate-950/55 px-4 py-3 text-white shadow-xl backdrop-blur-md sm:bottom-8 sm:left-4 sm:px-5 sm:py-4">
                <div className="flex items-center gap-3">
                  <Globe className="h-5 w-5 text-sky-200" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-100/70 sm:text-xs">Your starting point</p>
                    <p className="mt-1 text-base font-bold sm:text-lg">From your place</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="relative z-10 scroll-mt-28 overflow-hidden bg-transparent py-32">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-24">
            <h2 className="mb-6 text-4xl font-extrabold text-white drop-shadow-lg md:text-5xl">Built for the modern traveler</h2>
            <p className="mx-auto max-w-2xl text-lg italic text-white/80 drop-shadow">Everything you need to organize your journey, all in one premium interface.</p>
          </div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-8"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {features.map((feature, idx) => (
              <motion.div
                key={idx}
                variants={itemVariants}
                className="group rounded-3xl border border-white/15 bg-slate-950/35 p-8 text-white shadow-xl backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-slate-950/50"
              >
                <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-300/15 text-sky-200 transition-all duration-300 group-hover:bg-sky-300 group-hover:text-slate-950">
                  {feature.icon}
                </div>
                <h3 className="mb-4 text-xl font-bold text-white">{feature.title}</h3>
                <p className="text-sm leading-relaxed text-white/75">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="relative z-10 scroll-mt-28 bg-transparent px-6 py-24">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-sky-200">A simpler way to plan</p>
            <h2 className="mb-5 text-4xl font-extrabold text-white drop-shadow-lg md:text-5xl">How it works</h2>
            <p className="mx-auto max-w-2xl text-lg text-white/75 drop-shadow">
              A few thoughtful choices turn your travel idea into a clear plan you can make your own.
            </p>
          </div>

          <motion.div
            className="grid gap-6 md:grid-cols-3"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {planningSteps.map((step) => (
              <motion.article
                key={step.number}
                variants={itemVariants}
                className="rounded-3xl border border-white/15 bg-slate-950/40 p-8 text-white shadow-xl backdrop-blur-sm sm:p-10"
              >
                <div className="mb-8 flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-300/15 text-sky-200">
                    {step.icon}
                  </div>
                  <span className="text-sm font-bold tracking-[0.2em] text-white/45">{step.number}</span>
                </div>
                <h3 className="mb-3 text-2xl font-bold text-white">{step.title}</h3>
                <p className="leading-relaxed text-white/75">{step.description}</p>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Team */}
      <section id="about-us" className="relative z-10 scroll-mt-28 bg-transparent px-6 py-32">
        <div className="max-w-7xl mx-auto">
          <div className="mb-16 text-center">
            <p className="mb-4 text-xs font-bold uppercase tracking-[0.24em] text-sky-200">The people behind the planner</p>
            <h2 className="mb-5 text-4xl font-extrabold text-white drop-shadow-lg md:text-5xl">About Us</h2>
            <p className="mx-auto max-w-2xl text-lg text-white/75 drop-shadow">
              Three perspectives, one shared goal: making every journey easier to imagine and plan.
            </p>
          </div>

          <motion.div
            className="grid gap-8 md:grid-cols-3"
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
          >
            {teamMembers.map((member) => (
              <motion.div
                key={member.initials}
                variants={itemVariants}
                className="group relative overflow-hidden rounded-3xl border border-white/15 bg-slate-950/40 p-8 text-white shadow-xl backdrop-blur-sm transition duration-300 hover:-translate-y-1 hover:bg-slate-950/55 sm:p-10"
              >
                <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-sky-300/10 blur-2xl transition group-hover:bg-emerald-200/15" />
                <div className="relative z-10">
                  <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-200 to-emerald-200 text-xl font-extrabold tracking-wide text-slate-950 shadow-lg shadow-sky-950/20">
                    {member.initials}
                  </div>
                  <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-sky-200">Travel, thoughtfully planned</p>
                  <h3 className="mb-4 text-2xl font-bold text-white">{member.name}</h3>
                  <p className="leading-relaxed text-white/75">{member.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Contact and social links */}
      <footer id="contact-us" className="relative z-10 scroll-mt-28 border-t border-white/15 bg-slate-950/30 px-6 py-10 text-white backdrop-blur-sm">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 text-center sm:flex-row sm:text-left">
          <div>
            <h2 className="mb-2 text-2xl font-bold">Contact Us</h2>
            <p className="text-sm text-white/70">Questions or ideas? Follow along and say hello.</p>
          </div>
          <div className="flex flex-col items-center gap-3 sm:items-end">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-sky-200">Follow us</p>
            <div className="flex items-center gap-3">
              <a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram" className="rounded-full border border-white/20 bg-white/10 p-3 text-white transition hover:border-pink-200/60 hover:bg-pink-300/15 hover:text-pink-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-pink-200">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook" className="rounded-full border border-white/20 bg-white/10 p-3 text-white transition hover:border-sky-200/60 hover:bg-sky-300/15 hover:text-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-200">
                <Facebook className="h-5 w-5" />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

