import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Pause, Play } from 'lucide-react'
import './CustomerReviews.css'

import { useStore } from '../context/StoreContext'
import { defaultReviews, reviewPhoto } from '../data/reviews'

export default function CustomerReviews() {
  const { state } = useStore()
  const reviews = state.reviews ?? defaultReviews
  return reviews.length ? <Carousel key={reviews.length} reviews={reviews} /> : null
}

function Carousel({ reviews }) {
  const [index, setIndex] = useState(0)
  const start = useRef(null)
  const review = reviews[index]
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [expanded, setExpanded] = useState(false)
  const [hovered, setHovered] = useState(false)
  const rotating = reviews.length > 1 && !paused && !expanded && !hovered
  const shortened = review.text.length > 270
  const copy = shortened && !expanded ? review.text.slice(0, 250).replace(/\s+\S*$/, '') + '…' : review.text

  useEffect(() => {
    if (!rotating) return
    const timer = setTimeout(() => setIndex(i => (i + 1) % reviews.length), 8000)
    return () => clearTimeout(timer)
  }, [index, rotating, reviews.length])

  function move(step) {
    setExpanded(false)
    setIndex(i => (i + step + reviews.length) % reviews.length)
  }

  function finishSwipe(event) {
    const point = start.current
    start.current = null
    if (reviews.length < 2 || !point || event.touches.length) return
    const end = event.changedTouches[0]
    const dx = end.clientX - point.clientX
    if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - point.clientY))) move(dx < 0 ? 1 : -1)
  }

  return (
    <section className="container atelier-section customer-reviews" aria-label="Customer reviews" aria-roledescription="carousel">
      <div className="review-heading">
        <h2>Customer reviews &amp; order stories</h2>
        {reviews.length > 1 && <div className="review-controls">
          <button type="button" aria-label={paused || expanded ? 'Play reviews' : 'Pause reviews'}
            onClick={() => { setPaused(!(paused || expanded)); setExpanded(false) }}>
            {paused || expanded ? <Play size={16}/> : <Pause size={16}/>}
          </button>
          <button type="button" aria-label="Previous review" onClick={() => move(-1)}><ArrowLeft size={18}/></button>
          <span>{index + 1} / {reviews.length}</span>
          <button type="button" aria-label="Next review" onClick={() => move(1)}><ArrowRight size={18}/></button>
        </div>}
      </div>
      <figure className="review-card" aria-live={rotating ? 'off' : 'polite'} aria-atomic="true"
        onPointerEnter={e => { if (e.pointerType === 'mouse') setHovered(true) }} onPointerLeave={() => setHovered(false)}
        onTouchStart={e => { start.current = e.touches.length === 1 ? e.touches[0] : null }}
        onTouchEnd={finishSwipe}>
        <img key={review.photo} src={reviewPhoto(review.photo)} alt={review.alt} width={review.photo === 'chinnaSet' ? 851 : 960} height="1280" loading="lazy"/>
        <div className="review-copy" key={index}>
          {review.makerNote ? (
            <div>
              <span className="eyebrow">From Expert Mommy</span>
              <p style={{ whiteSpace: 'pre-line' }}>{copy}</p>
            </div>
          ) : <blockquote>{copy}</blockquote>}
          {shortened && (
            <button type="button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
              {expanded ? 'Show less' : 'Read full review'}
            </button>
          )}
        </div>
        <figcaption>Ordered by <strong>{review.author}</strong></figcaption>
      </figure>
    </section>
  )
}