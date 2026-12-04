import React, { useEffect, useRef, useState } from 'react';

const mediaFiles = new Set(Object.keys(import.meta.glob('/public/media/hero-loop.{webm,mp4}', { eager: true })));
const videoFile = ['webm', 'mp4'].map((extension) => `hero-loop.${extension}`)
  .find((filename) => mediaFiles.has(`/public/media/${filename}`));
const poster = `${import.meta.env.BASE_URL}media/hero-poster.webp`;

// Local media is optional. The procedural studio is always present underneath it.
const CinematicBackdrop = ({ reducedMotion }) => {
  const backdropRef = useRef(null);
  const videoRef = useRef(null);
  const [isActive, setIsActive] = useState(false);
  const [saveData, setSaveData] = useState(true);
  const [mediaFailed, setMediaFailed] = useState(false);
  const canPlay = !reducedMotion && !saveData && Boolean(videoFile) && !mediaFailed;

  useEffect(() => {
    const connection = navigator.connection;
    const updateConnection = () => setSaveData(Boolean(connection?.saveData));
    updateConnection();
    connection?.addEventListener?.('change', updateConnection);
    return () => connection?.removeEventListener?.('change', updateConnection);
  }, []);

  useEffect(() => {
    let inView = false;
    const sync = () => setIsActive(inView && !document.hidden && !reducedMotion && !saveData);
    const observer = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; sync(); });
    if (backdropRef.current) observer.observe(backdropRef.current);
    document.addEventListener('visibilitychange', sync);
    return () => { observer.disconnect(); document.removeEventListener('visibilitychange', sync); };
  }, [reducedMotion, saveData]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (isActive && canPlay) video.play()?.catch((error) => {
      if (error.name !== 'AbortError') setMediaFailed(true);
    });
    else video.pause();
    return () => video.pause();
  }, [canPlay, isActive]);

  return <div ref={backdropRef} className="cinematic-backdrop" data-active={isActive ? 'true' : 'false'} aria-hidden="true">
    {poster && <img className="cinematic-poster" src={poster} alt="" decoding="async" />}
    {canPlay && <video ref={videoRef} className="cinematic-video" muted loop playsInline autoPlay={isActive} preload="none" poster={poster}
      src={`${import.meta.env.BASE_URL}media/${videoFile}`} onError={() => setMediaFailed(true)} tabIndex={-1} />}
    <div className="cinematic-light cinematic-light-one" />
    <div className="cinematic-light cinematic-light-two" />
    <div className="cinematic-vignette" />
  </div>;
};

export default CinematicBackdrop;
