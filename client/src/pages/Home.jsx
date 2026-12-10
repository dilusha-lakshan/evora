import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, CalendarDays, Users, Ticket } from 'lucide-react'
import Navbar from '../components/layout/Navbar'
import Button from '../components/common/Button'

const BALL_SIZE = 380
const NAVBAR_HEIGHT = 64

const clamp = (value) => Math.min(1, Math.max(0, value))

function Home() {
  const wrapperRef = useRef(null)

  const [scrollY, setScrollY] = useState(0)
  const [viewSize, setViewSize] = useState({
    width: 0,
    height: 0,
  })

  useEffect(() => {
    const wrapper = wrapperRef.current
    if (!wrapper) return

    const measure = () => {
      setViewSize({
        width: wrapper.clientWidth,
        height: Math.max(wrapper.clientHeight - NAVBAR_HEIGHT, 1),
      })
    }

    const handleScroll = () => {
      setScrollY(wrapper.scrollTop)
    }

    measure()

    const resizeObserver = new ResizeObserver(measure)
    resizeObserver.observe(wrapper)

    wrapper.addEventListener('scroll', handleScroll, {
      passive: true,
    })

    return () => {
      resizeObserver.disconnect()
      wrapper.removeEventListener('scroll', handleScroll)
    }
  }, [])

  const viewH = Math.max(viewSize.height, 1)
  const viewW = Math.max(viewSize.width, 1)

  // Phase 1: Circle rises from bottom edge to dead-center immediately on scroll.
  const p1 = clamp(scrollY / viewH)

  // Phase 2: Circle expands to cover the entire screen and navbar.
  const p2 = clamp((scrollY - viewH) / viewH)

  // Smooth cubic ease-out: moves immediately on the very first pixel of scroll.
  const p1e = 1 - (1 - p1) ** 3

  // Smooth quadratic expansion.
  const p2e = p2 * p2

  // Starts with top edge of circle right at the bottom edge of the viewport.
  const yOffset = (1 - p1e) * (viewH / 2 + BALL_SIZE / 2)

  // Large enough to cover corners + navbar completely.
  const coverSize = Math.hypot(viewW, viewH + NAVBAR_HEIGHT) * 2.2

  const ballSize = BALL_SIZE + p2e * (coverSize - BALL_SIZE)

  // Circle coordinates inside the hero container.
  const clipX = viewW / 2
  const clipY = viewH / 2 + yOffset
  const clipRadius = ballSize / 2

  // Circle coordinates relative to the top of the screen (for the Navbar).
  const navClipY = clipY + NAVBAR_HEIGHT

  return (
    <div
      ref={wrapperRef}
      className="home-scroll relative h-dvh w-full overflow-x-hidden overflow-y-auto bg-light-background"
    >
      {/* Sticky Dual-Layer Navbar (wipes dark organically as circle crosses it) */}
      <div className="sticky top-0 z-50 h-16 w-full">
        <Navbar dark={false} overlay />

        <div
          className="pointer-events-none absolute inset-0"
          style={{
            clipPath: `circle(${clipRadius}px at ${clipX}px ${navClipY}px)`,
          }}
        >
          <Navbar dark overlay />
        </div>
      </div>

      {/* HERO SCROLL TRACK */}
      <div className="home-hero-track relative">
        <section className="home-hero relative flex items-center justify-center">
          {/* Expanding Circle */}
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 z-0 rounded-full bg-background"
            style={{
              width: ballSize,
              height: ballSize,
              transform: `translate(-50%, calc(-50% + ${yOffset}px))`,
            }}
          />

          <div className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center px-5 text-center">
          
            <h1 className="max-w-5xl text-4xl font-bold leading-tight tracking-tight text-light-text sm:text-6xl lg:text-8xl">
              Find your next event.
            </h1>

            <p className="mt-4 text-lg font-medium tracking-normal text-light-secondary sm:text-2xl lg:text-3xl">
              University Event Platform
            </p>

            <Link to="/register" className="pointer-events-auto mt-9 no-underline">
              <Button
                tabIndex={-1}
                glow
                className="gap-3 px-7 py-4 font-bold tracking-wider"
              >
                EXPLORE EVORA
                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Button>
            </Link>

            <div className="mt-12 flex items-center gap-2 text-xs tracking-widest text-light-secondary">
              SCROLL TO EXPLORE
            </div>
          </div>

          {/* Dark Text Layer - Revealed Inside Circle */}
          <div
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-5 text-center"
            style={{
              clipPath: `circle(${clipRadius}px at ${clipX}px ${clipY}px)`,
            }}
          >

            <h1 className="max-w-5xl text-4xl font-bold leading-tight tracking-tight text-white sm:text-6xl lg:text-8xl">
              Find your next event.
            </h1>

            <p className="mt-4 text-lg font-medium tracking-normal text-secondary-text sm:text-2xl lg:text-3xl">
              University Event Platform
            </p>

            <Link to="/register" className="pointer-events-auto mt-9 no-underline">
              <Button
                tabIndex={-1}
                glow
                className="gap-3 px-7 py-4 font-bold tracking-wider"
              >
                EXPLORE EVORA
                <ArrowRight
                  size={18}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Button>
            </Link>

            <div className="mt-12 flex items-center gap-2 text-xs tracking-widest text-white/50">
              SCROLL TO EXPLORE
            </div>
          </div>
        </section>
      </div>

      {/* NEXT CONTENT SECTION */}
      <section className="flex min-h-dvh items-center justify-center bg-background px-6 py-24 text-white">
        <div className="mx-auto max-w-5xl text-center">
          <span className="text-xs font-bold tracking-[0.3em] text-primary">
            THE EVORA EXPERIENCE
          </span>

          <h2 className="mt-7 text-4xl font-bold leading-tight sm:text-6xl">
            MORE THAN EVENTS.
            <br />
            <span className="text-primary">
              IT'S AN EXPERIENCE.
            </span>
          </h2>

          <p className="mx-auto mt-7 max-w-2xl text-sm leading-8 text-white/60 sm:text-base">
            One platform to discover opportunities, organize
            experiences, and bring your university community
            together.
          </p>

          <div className="mt-16 grid grid-cols-1 gap-5 text-left sm:grid-cols-3">
            <FeatureCard
              icon={<CalendarDays size={24} />}
              title="Discover Events"
              description="Find events, workshops, competitions and experiences happening around your university."
            />

            <FeatureCard
              icon={<Ticket size={24} />}
              title="Get Your Tickets"
              description="Register for events and keep your event tickets accessible in one place."
            />

            <FeatureCard
              icon={<Users size={24} />}
              title="Build Connections"
              description="Bring students, organizers and service providers together."
            />
          </div>

          <Link
            to="/register"
            className="mt-14 inline-flex items-center gap-3 border border-primary bg-primary px-7 py-4 text-sm font-bold text-white no-underline transition-colors hover:bg-primary-hover"
          >
            GET STARTED
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/10 bg-background px-6 py-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <span className="text-lg font-bold tracking-widest text-primary">
            EVORA.
          </span>

          <p className="text-xs text-white/40">
            EVORA // UNIVERSITY EVENT PLATFORM
          </p>

          <p className="text-xs text-white/40">
            MADE TO CONNECT.
          </p>
        </div>
      </footer>
    </div>
  )
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="border border-white/10 bg-surface p-7 transition-colors duration-300 hover:border-primary/50">
      <div className="mb-6 text-primary">{icon}</div>

      <h3 className="text-lg font-bold text-white">{title}</h3>

      <p className="mt-4 text-sm leading-7 text-white/50">{description}</p>
    </div>
  )
}

export default Home