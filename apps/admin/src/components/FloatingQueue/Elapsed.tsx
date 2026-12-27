import { useEffect, useState } from 'react';
import { formatTimestamp } from '@battlerapph/utils';
import classes from './FloatingQueue.module.css';

/** Time since `since`, ticking. */
export function Elapsed({ since }: { since: number }) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className={classes.time}>{formatTimestamp((now - since) / 1000)}</span>;
}
