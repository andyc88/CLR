import { motion } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { recordHistory } from "../lib/recordHistory.js";

import MusicControls from "./MusicControls";

function MiniPlayer({ queue, modes, controls, user }) {
  const audioRef = useRef(null);
  const hasRecordedCurrentTrack = useRef(false);
  const playerContainerRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  const {
    tracks: currentQueue,
    order: playOrder,
    position: playPosition
  } = queue;

  const { isShuffle, isRepeating } = modes;

  const {
    nextTrack,
    previousTrack,
    toggleShuffle,
    toggleRepeat
  } = controls;

  const currentTrackIndex = playOrder[playPosition];
  const currentSong = currentQueue[currentTrackIndex];

  // This useEffect funciton call resets the boolean of the current
  // track that tracks whether or not a track has been recorded
  // into the user's listening history.
  useEffect(() => {
    hasRecordedCurrentTrack.current = false;
  }, [currentSong?.id]);

  useEffect(() => {
    if (!currentSong || !audioRef.current) return;

    setCurrentTime(0);

    audioRef.current
      .play()
      .then(() => setIsPlaying(true))
      .catch(() => setIsPlaying(false));
  }, [currentSong]);

  useEffect(() => {
    if (!("mediaSession" in navigator) || !currentSong) return;

    const coverArtUrl =
      currentSong.coverArtUrl ?? currentSong.cover_art_url;

    navigator.mediaSession.metadata = new MediaMetadata({
      title: currentSong.title ?? "Unknown title",
      artist:
        currentSong.artist ??
        currentSong.artists ??
        "Unknown artist",
      album: "AuxShare",
      artwork: coverArtUrl
        ? [
            {
              src: coverArtUrl,
              sizes: "512x512",
              type: "image/jpeg"
            }
          ]
        : []
    });
  }, [currentSong]);

  function togglePlay() {
    if (!audioRef.current || !currentSong) return;

    if (audioRef.current.paused) {
      audioRef.current.play();
    } else {
      audioRef.current.pause();
    }
  }

  function seekSong(event) {
    const newTime = Number(event.target.value);

    if (!audioRef.current) return;

    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  }

  function onToggleSeekRight() {
    const newTime = Math.min(
      audioRef.current.currentTime + 5,
      audioRef.current.duration
    );

    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  }

  function onToggleSeekLeft() {
    if (!audioRef.current || !currentSong) return;

    const newTime = Math.max(
      audioRef.current.currentTime - 5,
      0
    );

    audioRef.current.currentTime = newTime;
    setCurrentTime(newTime);
  }

  function onToggleNext() {
    if (!currentSong) return;

    nextTrack();
  }

  function onTogglePrevious() {
    if (!audioRef.current || !currentSong) return;

    const restartThreshold = 3;

    if (audioRef.current.currentTime > restartThreshold) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }

    previousTrack();
  }

  function onToggleShuffle() {
    if (!currentSong) return;

    toggleShuffle();
  }

  function onToggleRepeat() {
    toggleRepeat();
  }

  // handleTimeUpdate handles recording tracks to the history based
  // on how much a user has listened so far
  async function handleTimeUpdate() {
  if (!audioRef.current || !currentSong) return;

  const playbackTime = audioRef.current.currentTime;
  setCurrentTime(playbackTime);

  if (
    playbackTime < 30 ||
    hasRecordedCurrentTrack.current ||
    !user?.id
  ) {
    return;
  }

  hasRecordedCurrentTrack.current = true;

  try {
    await recordHistory(user.id, currentSong.id);
  } catch (error) {
    console.error(
      "Could not record listening history:",
      error
    );

    hasRecordedCurrentTrack.current = false;
  }
}

  function onEnded() {
    if (!audioRef.current || !currentSong) return;
    nextTrack();
  }

  return (
    <main className="player" ref={playerContainerRef}>
      {currentSong && (
        <>
          <audio
            ref={audioRef}
            src={currentSong.audioUrl}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onEnded={() => onEnded()}
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={() =>
              setDuration(audioRef.current.duration)
            }
          />
        </>
      )}

      <MusicControls
        isShuffle={isShuffle}
        isPlaying={isPlaying}
        isRepeating={isRepeating}
        currentTime={currentTime}
        duration={duration}
        onTogglePlay={togglePlay}
        onSeek={seekSong}
        onToggleSeekRight={onToggleSeekRight}
        onToggleSeekLeft={onToggleSeekLeft}
        onToggleNext={onToggleNext}
        onTogglePrevious={onTogglePrevious}
        onToggleShuffle={onToggleShuffle}
        onToggleRepeat={onToggleRepeat}
      />
    </main>
  );
}

export default MiniPlayer;
