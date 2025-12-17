'use client'

import { useState } from 'react'
import { Star } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'
import { useRouter } from 'next/navigation'

export function FeedbackForm({ bookingId }: { bookingId: string }) {
  const [rating, setRating] = useState(0)
  const [hover, setHover] = useState(0)
  const [comment, setComment] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const router = useRouter()

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error('Please select a rating')
      return
    }

    setIsSubmitting(true)

    try {
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          bookingId,
          rating,
          comment
        })
      })

      if (!response.ok) throw new Error('Failed to submit')

      const data = await response.json()

      if (data.redirectUrl) {
        // Redirect Promoters (5 stars) to Google Maps
        window.location.href = data.redirectUrl
      } else {
        // Show success for others
        toast.success('Thank you for your feedback!')
        router.refresh()
      }

    } catch (error) {
      toast.error('Something went wrong. Please try again.')
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-center space-x-2">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            className="focus:outline-none transition-transform hover:scale-110"
            onClick={() => setRating(star)}
            onMouseEnter={() => setHover(star)}
            onMouseLeave={() => setHover(rating)}
          >
            <Star
              size={40}
              className={`${
                star <= (hover || rating)
                  ? 'fill-yellow-400 text-yellow-400'
                  : 'text-gray-300'
              } transition-colors duration-200`}
            />
          </button>
        ))}
      </div>

      <div className="text-center text-sm text-gray-500">
        {rating === 5 && "Amazing! We're so happy to hear that! 🎉"}
        {rating === 4 && "Great! What could we do better? 😊"}
        {rating === 3 && "Thanks. How can we improve? 🤔"}
        {rating > 0 && rating < 3 && "We're sorry to hear that. Please tell us more. 😔"}
      </div>

      <Textarea
        placeholder="Tell us about your experience..."
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        className="min-h-[120px]"
      />

      <Button 
        onClick={handleSubmit} 
        disabled={isSubmitting || rating === 0}
        className="w-full bg-ivy-primary hover:bg-ivy-primary/90 text-white"
      >
        {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
      </Button>
    </div>
  )
}
