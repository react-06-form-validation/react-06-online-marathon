'use client';
import { useState, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { createBookingSchema } from '../../schemas/bookingSchema';
import ErrorMessage from '../ErrorMessage/ErrorMessage';
import styles from './BookingForm.module.css';

export default function BookingForm() {
  const [timeSlots, setTimeSlots] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTimeSlots = async (signal) => {
    try {
      setIsLoading(true);
      setError(null);
      const res = await fetch('/api/time-slots', { signal });
      if (!res.ok) {
        throw new Error('Failed to fetch time slots');
      }
      const data = await res.json();
      setTimeSlots(data);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    fetchTimeSlots(controller.signal);
    return () => controller.abort();
  }, []);

  const bookingSchema = useMemo(() => createBookingSchema(timeSlots), [timeSlots]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      bookerName: '',
      bookerEmail: '',
      eventName: '',
      eventDate: '',
      numberOfGuests: '',
      timeSlot: '',
      eventLink: '',
    },
    mode: 'onTouched',
  });

  const onSubmit = () => {
    alert('Booking successful!');
  };

  return (
    <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
      <div className={styles.inputGroup}>
        <label htmlFor="bookerName" className={styles.label}>
          Booker Name
        </label>
        <input id="bookerName" {...register('bookerName')} className={styles.input} />
        <ErrorMessage message={errors.bookerName?.message} />
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="bookerEmail" className={styles.label}>
          Booker Email
        </label>
        <input
          id="bookerEmail"
          {...register('bookerEmail')}
          className={styles.input}
          type="email"
        />
        <ErrorMessage message={errors.bookerEmail?.message} />
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="eventName" className={styles.label}>
          Event Name
        </label>
        <input id="eventName" {...register('eventName')} className={styles.input} />
        <ErrorMessage message={errors.eventName?.message} />
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="eventDate" className={styles.label}>
          Event Date
        </label>
        <input
          id="eventDate"
          {...register('eventDate')}
          className={styles.input}
          type="date"
        />
        <ErrorMessage message={errors.eventDate?.message} />
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="numberOfGuests" className={styles.label}>
          Number of Guests
        </label>
        <input
          id="numberOfGuests"
          {...register('numberOfGuests')}
          className={styles.input}
          type="number"
        />
        <ErrorMessage message={errors.numberOfGuests?.message} />
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="timeSlot" className={styles.label}>
          Time Slot
        </label>
        {isLoading ? (
          <p>Loading slots...</p>
        ) : error ? (
          <>
            <p className={styles.errorText}>
              Failed to load time slots. Please refresh the page.
            </p>
            <button
              type="button"
              className={styles.retryButton}
              onClick={() => fetchTimeSlots()}
            >
              Retry
            </button>
          </>
        ) : (
          <select id="timeSlot" {...register('timeSlot')} className={styles.input}>
            <option value="">Select a time slot</option>
            {timeSlots.map((slot) => (
              <option key={slot} value={slot}>
                {slot}
              </option>
            ))}
          </select>
        )}
        <ErrorMessage message={errors.timeSlot?.message} />
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="eventLink" className={styles.label}>
          Event Link (Online)
        </label>
        <input
          id="eventLink"
          {...register('eventLink')}
          className={styles.input}
          type="url"
        />
        <ErrorMessage message={errors.eventLink?.message} />
      </div>

      <button
        className={styles.button}
        type="submit"
        disabled={(isLoading && timeSlots.length === 0) || !!error}
      >
        {isLoading && timeSlots.length === 0 ? 'Loading...' : 'Book Event'}
      </button>
    </form>
  );
}
