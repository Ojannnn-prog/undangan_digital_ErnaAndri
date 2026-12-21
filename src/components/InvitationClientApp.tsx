"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { SplitLayout } from "@/components/layout/SplitLayout";
import { ButterflyFlightLayer } from "@/components/motion/ButterflyFlight";
import { GateOverlay } from "@/components/motion/GateOverlay";
import { ParticleField } from "@/components/motion/ParticleField";
import { CoupleSection } from "@/components/sections/CoupleSection";
import { EventSection } from "@/components/sections/EventSection";
import { GiftAndWishSection } from "@/components/sections/GiftAndWishSection";
import { HeroAndQuoteSection } from "@/components/sections/HeroAndQuoteSection";
import { IgStoryAndClosingSection } from "@/components/sections/IgStoryAndClosingSection";
import { StoryAndGallerySection } from "@/components/sections/StoryAndGallerySection";
import { FloatingControls } from "@/components/ui/FloatingControls";
import type {
  AudioTrack,
  GuestInfo,
  WeddingInvitationData,
} from "@/types/invitation";

interface InvitationClientAppProps {
  data: WeddingInvitationData;
  guest: GuestInfo;
  audioTracks?: AudioTrack[];
}

/**
 * Multi-track Wedding BGM Player + Web Audio API Fallback.
 * Mendukung Putar / Jeda (Pause), Stop (kembali ke 00:00), dan Next (ganti lagu).
 */
function useWeddingAudioPlayer(tracks: AudioTrack[]) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);
  const timerRef = useRef<number | null>(null);
  const wasPlayingBeforeHideRef = useRef(false);

  const currentTrack = tracks[trackIndex] ?? null;
  const hasRealTracks = tracks.length > 0;

  const stopSynth = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (ctxRef.current && ctxRef.current.state === "running") {
      ctxRef.current.suspend().catch(() => {});
    }
  }, []);

  const startSynth = useCallback(() => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    if (!ctxRef.current) {
      ctxRef.current = new AudioCtx();
    }
    const ctx = ctxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }

    const notes = [293.66, 369.99, 440.0, 554.37, 659.25, 554.37, 440.0, 369.99];
    let step = 0;

    const playNote = () => {
      if (!ctxRef.current || ctxRef.current.state !== "running") return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(notes[step % notes.length], now);
      step += 1;

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.045, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 1.9);
    };

    playNote();
    if (timerRef.current === null) {
      timerRef.current = window.setInterval(playNote, 900);
    }
  }, []);

  const play = useCallback(() => {
    if (hasRealTracks && audioElRef.current) {
      const el = audioElRef.current;
      el.volume = 0.8;
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
      return;
    }
    startSynth();
    setIsPlaying(true);
  }, [hasRealTracks, startSynth]);

  const pause = useCallback(() => {
    if (hasRealTracks && audioElRef.current) {
      audioElRef.current.pause();
    }
    stopSynth();
    setIsPlaying(false);
  }, [hasRealTracks, stopSynth]);

  const stop = useCallback(() => {
    if (hasRealTracks && audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current.currentTime = 0;
    }
    stopSynth();
    setIsPlaying(false);
  }, [hasRealTracks, stopSynth]);

  const nextTrack = useCallback(() => {
    if (tracks.length === 0) return;
    const nextIdx = (trackIndex + 1) % tracks.length;
    setTrackIndex(nextIdx);
    const el = audioElRef.current;
    if (el) {
      el.src = tracks[nextIdx].src;
      el.currentTime = 0;
      el.volume = 0.8;
      el.load();
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false));
    }
  }, [trackIndex, tracks]);

  const togglePlayPause = useCallback(() => {
    if (isPlaying) pause();
    else play();
  }, [isPlaying, pause, play]);

  // Auto-pause when tab hidden, resume when visible again
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        wasPlayingBeforeHideRef.current = isPlaying;
        if (isPlaying) pause();
      } else if (
        document.visibilityState === "visible" &&
        wasPlayingBeforeHideRef.current
      ) {
        play();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [isPlaying, pause, play]);

  useEffect(() => {
    return () => {
      stopSynth();
      if (ctxRef.current) {
        ctxRef.current.close().catch(() => {});
      }
    };
  }, [stopSynth]);

  return {
    isPlaying,
    currentTrackTitle: currentTrack?.title ?? "Ambient Wedding Harp",
    hasNext: tracks.length > 1,
    initialTrackSrc: tracks[0]?.src,
    play,
    togglePlayPause,
    stop,
    nextTrack,
    audioElRef,
  };
}

export function InvitationClientApp({
  data,
  guest,
  audioTracks = [],
}: InvitationClientAppProps) {
  const [opened, setOpened] = useState(false);
  const stableTracks = useMemo(() => audioTracks, [audioTracks]);
  const {
    isPlaying,
    currentTrackTitle,
    hasNext,
    initialTrackSrc,
    play,
    togglePlayPause,
    stop,
    nextTrack,
    audioElRef,
  } = useWeddingAudioPlayer(stableTracks);

  const handleOpenInvitation = () => {
    setOpened(true);
    play();
  };

  return (
    <>
      {initialTrackSrc && (
        <audio
          ref={audioElRef}
          src={initialTrackSrc}
          loop={stableTracks.length <= 1}
          preload="auto"
          onEnded={nextTrack}
        />
      )}

      {/* 3D Perspective Cover Gate */}
      <GateOverlay
        coupleTitle={data.coupleDisplayTitle}
        eventDateLabel={data.eventDateLabel}
        guestName={guest.name}
        heroImageSrc={data.heroImageSrc}
        onOpen={handleOpenInvitation}
      />

      {/* Ambient Flying Butterflies & Firefly Particles (Active after Gate opens) */}
      <ButterflyFlightLayer active={opened} />
      {opened && <ParticleField />}

      {/* Desktop Split-Screen & Mobile-First Right Diorama Viewport */}
      <SplitLayout data={data} guestName={guest.name}>
        <HeroAndQuoteSection data={data} guestName={guest.name} />
        <CoupleSection data={data} />
        <EventSection data={data} />
        <StoryAndGallerySection data={data} />
        <GiftAndWishSection data={data} guestName={guest.name} />
        <IgStoryAndClosingSection data={data} />
      </SplitLayout>

      {/* Floating Dock, Music Controls (Play/Jeda/Stop/Next) & Auto-Scroll */}
      {opened && (
        <FloatingControls
          isAudioPlaying={isPlaying}
          currentTrackTitle={currentTrackTitle}
          hasNextTrack={hasNext}
          onToggleAudio={togglePlayPause}
          onStopAudio={stop}
          onNextTrack={nextTrack}
        />
      )}
    </>
  );
}
