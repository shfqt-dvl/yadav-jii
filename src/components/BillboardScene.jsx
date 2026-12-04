
import { useEffect, useRef, useState } from "react";
import "./BillboardScene.css";

const VIDEOS = [
    "/video1.mp4",
    "/video2.mp4",
    "/video3.mp4",
    "/video4.mp4",
    "/video5.mp4",
    "/video6.mp4",
];

function BillboardScene({
    active = false,
    onBackToStory,
}) {
    const [group, setGroup] = useState(0);
    const [endedVideos, setEndedVideos] = useState([]);

    const wheelLock = useRef(false);
    const wheelTimer = useRef(null);
    const screenRef = useRef(null);
    const touchStartY = useRef(null);

    const chusAudioRef = useRef(null);
    const mardAudioRef = useRef(null);
    const audioTimerRef = useRef(null);

    const activeRef = useRef(active);
    const groupRef = useRef(group);

    activeRef.current = active;
    groupRef.current = group;

    const currentVideos = VIDEOS.slice(
        group * 3,
        group * 3 + 3
    );

    // Create external audio
    useEffect(() => {
        const chusAudio = new Audio("/chus-audio.mp3");
        const mardAudio = new Audio("/mard-audio.mp3");

        chusAudio.preload = "auto";
        mardAudio.preload = "auto";

        chusAudio.loop = false;
        mardAudio.loop = false;

        // Volume difference
        mardAudio.volume = 0.65;
        chusAudio.volume = 1;

        chusAudioRef.current = chusAudio;
        mardAudioRef.current = mardAudio;

        return () => {
            chusAudio.pause();
            mardAudio.pause();

            chusAudio.onended = null;
            mardAudio.onended = null;

            chusAudioRef.current = null;
            mardAudioRef.current = null;
        };
    }, []);

    // Play one complete audio sequence per Billboard visit
    // Play audio sequence continuously while Billboard is active
    useEffect(() => {
        const chusAudio = chusAudioRef.current;
        const mardAudio = mardAudioRef.current;

        if (!chusAudio || !mardAudio || !active) return;

        let cancelled = false;
        let timer = null;

        const wait = (ms) =>
            new Promise((resolve) => {
                timer = setTimeout(resolve, ms);
            });

        const playAudio = (audio) =>
            new Promise((resolve) => {
                if (cancelled) return resolve();

                audio.currentTime = 0;

                audio.onended = () => {
                    audio.onended = null;
                    resolve();
                };

                audio.play().catch((error) => {
                    console.log("Audio blocked:", error);
                    audio.onended = null;
                    resolve();
                });
            });

        const playSequence = async () => {
            while (!cancelled) {
                // 1. Mard Bano
                await playAudio(mardAudio);
                if (cancelled) break;

                // 2. Wait 3 seconds
                await wait(3000);
                if (cancelled) break;

                // 3. Chus Lo
                await playAudio(chusAudio);
                if (cancelled) break;

                // 4. Wait 5 seconds
                await wait(5000);
                if (cancelled) break;

                // 5. Mard Bano final time
                await playAudio(mardAudio);
                if (cancelled) break;

                // 6. Wait 3 seconds, then repeat
                await wait(3000);
            }
        };

        chusAudio.volume = 1;
        mardAudio.volume = 0.65;

        chusAudio.loop = false;
        mardAudio.loop = false;

        chusAudio.currentTime = 0;
        mardAudio.currentTime = 0;

        playSequence();

        return () => {
            cancelled = true;

            if (timer) clearTimeout(timer);

            chusAudio.pause();
            mardAudio.pause();

            chusAudio.currentTime = 0;
            mardAudio.currentTime = 0;

            chusAudio.onended = null;
            mardAudio.onended = null;
        };
    }, [active]);

    // Reset group when leaving Billboard
    useEffect(() => {
        if (!active) {
            setGroup(0);
            setEndedVideos([]);
        }
    }, [active]);

    // Navigation lock
    const lockNavigation = () => {
        wheelLock.current = true;

        if (wheelTimer.current) {
            clearTimeout(wheelTimer.current);
        }

        wheelTimer.current = setTimeout(() => {
            wheelLock.current = false;
        }, 850);
    };

    // Change video group
    const changeGroup = (direction) => {
        if (!active || wheelLock.current) return;

        lockNavigation();

        if (direction > 0) {
            setGroup((previous) => (previous + 1) % 2);
        } else {
            if (group === 0) {
                onBackToStory?.();
            } else {
                setGroup(0);
            }
        }

        setEndedVideos([]);
    };

    // Play / pause videos
    useEffect(() => {
        const videos =
            screenRef.current?.querySelectorAll("video");

        if (!videos) return;

        videos.forEach((video) => {
            if (active) {
                video.play().catch(() => { });
            } else {
                video.pause();
                video.currentTime = 0;
            }
        });
    }, [active, group]);

    // Automatically switch after all 3 videos end
    useEffect(() => {
        if (!active || endedVideos.length !== 3) return;

        const timer = setTimeout(() => {
            setGroup((previous) => (previous + 1) % 2);
            setEndedVideos([]);
        }, 700);

        return () => clearTimeout(timer);
    }, [endedVideos, active]);

    // Desktop wheel
    const handleWheel = (event) => {
        event.preventDefault();
        event.stopPropagation();

        if (!active || wheelLock.current) return;
        if (Math.abs(event.deltaY) < 15) return;

        changeGroup(event.deltaY > 0 ? 1 : -1);
    };

    // Mobile touch start
    const handleTouchStart = (event) => {
        if (!active) return;

        touchStartY.current =
            event.touches[0].clientY;
    };

    // Mobile swipe
    const handleTouchEnd = (event) => {
        if (!active || touchStartY.current === null) return;

        const endY = event.changedTouches[0].clientY;

        const difference =
            touchStartY.current - endY;

        touchStartY.current = null;

        if (Math.abs(difference) < 45) return;
        if (wheelLock.current) return;

        changeGroup(difference > 0 ? 1 : -1);
    };

    // Video ended
    const handleVideoEnded = (index) => {
        setEndedVideos((previous) => {
            if (previous.includes(index)) return previous;
            return [...previous, index];
        });
    };

    // Cleanup
    useEffect(() => {
        return () => {
            if (wheelTimer.current) {
                clearTimeout(wheelTimer.current);
            }

            if (audioTimerRef.current) {
                clearTimeout(audioTimerRef.current);
            }
        };
    }, []);

    return (
        <section
            className={`billboard-scene ${active ? "billboard-active" : ""
                }`}
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
        >
            <div className="billboard-background" />

            <div
                className="billboard-screen"
                key={group}
                ref={screenRef}
            >
                {currentVideos.map((src, index) => (
                    <div
                        className="billboard-video-panel"
                        key={src}
                    >
                        <video
                            className="billboard-video"
                            src={src}
                            autoPlay={active}
                            muted
                            playsInline
                            preload="auto"
                            onEnded={() =>
                                handleVideoEnded(index)
                            }
                        />
                    </div>
                ))}
            </div>

            <button
                className="billboard-arrow billboard-arrow-left"
                onClick={() => {
                    if (group === 1) {
                        setGroup(0);
                        setEndedVideos([]);
                    }
                }}
                aria-label="Previous videos"
            >
                ‹
            </button>

            <button
                className="billboard-arrow billboard-arrow-right"
                onClick={() => changeGroup(1)}
                aria-label="Next videos"
            >
                ›
            </button>

            <div className="billboard-video-info">
                MEMORY {group === 0 ? "01–03" : "04–06"}
            </div>
        </section>
    );
}

export default BillboardScene;
