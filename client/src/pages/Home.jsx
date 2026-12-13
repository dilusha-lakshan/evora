import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '../components/layout/Navbar'
import Button from '../components/common/Button'
import LatestEventsCarousel from '../features/events/components/LatestEventsCarousel'
import dummyEvents from '../features/events/data/dummyEvents'
import { ArrowRight } from 'lucide-react'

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

      
      <section className="flex flex-col items-center bg-background pt-20 text-white">
        <div className="mx-auto max-w-5xl px-6 text-center">
          <h2 className="text-4xl font-bold leading-tight sm:text-6xl">
            Latest <span className="text-primary">campus</span> highlights.
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-8 text-white/60 sm:text-base">
            Your entire campus life, in one feed.
          </p>
        </div>

        <LatestEventsCarousel events={dummyEvents} initialIndex={0} />

        <div className="py-16 text-center">
          <Link to="/register" className="no-underline">
            <Button
              tabIndex={-1}
              glow
              className="gap-3 px-7 py-4 font-bold tracking-wider"
            >
              GET STARTED
              <ArrowRight
                size={18}
                className="transition-transform duration-300 group-hover:translate-x-1"
              />
            </Button>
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
export default Home