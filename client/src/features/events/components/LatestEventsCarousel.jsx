import { useEffect, useRef, useState } from 'react'

function LatestEventsCarousel({
  events = [],
  initialIndex = 0,
  gapAngle = 16,
  stiffness = 0.2,
  damping = 0.4,
}) {
  // Always cap at up to 10 latest events
  const items = events.slice(0, 10)
  const startIdx = Math.min(Math.max(0, initialIndex), Math.max(0, items.length - 1))

  const [focusedIndex, setFocusedIndex] = useState(startIdx)
  const [labelVisible, setLabelVisible] = useState(false)
  const [inView, setInView] = useState(false)

  const trackRef = useRef(null)
  const stageRef = useRef(null)
  const sectionRef = useRef(null)
  const cardsElRef = useRef([])
  const rafRef = useRef(null)
  const scrollRafRef = useRef(null)
  const stateRef = useRef({
    activeIndex: startIdx,
    cards: items.map(() => ({ angle: 0, velocity: 0 })),
    isIntro: true,
    introFanning: false,
  })

  // Keep state synced if events array updates from backend
  useEffect(() => {
    const clampedStart = Math.min(
      Math.max(0, initialIndex),
      Math.max(0, items.length - 1)
    )
    stateRef.current.activeIndex = clampedStart
    stateRef.current.cards = items.map(() => ({ angle: 0, velocity: 0 }))
    setFocusedIndex(clampedStart)
  }, [items.length, initialIndex])

  // Trigger entrance arrival when section enters viewport
  useEffect(() => {
    const el = sectionRef.current
    if (!el) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.05 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!items.length) return

    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return

    const scrollParent = track.closest('.home-scroll') || window

    const updateActiveIndex = () => {
      const travelDistance = Math.max(track.offsetHeight - stage.offsetHeight, 1)
      const progress = Math.min(
        1,
        Math.max(0, (64 - track.getBoundingClientRect().top) / travelDistance)
      )
      stateRef.current.activeIndex = Math.round(progress * (items.length - 1))
    }

    const onScroll = () => {
      if (scrollRafRef.current !== null) return

      scrollRafRef.current = requestAnimationFrame(() => {
        scrollRafRef.current = null
        updateActiveIndex()
      })
    }

    scrollParent.addEventListener('scroll', onScroll, { passive: true })
    updateActiveIndex()

    return () => {
      scrollParent.removeEventListener('scroll', onScroll)
      if (scrollRafRef.current !== null) {
        cancelAnimationFrame(scrollRafRef.current)
        scrollRafRef.current = null
      }
    }
  }, [items.length])

  // Keep the spring animation independent of the scroll event rate.
  useEffect(() => {
    if (!items.length) return

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    cardsElRef.current.forEach((el, i) => {
      if (el) {
        el.style.zIndex = String(items.length - Math.abs(i - startIdx))
      }
    })

    if (reducedMotion) {
      const st = stateRef.current
      st.cards.forEach((c, i) => {
        c.angle = (i - st.activeIndex) * gapAngle
        c.velocity = 0
      })
      st.isIntro = false
      setLabelVisible(true)
    } else if (inView) {
      stateRef.current.introFanning = true
    }

    const step = () => {
      const st = stateRef.current
      const isMobile =
        typeof window !== 'undefined' ? window.innerWidth <= 900 : false
      const radiusY = isMobile ? -600 : -800

      if (st.isIntro) {
        if (st.introFanning) {
          let settled = true
          for (let i = 0; i < st.cards.length; i++) {
            const target = (i - st.activeIndex) * gapAngle
            const force = (target - st.cards[i].angle) * 0.014
            st.cards[i].velocity += force
            st.cards[i].velocity *= 0.86
            st.cards[i].angle += st.cards[i].velocity
            if (
              Math.abs(target - st.cards[i].angle) > 0.5 ||
              Math.abs(st.cards[i].velocity) > 0.5
            ) {
              settled = false
            }
          }
          if (settled) {
            st.isIntro = false
            setLabelVisible(true)
          }
        }
      } else {
        // Chained spring — leader = last card
        const n = st.cards.length
        const leaderIdx = n - 1
        const leaderTarget = (leaderIdx - st.activeIndex) * gapAngle
        const leader = st.cards[leaderIdx]
        leader.velocity += (leaderTarget - leader.angle) * stiffness
        leader.velocity *= damping
        leader.angle += leader.velocity

        for (let i = leaderIdx - 1; i >= 0; i--) {
          const cur = st.cards[i]
          const next = st.cards[i + 1]
          const target = next.angle - gapAngle
          cur.velocity += (target - cur.angle) * stiffness
          cur.velocity *= damping
          cur.angle += cur.velocity
        }
      }

      let minAbs = Infinity
      let closest = 0
      st.cards.forEach((c, i) => {
        const el = cardsElRef.current[i]
        if (el) {
          el.style.transform = `rotate(${c.angle}deg) translateY(${radiusY}px)`
          el.style.zIndex = String(items.length - Math.abs(i - st.activeIndex))
        }
        if (Math.abs(c.angle) < minAbs) {
          minAbs = Math.abs(c.angle)
          closest = i
        }
      })

      if (!st.isIntro) {
        setFocusedIndex((prev) => (prev === closest ? prev : closest))
      }

      rafRef.current = requestAnimationFrame(step)
    }

    rafRef.current = requestAnimationFrame(step)

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [items.length, startIdx, gapAngle, stiffness, damping, inView])

  if (!items.length) return null

  const activeEvent = items[focusedIndex] || items[0]

  const goToIndex = (index) => {
    const track = trackRef.current
    const stage = stageRef.current
    if (!track || !stage) return

    const scrollParent = track.closest('.home-scroll')
    if (!scrollParent) return

    const travelDistance = Math.max(track.offsetHeight - stage.offsetHeight, 0)
    const progress = items.length > 1 ? index / (items.length - 1) : 0
    const target =
      scrollParent.scrollTop +
      track.getBoundingClientRect().top -
      64 +
      progress * travelDistance

    scrollParent.scrollTo({ top: target, behavior: 'smooth' })
  }

  return (
    <div ref={trackRef} className="ac-scroll-track">
      <div ref={stageRef} className="ac-carousel-stage">
        <div ref={sectionRef} className="ac-carousel-wrapper">

          <div
            className="ac-global-label"
            style={{ opacity: labelVisible ? 1 : 0 }}
          >
            <div className="ac-gl-num">
              {String(focusedIndex + 1).padStart(2, '0')}
            </div>
            <div className="ac-gl-name">{activeEvent.title}</div>
            <div className="ac-gl-meta">
              {activeEvent.category} &bull; {activeEvent.date}
            </div>
          </div>

          {/* Rounded Light-Gray Dome Behind Cards */}
          <div className="ac-arch" />

          {/* Pivot Wheel */}
          <div className={`ac-pivot ${inView ? 'is-visible' : ''}`}>
            {items.map((event, i) => (
              <div
                key={event.id ?? i}
                className="ac-card"
                ref={(el) => (cardsElRef.current[i] = el)}
                onClick={() => {
                  if (!stateRef.current.isIntro) {
                    goToIndex(i)
                  }
                }}
              >
                <div
                  className="ac-card-inner"
                  style={{ backgroundImage: `url('${event.image}')` }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default LatestEventsCarousel