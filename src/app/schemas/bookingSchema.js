import { z } from 'zod';

// Starter schema for the task. Implement full validation rules from README.
export const createBookingSchema = (availableSlots = []) =>
  z.object({
    bookerName: z.string().min(2, 'Booker name must be at least 2 characters long'),
    bookerEmail: z.preprocess(
      (val) => (val === '' ? undefined : val),
      z.string().email('Invalid email address').optional()
    ),
    eventName: z.string().min(2, 'Event name must be at least 2 characters long'),
    eventDate: z.string().refine((dateStr) => {
      const date = new Date(dateStr);
      if (isNaN(date.getTime())) return false;
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return date > today;
    }, {
      message: 'Event date must be in the future',
    }),
    numberOfGuests: z.preprocess(
      (val) => (val === '' ? undefined : val),
      z.coerce
        .number({
          required_error: 'Number of Guests is required',
          invalid_type_error: 'Number of Guests must be a number',
        })
        .int('Number of Guests must be an integer')
        .min(1, 'Number of Guests must be at least 1')
        .max(10, 'Number of Guests must be less than or equal to 10')
    ),
    timeSlot: z
      .string()
      .min(1, 'Selected time slot is unavailable')
      .refine((val) => availableSlots.length === 0 || availableSlots.includes(val), {
        message: 'Selected time slot is unavailable',
      }),
    eventLink: z.string().url('Invalid URL. Please enter a valid event link'),
  });
