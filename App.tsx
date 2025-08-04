import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Elements } from '@stripe/react-stripe-js';
import { VIDEO_URLS, VIDEO_MANAGEMENT_CONFIG } from './constants';
import { stripePromise } from './stripe-config';
import { loadVideos, getRandomVideo, saveVideosToLocalStorage, loadVideosFromLocalStorage, exportVideosToFile, Video } from './utils/videoUtils';
import MuteIcon from './components/icons/MuteIcon';
import UnmuteIcon from './components/icons/UnmuteIcon';
import ReplayIcon from './components/icons/ReplayIcon';
import StopIcon from './components/icons/StopIcon';
import LoopIcon from './components/icons/LoopIcon';
import LoopOffIcon from './components/icons/LoopOffIcon';
import StripePayment from './components/StripePayment';
import VideoManager from './components/VideoManager';

const App: React.FC = () => {
  const [videos, setVideos] = useState<Video[]>(() => {
    // ローカルストレージから動画データを読み込み、なければデフォルトを使用
    const storedVideos = loadVideosFromLocalStorage();
    return storedVideos.length > 0 ? storedVideos : loadVideos();
  });
  
  const [currentVideo, setCurrentVideo] = useState<Video>(() => {
    const randomVideo = getRandomVideo();
    return randomVideo || { id: '1', url: VIDEO_URLS[0], title: 'Default Video', description: '', category: 'relaxation', duration: 60, addedAt: new Date().toISOString() };
  });

  // Start muted by default to comply with browser autoplay policies.
  // The user must interact with the page to enable sound.
  const [isMuted, setIsMuted] = useState<boolean>(true);
  const [showUnmutePrompt, setShowUnmutePrompt] = useState<boolean>(true);
  const [showPayment, setShowPayment] = useState<boolean>(false);
  const [isSubscribed, setIsSubscribed] = useState<boolean>(false);
  const [showVideoManager, setShowVideoManager] = useState<boolean>(false);

  const [isLooping, setIsLooping] = useState<boolean>(true);
  const [showControls, setShowControls] = useState<boolean>(true);
  const videoRef = useRef<HTMLVideoElement>(null);
  const controlsTimeoutRef = useRef<number | null>(null);

  const selectRandomVideo = useCallback(() => {
    if (videos.length <= 1) return;
    
    const newVideo = getRandomVideo(currentVideo.id);
    if (newVideo) {
      setCurrentVideo(newVideo);
    }
  }, [currentVideo, videos]);

  const handleNextVideo = () => selectRandomVideo();
  const handleReplay = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
    }
  };
  const handleLoopToggle = () => setIsLooping(prev => !prev);
  const handleMuteToggle = () => {
    if (showUnmutePrompt) setShowUnmutePrompt(false);
    setIsMuted(prev => !prev);
  };

  const hideControls = useCallback(() => setShowControls(false), []);

  const handlePointerMove = useCallback(() => {
    setShowControls(true);
    if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    if (!showUnmutePrompt) {
      controlsTimeoutRef.current = window.setTimeout(hideControls, 3000);
    }
  }, [hideControls, showUnmutePrompt]);
  
  const handleVideoContainerClick = () => {
      if (showUnmutePrompt) {
          setIsMuted(false);
          setShowUnmutePrompt(false);
          if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
          controlsTimeoutRef.current = window.setTimeout(hideControls, 3000);
      } else {
        setShowControls(p => !p);
      }
  };

  const handlePaymentSuccess = () => {
    setIsSubscribed(true);
    setShowPayment(false);
  };

  const handlePaymentError = (error: string) => {
    console.error('Payment error:', error);
  };

  const handleVideosUpdate = (updatedVideos: Video[]) => {
    setVideos(updatedVideos);
    saveVideosToLocalStorage(updatedVideos);
    
    // 現在の動画が削除された場合、新しい動画を選択
    const currentVideoExists = updatedVideos.find(v => v.id === currentVideo.id);
    if (!currentVideoExists) {
      const newVideo = getRandomVideo();
      if (newVideo) {
        setCurrentVideo(newVideo);
      }
    }
  };

  // 開発者モードのショートカットキー
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (VIDEO_MANAGEMENT_CONFIG.enableDeveloperMode && 
          event.ctrlKey && event.shiftKey && event.key === 'D') {
        event.preventDefault();
        setShowVideoManager(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
        video.load();
        video.play().catch(error => {
            console.error("Video play failed:", error);
            setIsMuted(true);
        });
    }
  }, [currentVideo.url]);

  useEffect(() => {
    if (videoRef.current) videoRef.current.muted = isMuted;
  }, [isMuted]);

  useEffect(() => {
    return () => {
      if (controlsTimeoutRef.current) clearTimeout(controlsTimeoutRef.current);
    };
  }, []);

  const stopPropagation = (e: React.MouseEvent) => e.stopPropagation();

  if (showPayment) {
    return (
      <main className="h-screen w-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex flex-col items-center justify-center font-sans p-4 antialiased">
        <div className="w-full max-w-md">
          <StripePayment 
            onSuccess={handlePaymentSuccess}
            onError={handlePaymentError}
          />
          <button
            onClick={() => setShowPayment(false)}
            className="mt-4 w-full text-center text-gray-600 hover:text-gray-800 transition-colors"
          >
            戻る
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="h-screen w-screen bg-black flex flex-col items-center justify-center font-sans p-4 antialiased">
      <div
        className="relative w-full max-w-[420px] aspect-[1080/1432] bg-neutral-900 rounded-xl overflow-hidden shadow-2xl shadow-blue-800/20 flex items-center justify-center cursor-pointer"
        onPointerMove={handlePointerMove}
        onMouseLeave={!showUnmutePrompt ? hideControls : undefined}
        onClick={handleVideoContainerClick}
        role="button"
        tabIndex={0}
        aria-label="Video Player"
      >
        <video
          ref={videoRef}
          src={currentVideo.url}
          loop={isLooping}
          playsInline
          autoPlay
          muted={isMuted}
          className="w-full h-full object-cover"
          onPlay={handlePointerMove}
        />
        
        {showUnmutePrompt && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-black/50" aria-label="Tap to unmute">
                <MuteIcon className="w-16 h-16 text-white/80 mb-2" />
                <p className="text-white font-semibold tracking-wide">Tap for sound</p>
            </div>
        )}

        <div 
          className={`absolute inset-0 bg-gradient-to-t from-black/60 to-transparent transition-opacity duration-300 ease-in-out ${showControls && !showUnmutePrompt ? 'opacity-100' : 'opacity-0'}`}
          aria-hidden={!showControls || showUnmutePrompt}
          onClick={stopPropagation}
        >
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex items-center gap-4 bg-black/50 backdrop-blur-sm p-3 rounded-full">
            <button onClick={handleMuteToggle} className="text-white hover:text-blue-300 transition-colors" aria-label={isMuted ? "Unmute" : "Mute"}>
              {isMuted ? <MuteIcon className="w-6 h-6"/> : <UnmuteIcon className="w-6 h-6"/>}
            </button>
            <button onClick={handleReplay} className="text-white hover:text-blue-300 transition-colors" aria-label="Replay video">
              <ReplayIcon className="w-6 h-6"/>
            </button>
            <button onClick={handleLoopToggle} className="text-white hover:text-blue-300 transition-colors" aria-label={isLooping ? "Disable loop" : "Enable loop"}>
              {isLooping ? <LoopIcon className="w-6 h-6"/> : <LoopOffIcon className="w-6 h-6"/>}
            </button>
            <button onClick={handleNextVideo} className="text-white hover:text-blue-300 transition-colors" aria-label="Next video">
              <StopIcon className="w-7 h-7"/>
            </button>
          </div>
        </div>

        {/* 「癒しをあなたにcv穴田アナ」の小さな文字 */}
        <div className="absolute top-3 right-3 z-20">
          <p className="text-white/70 text-xs font-medium bg-black/30 px-2 py-1 rounded-full backdrop-blur-sm">
            癒しをあなたにcv穴田アナ
          </p>
        </div>

        {/* 支払いボタン */}
        {!isSubscribed && (
          <div className="absolute top-3 left-3 z-20">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowPayment(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs px-3 py-1 rounded-full transition-colors"
            >
              月額$1
            </button>
          </div>
        )}

        {/* 開発者モードのヒント */}
        {VIDEO_MANAGEMENT_CONFIG.enableDeveloperMode && (
          <div className="absolute bottom-3 left-3 z-20">
            <p className="text-white/50 text-xs">
              {VIDEO_MANAGEMENT_CONFIG.shortcutKey} で動画管理
            </p>
          </div>
        )}
      </div>

      {/* 動画管理画面 */}
      {showVideoManager && (
        <VideoManager
          onClose={() => setShowVideoManager(false)}
          onVideosUpdate={handleVideosUpdate}
        />
      )}
      </main>
  
  );
};

const AppWithStripe: React.FC = () => {
  return (
    <Elements stripe={stripePromise}>
      <App />
    </Elements>
  );
};

export default AppWithStripe;