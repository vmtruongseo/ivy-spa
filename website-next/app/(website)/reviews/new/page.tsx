'use client';

import React, { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Container } from '@/components/ui/container';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Star, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

export default function NewReviewPage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const bookingId = searchParams.get('bookingId');

    const [rating, setRating] = useState(0);
    const [hoverRating, setHoverRating] = useState(0);
    const [comment, setComment] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [booking, setBooking] = useState<any>(null);
    const [error, setError] = useState('');

    useEffect(() => {
        if (!bookingId) {
            setError('Invalid review link. Please check your email.');
            setIsLoading(false);
            return;
        }
        fetchBooking();
    }, [bookingId]);

    const fetchBooking = async () => {
        try {
            const res = await fetch(`/api/bookings/${bookingId}`);
            if (!res.ok) throw new Error('Booking not found');
            const data = await res.json();
            
            if (data.reviewSent && data.reviewSubmitted) {
                setError('You have already submitted a review for this visit. Thank you!');
            } else {
                setBooking(data);
            }
        } catch (err) {
            setError('Could not load booking details.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = async () => {
        if (rating === 0) {
            toast.error('Please select a rating');
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch('/api/reviews', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    booking: bookingId,
                    rating,
                    content: comment,
                    service: booking.service, // Array or ID
                    reviewerName: booking.customer.name,
                    // reviewerId: booking.customer.user?.id // Optional if user logged in
                }),
            });

            if (!res.ok) throw new Error('Failed to submit review');

            toast.success('Thank you for your feedback!');
            router.push('/reviews'); // Redirect to reviews list
        } catch (err) {
            toast.error('Something went wrong. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    if (isLoading) {
        return (
            <Container className="py-20 flex justify-center">
                <Loader2 className="w-8 h-8 animate-spin text-ivy-primary" />
            </Container>
        );
    }

    if (error) {
        return (
            <Container className="py-20 text-center">
                <h1 className="text-2xl font-playfair mb-4">Review Unavailable</h1>
                <p className="text-gray-600">{error}</p>
                <Button className="mt-6 bg-ivy-primary text-white" onClick={() => router.push('/')}>
                    Return Home
                </Button>
            </Container>
        );
    }

    return (
        <Container className="py-12 max-w-2xl">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 text-center">
                <h1 className="text-3xl font-playfair mb-2">Rate Your Experience</h1>
                <p className="text-gray-500 mb-8">
                    How was your visit on {new Date(booking.startTime).toLocaleDateString()}?
                </p>

                {/* Star Rating */}
                <div className="flex justify-center gap-2 mb-8">
                    {[1, 2, 3, 4, 5].map((star) => (
                        <button
                            key={star}
                            type="button"
                            className="focus:outline-none transition-transform hover:scale-110"
                            onMouseEnter={() => setHoverRating(star)}
                            onMouseLeave={() => setHoverRating(0)}
                            onClick={() => setRating(star)}
                        >
                            <Star
                                className={cn(
                                    "w-10 h-10 transition-colors",
                                    (hoverRating || rating) >= star
                                        ? "fill-yellow-400 text-yellow-400"
                                        : "fill-gray-100 text-gray-300"
                                )}
                            />
                        </button>
                    ))}
                </div>

                {/* Comment */}
                <div className="mb-8 text-left">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        Share your thoughts (optional)
                    </label>
                    <Textarea
                        placeholder="What did you like? What can we improve?"
                        className="min-h-[120px] resize-none"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />
                </div>

                <Button 
                    className="w-full bg-ivy-primary hover:bg-ivy-primary/90 text-white h-12 text-lg"
                    onClick={handleSubmit}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Submitting...
                        </>
                    ) : (
                        'Submit Review'
                    )}
                </Button>
            </div>
        </Container>
    );
}
