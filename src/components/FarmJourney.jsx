
import { useEffect, useRef, useState } from "react";
//import TrackedBoardOverlay from "./TrackedBoardOverlay";
import "./FarmJourney.css";

function FarmJourney({
    active = false,
    zoom = 0,
    onComplete,
}) {
    const videoRef = useRef(null);
    const audioRef = useRef(null);
    const completionTimerRef = useRef(null);

    const activeRef = useRef(active);
    const onCompleteRef = useRef(onComplete);

    const [showGreeting, setShowGreeting] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [paused, setPaused] = useState(false);

    activeRef.current = active;
    onCompleteRef.current = onComplete;

    // Create audio once
    useEffect(() => {
        const audio = new Audio("/welcome4.mp3");

        audio.loop = false;
        audio.volume = 1;
        audio.preload = "auto";

        audioRef.current = audio;

        audio.onended = () => {
            completionTimerRef.current = setTimeout(() => {
                if (activeRef.current) {
                    onCompleteRef.current?.();
                }
            }, 2000);
        };

        return () => {
            if (completionTimerRef.current) {
                clearTimeout(completionTimerRef.current);
            }

            audio.pause();
            audio.currentTime = 0;
            audio.onended = null;
            audioRef.current = null;
        };
    }, []);

    // Scene activation
    useEffect(() => {
        const video = videoRef.current;
        const audio = audioRef.current;

        if (!video || !audio) return;

        if (active) {
            if (completionTimerRef.current) {
                clearTimeout(completionTimerRef.current);
            }

            audio.pause();
            audio.currentTime = 0;

            setShowGreeting(false);
            setPaused(false);
            setCurrentTime(0);

            video.currentTime = 0;
            video.playbackRate = 0.75;

            video.play().catch(() => { });
        } else {
            video.pause();
            video.currentTime = 0;

            audio.pause();
            audio.currentTime = 0;

            setShowGreeting(false);
            setPaused(false);
            setCurrentTime(0);

            if (completionTimerRef.current) {
                clearTimeout(completionTimerRef.current);
            }
        }
    }, [active]);

    // Video finished: play greeting audio
    const handleVideoEnd = () => {
        setShowGreeting(true);

        const audio = audioRef.current;

        if (audio) {
            audio.currentTime = 0;

            audio.play().catch((error) => {
                console.log("Farm greeting audio blocked:", error);
            });
        }
    };

    // Tap to pause / resume
    const togglePlayback = () => {
        if (!active) return;

        const video = videoRef.current;
        const audio = audioRef.current;

        if (!video || !audio) return;

        if (!video.ended) {
            if (video.paused) {
                video.play().catch(() => { });
                setPaused(false);
            } else {
                video.pause();
                audio.pause();
                setPaused(true);
            }
        } else if (!audio.ended) {
            if (audio.paused) {
                audio.play().catch(() => { });
                setPaused(false);
            } else {
                audio.pause();
                setPaused(true);
            }
        }
    };

    return (
        <section
            className={`farm-journey ${paused ? "media-paused" : ""
                }`}
            style={{
                "--farm-zoom": 1 + zoom * 1.8,
                "--farm-content-zoom": 1 + zoom * 0.12,
            }}
            onClick={togglePlayback}
        >
            <video
                ref={videoRef}
                className="farm-video"
                muted
                playsInline
                preload="auto"
                onTimeUpdate={(event) =>
                    setCurrentTime(event.currentTarget.currentTime)
                }
                onEnded={handleVideoEnd}
            >
                <source src="/kingdom.mp4" type="video/mp4" />
            </video>



            <div className="farm-overlay" />

            {showGreeting && (
                <div className="buffalo-greetings">
                    <div className="buffalo-greeting buffalo-greeting-left">
                        <span className="greeting-dot dot-one" />
                        <span className="greeting-dot dot-two" />
                        <span className="greeting-dot dot-three" />

                        <div className="greeting-cloud">
                            नमस्ते मालिक! कइसन बानी
                        </div>
                    </div>

                    <div className="buffalo-greeting buffalo-greeting-right">
                        <span className="greeting-dot dot-one" />
                        <span className="greeting-dot dot-two" />
                        <span className="greeting-dot dot-three" />

                        <div className="greeting-cloud">
                            नमस्ते मालिक! कइसन बानी
                        </div>
                    </div>
                </div>
            )}

            <div className="farm-content">
                <span className="farm-eyebrow">
                    ✦ स्वागत बा ✦
                </span>

                <h1>
                    जीवन आ खुशियन से
                    <span>भरल संसार.</span>
                </h1>

                <p>
                    हर कोना के एगो कहानी बा, हर पल में एगो याद समाइल बा।
                    चलीं, एह सुंदर खेत के सैर कइल जाव।
                </p>
            </div>

            <div className="video-tap-hint">
                {paused ? "" : "Ⅱ TAP TO PAUSE"}
            </div>
        </section>
    );
}

export default FarmJourney;
