'use client';

import { useEffect, useState } from 'react';
import { MapPin } from 'lucide-react';

export default function HomeClock() {
  const [time, setTime] = useState('');

  useEffect(() => {
    const update = () =>
      setTime(
        new Date().toLocaleTimeString('en-US', {
          hour: '2-digit',
          minute: '2-digit',
          timeZone: 'Asia/Hong_Kong',
        }),
      );
    update();
    const timer = window.setInterval(update, 10_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="astra-clock">
      <MapPin size={16} aria-hidden="true" />
      <span>Hong Kong</span>
      {time && (
        <>
          <span className="astra-dot" aria-hidden="true" />
          <span className="tabular-nums">{time} HKT</span>
        </>
      )}
    </div>
  );
}
