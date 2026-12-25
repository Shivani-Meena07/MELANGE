import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import AmbientAudio from './components/AmbientAudio.jsx';
import ControlRoom from './components/ControlRoom.jsx';
import LoadingSequence from './components/LoadingSequence.jsx';
import ParticleField from './components/ParticleField.jsx';

const BACKGROUND_IMAGE = '/images/arrakis-background.png';
const LETTERS = 'MELANGE'.split('');

export default function App() {
  const reducedMotion = useReducedMotion();
  const [imageReady, setImageReady] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const [showTitle, setShowTitle] = useState(false);
  const [showSubtitle, setShowSubtitle] = useState(false);
  const [showTagline, setShowTagline] = useState(false);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState('opening');

  useEffect(() => {
    let active = true;
    const image = new Image();
    image.onload = () => {
      if (active) setImageReady(true);
    };
    image.onerror = () => {
      if (active) setImageError(true);
    };
    image.src = BACKGROUND_IMAGE;

    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (active) setFontsReady(true);
      });
    } else {
      setFontsReady(true);
    }

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const delays = reducedMotion
      ? [120, 120, 120, 120]
      : [4200, 2100, 1300, 1100];
    const timers = [];
    timers.push(window.setTimeout(() => setShowTitle(true), delays[0]));
    timers.push(
      window.setTimeout(() => setShowSubtitle(true), delays[0] + delays[1]),
    );
    timers.push(
      window.setTimeout(
        () => setShowTagline(true),
        delays[0] + delays[1] + delays[2],
      ),
    );
    timers.push(
      window.setTimeout(
        () => setLoading(true),
        delays[0] + delays[1] + delays[2] + delays[3],
      ),
    );

    return () => timers.forEach(window.clearTimeout);
  }, [reducedMotion]);

  const finishOpening = useCallback(() => setCurrentPage('control-room'), []);

  return (
    <div className="application-shell">
      <AmbientAudio visible={loading || currentPage !== 'opening'} />
      <AnimatePresence mode="wait">
        {currentPage === 'opening' ? (
          <motion.section
            key="opening"
            className="opening-screen"
            initial={false}
            exit={{ opacity: 0 }}
            transition={{ duration: reducedMotion ? 0 : 1.15, ease: 'easeInOut' }}
          >
            <div className="background-scene" aria-hidden="true">
              <div className="background-camera">
                <img
                  className={`background-image${showTitle ? ' background-image--soft-focus' : ''}`}
                  src={BACKGROUND_IMAGE}
                  alt=""
                  fetchPriority="high"
                />
              </div>
              <div className="scene-shade" />
              <div className="scene-horizon-glow" />
              <div className="scene-vignette" />
            </div>

            <ParticleField />
            <div className="atmosphere" aria-hidden="true" />
            <motion.div
              className={`opening-content${showTitle ? ' opening-content--revealed' : ''}`}
              aria-label="MELANGE opening sequence"
            >
              <div className="title-stack">
                <AnimatePresence>
                  {showTitle && (
                    <motion.h1
                      className="project-title"
                      aria-label="MELANGE"
                      initial={{ opacity: 0, letterSpacing: '0.72em', y: 8 }}
                      animate={{ opacity: 1, letterSpacing: '0.34em', y: 0 }}
                      transition={{
                        duration: reducedMotion ? 0 : 2,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      {LETTERS.map((letter, index) => (
                        <motion.span
                          key={`${letter}-${index}`}
                          aria-hidden="true"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{
                            delay: reducedMotion ? 0 : index * 0.18,
                            duration: reducedMotion ? 0 : 0.7,
                          }}
                        >
                          {letter}
                        </motion.span>
                      ))}
                      <span className="title-light-sweep" aria-hidden="true">
                        MELANGE
                      </span>
                    </motion.h1>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {showSubtitle && (
                    <motion.p
                      className="project-subtitle"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 1.1 }}
                    >
                      THE ARRAKIS EXTRACTION PROTOCOL
                    </motion.p>
                  )}
                </AnimatePresence>

                <AnimatePresence>
                  {showTagline && (
                    <motion.p
                      className="project-tagline"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 1.1 }}
                    >
                      CONTROL THE SPICE. SURVIVE THE SANDS.
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <LoadingSequence
                active={loading}
                imageReady={imageReady}
                imageError={imageError}
                fontsReady={fontsReady}
                onComplete={finishOpening}
              />
              {(showTitle || loading) && (
                <span className="screen-coordinate" aria-hidden="true">
                  ARRAKIS&nbsp; / &nbsp;01
                </span>
              )}
            </motion.div>
          </motion.section>
        ) : (
          <ControlRoom key="control-room" reducedMotion={reducedMotion} />
        )}
      </AnimatePresence>
    </div>
  );
}
