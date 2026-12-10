import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X } from 'lucide-react'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Events', to: '/events' },
  { label: 'Services', to: '/providers' },
  { label: 'About Us', to: '/about' },
]

function Navbar({ dark = false, overlay = false }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  const linkStyles = ({ isActive }) =>
    [
      'relative py-2 text-sm transition-colors duration-300',
      isActive
        ? 'text-primary'
        : dark
          ? 'text-white/70 hover:text-white'
          : 'text-light-secondary hover:text-light-text',
    ].join(' ')

  const navTheme = dark
    ? 'border-white/10 bg-background text-white'
    : 'border-light-border bg-white/90 text-light-text backdrop-blur-xl'

  return (
    <header
      className={[
        overlay ? 'w-full' : 'sticky top-0 z-50 w-full',
        'border-b transition-colors duration-300',
        navTheme,
      ].join(' ')}
    >
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
        {/* Logo */}
        <Link
          to="/"
          onClick={closeMenu}
          className={[
            'text-2xl font-bold tracking-widest no-underline',
            dark ? 'text-primary' : 'text-light-text',
          ].join(' ')}
        >
          EVORA<span className={dark ? 'text-white' : 'text-primary'}>.</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden items-center gap-6 lg:flex">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={linkStyles}
            >
              {({ isActive }) => (
                <>
                  {link.label}

                  {isActive && !overlay && (
                    <motion.span
                      layoutId="navbar-active-indicator"
                      className="absolute -bottom-[0.65rem] left-0 h-[2px] w-full bg-primary"
                      transition={{
                        type: 'spring',
                        stiffness: 380,
                        damping: 30,
                      }}
                    />
                  )}

                  {isActive && overlay && (
                    <span className="absolute -bottom-[0.65rem] left-0 h-[2px] w-full bg-primary" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Desktop Actions */}
        <div className="hidden items-center gap-3 lg:flex">
          <Link
            to="/login"
            className={[
              'px-4 py-2 text-sm no-underline transition-colors',
              dark
                ? 'text-white hover:text-primary'
                : 'text-light-text hover:text-primary',
            ].join(' ')}
          >
            SIGN IN
          </Link>

          <Link
            to="/register"
            className="inline-flex items-center justify-center border border-primary bg-primary px-4 py-2 text-sm font-bold text-white no-underline transition-colors hover:bg-primary-hover"
          >
            GET STARTED
          </Link>
        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          onClick={() => setIsMenuOpen((current) => !current)}
          className={[
            'flex h-10 w-10 items-center justify-center border transition-colors lg:hidden',
            dark
              ? 'border-white/20 text-white hover:border-primary'
              : 'border-light-border text-light-text hover:border-primary',
          ].join(' ')}
          aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={isMenuOpen}
        >
          {isMenuOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25 }}
            className={[
              'overflow-hidden border-t backdrop-blur-xl lg:hidden',
              dark
                ? 'border-white/10 bg-background/95'
                : 'border-light-border bg-white/95',
            ].join(' ')}
          >
            <div className="mx-auto max-w-7xl px-6 py-5">
              <div className="flex flex-col">
                {navLinks.map((link) => (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    end={link.to === '/'}
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      [
                        'border-b py-4 text-sm no-underline transition-colors',
                        dark ? 'border-white/10' : 'border-light-border',
                        isActive
                          ? 'text-primary'
                          : dark
                            ? 'text-white/70 hover:text-white'
                            : 'text-light-secondary hover:text-light-text',
                      ].join(' ')
                    }
                  >
                    {link.label}
                  </NavLink>
                ))}
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <Link
                  to="/login"
                  onClick={closeMenu}
                  className={[
                    'border px-4 py-3 text-center text-sm no-underline',
                    dark
                      ? 'border-white/20 text-white'
                      : 'border-light-border text-light-text',
                  ].join(' ')}
                >
                  SIGN IN
                </Link>

                <Link
                  to="/register"
                  onClick={closeMenu}
                  className="border border-primary bg-primary px-4 py-3 text-center text-sm font-bold text-white no-underline transition-colors hover:bg-primary-hover"
                >
                  GET STARTED
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}

export default Navbar