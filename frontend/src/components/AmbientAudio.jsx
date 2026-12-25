import React, { useCallback, useEffect, useRef, useState } from 'react';

export default function AmbientAudio({ visible }) {
  const audioRef = useRef(null);
  const fadeFrameRef = useRef(0);
  const [status, setStatus] = useState('starting');

  const fadeTo = useCallback((audio, targetVolume, duration) => {
    cancelAnimationFrame(fadeFrameRef.current);
    const startingVolume = audio.volume;
    const startedAt = performance.now();

    const step = (now) => {
      const progress = Math.max(0, Math.min((now - startedAt) / duration, 1));
      audio.volume = startingVolume + (targetVolume - startingVolume) * progress;
      if (progress < 1) {
        fadeFrameRef.current = requestAnimationFrame(step);
      }
    };

    fadeFrameRef.current = requestAnimationFrame(step);
  }, []);

  const play = useCallback(async (fadeDuration = 4200) => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      if (audio.paused) await audio.play();
      fadeTo(audio, 0.3, fadeDuration);
      setStatus('playing');
    } catch (error) {
      setStatus(error.name === 'NotAllowedError' ? 'blocked' : 'unavailable');
    }
  }, [fadeTo]);

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;

    if (status === 'playing') {
      setStatus('muted');
      fadeTo(audio, 0, 750);
      return;
    }

    void play(status === 'muted' ? 850 : 4200);
  };

  useEffect(() => {
    const audio = new Audio('/audio/ambient-music.mp3');
    audio.loop = true;
    audio.preload = 'auto';
    audio.volume = 0;
    audioRef.current = audio;

    const handleError = () => setStatus('unavailable');
    audio.addEventListener('error', handleError);
    void play();

    return () => {
      cancelAnimationFrame(fadeFrameRef.current);
      audio.removeEventListener('error', handleError);
      audio.pause();
      audio.src = '';
      audioRef.current = null;
    };
  }, [play]);

  if (!visible || status === 'starting') return null;

  if (status === 'unavailable') {
    return (
      <p className="audio-note" role="status">
        AUDIO SOURCE UNAVAILABLE
      </p>
    );
  }

  return (
    <button
      className="sound-control"
      type="button"
      onClick={togglePlayback}
      aria-pressed={status === 'playing'}
      aria-label={
        status === 'blocked'
          ? 'Enable ambient audio'
          : status === 'playing'
            ? 'Turn ambient audio off'
            : 'Turn ambient audio on'
      }
    >
      <span className="sound-control__indicator" aria-hidden="true" />
      {status === 'blocked'
        ? 'ENABLE SOUND'
        : status === 'playing'
          ? 'SOUND ON'
          : 'SOUND OFF'}
    </button>
  );
}
