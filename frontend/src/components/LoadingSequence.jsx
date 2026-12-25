import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

const MINIMUM_LOAD_MS = 15_000;
const LOADING_MESSAGES = [
  'INITIALISING MELANGE SYSTEMS...',
  'LOADING ENVIRONMENTAL DATA...',
  'SYNCHRONISING EXTRACTION PROTOCOLS...',
  'CALIBRATING OPERATIONAL SYSTEMS...',
  'PREPARING COMMAND CENTRE...',
];

export default function LoadingSequence({
  active,
  imageReady,
  imageError,
  fontsReady,
  onComplete,
}) {
  const reducedMotion = useReducedMotion();
  const minimumDuration = reducedMotion ? 5000 : MINIMUM_LOAD_MS;
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!active || ready) return undefined;

    const startedAt = performance.now();
    const timer = window.setInterval(() => {
      const elapsed = performance.now() - startedAt;
      const timeProgress = Math.min(elapsed / minimumDuration, 1) * 0.88;
      const assetProgress = (imageReady ? 0.07 : 0) + (fontsReady ? 0.05 : 0);
      const nextProgress = Math.min(96, Math.floor((timeProgress + assetProgress) * 100));
      setProgress((current) => Math.max(current, nextProgress));

      if (imageReady && fontsReady && elapsed >= minimumDuration) {
        setProgress(100);
        setReady(true);
      }
    }, 80);

    return () => window.clearInterval(timer);
  }, [active, fontsReady, imageReady, minimumDuration, ready]);

  useEffect(() => {
    if (!ready) return undefined;
    const timer = window.setTimeout(onComplete, reducedMotion ? 150 : 850);
    return () => window.clearTimeout(timer);
  }, [onComplete, ready, reducedMotion]);

  if (!active) return null;

  const messageIndex = Math.min(
    Math.floor(progress / 20),
    LOADING_MESSAGES.length - 1,
  );

  return (
    <div className="loading-block" aria-live="polite">
      <div
        className="progress-track"
        role="progressbar"
        aria-label="MELANGE system loading"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={progress}
      >
        <motion.div
          className="progress-fill"
          animate={{ width: `${progress}%` }}
          transition={{ duration: reducedMotion ? 0 : 0.45, ease: 'easeOut' }}
        />
      </div>
      <div className="loading-readout">
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            className="loading-status"
            key={ready ? 'ready' : LOADING_MESSAGES[messageIndex]}
            initial={{ opacity: 0, y: 3 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -2 }}
            transition={{ duration: reducedMotion ? 0 : 0.45, ease: 'easeInOut' }}
          >
            {ready ? 'SYSTEM READY' : LOADING_MESSAGES[messageIndex]}
          </motion.p>
        </AnimatePresence>
        <span className="loading-percentage">{progress}%</span>
      </div>
      {imageError && (
        <p className="asset-error" role="alert">
          REQUIRED IMAGE UNAVAILABLE — ADD /images/arrakis-background.png
        </p>
      )}
    </div>
  );
}
