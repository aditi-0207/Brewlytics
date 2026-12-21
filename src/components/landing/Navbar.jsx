import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import './Navbar.css'

function Navbar() {
  const [activeSection, setActiveSection] = useState('story')

  useEffect(() => {
    const updateActiveSection = () => {
      const hash = window.location.hash

      if (hash === '#about') {
        setActiveSection('about')
      } else if (hash === '#features') {
        setActiveSection('features')
      } else {
        setActiveSection('story')
      }
    }

    updateActiveSection()

    window.addEventListener('hashchange', updateActiveSection)

    return () => {
      window.removeEventListener('hashchange', updateActiveSection)
    }
  }, [])

  return (
    <nav className="navbar">
      <a href="/" className="navbar-logo">
        <span className="cup-logo-mark" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <g stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M7 11h15v9a5 5 0 0 1-5 5h-5a5 5 0 0 1-5-5v-9Z" fill="#f8f4ed" />
              <path d="M22 14h2a3.5 3.5 0 0 1 0 7h-2M5 27h20" />
              <path d="M11 8c-2-2 2-3 0-5M16 8c-2-2 2-3 0-5" stroke="#bd8a5f" />
            </g>
          </svg>
        </span>
        <span>Brewlytics</span>
      </a>

      <div className="navbar-links">

        {/* HOW IT WORKS */}

        <a
          href="#story"
          className={`nav-link ${
            activeSection === 'story' ? 'active' : ''
          }`}
        >
          <span>How It Works</span>

          {activeSection === 'story' && (
            <motion.span
              layoutId="nav-pill"
              className="nav-pill"
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
              }}
            />
          )}
        </a>


        {/* ABOUT */}

        <a
          href="#about"
          className={`nav-link ${
            activeSection === 'about' ? 'active' : ''
          }`}
        >
          <span>About</span>

          {activeSection === 'about' && (
            <motion.span
              layoutId="nav-pill"
              className="nav-pill"
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
              }}
            />
          )}
        </a>


        {/* INSIGHTS */}

        <a
          href="#features"
          className={`nav-link ${
            activeSection === 'features' ? 'active' : ''
          }`}
        >
          <span>Insights</span>

          {activeSection === 'features' && (
            <motion.span
              layoutId="nav-pill"
              className="nav-pill"
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
              }}
            />
          )}
        </a>

      </div>


      {/* ANALYZE CTA */}

      <a href="#analyze" className="navbar-cta">
        Analyze My Café
        <span>→</span>
      </a>
    </nav>
  )
}

export default Navbar
