/**
 * FeedbackFormClient - Client wrapper for FeedbackForm
 *
 * Created: 2025-12-16
 * @module feedback
 */
'use client';
import { FeedbackForm } from './FeedbackForm';

export function FeedbackFormClient(props: { bookingId: string }) {
  return <FeedbackForm {...props} />;
}

export { FeedbackForm };
