import { useState } from 'react';
import { useEventQuery } from '@/api/events';
import classes from './EventPoster.module.css';

/** The whole picture of an event; nothing when it has none or it cannot be loaded. */
export function EventPoster({ eventId }: { eventId: string }) {
  const { data: event } = useEventQuery(eventId, { enabled: Boolean(eventId) });
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  if (!event?.image || event.image === failedSrc) {
    return null;
  }

  const { image, cardImage, name } = event;
  return (
    <figure key={image} className={classes.poster}>
      {cardImage && cardImage !== image && (
        <img className={classes.picture} src={cardImage} alt="" />
      )}
      <img
        className={classes.picture}
        src={image}
        alt={`Poster of ${name}`}
        onError={() => setFailedSrc(image)}
      />
    </figure>
  );
}
