
import { useEffect, useRef, useState } from "react";
//import TrackedBoardOverlay from "./TrackedBoardOverlay";
import "./Welcome.css";

function Welcome({ zoom = 0, active = false }) {
    const audioRef = useRef(null);
    const videoRef = useRef(null);

    const [currentTime, setCurrentTime] = useState(0);
    const [paused, setPaused] = useState(false);

    // Existing welcome audio
    useEffect(() => {
        const audio = new Audio("/welcome2.mpeg");

        audio.loop = true;
        audio.volume = 1;
        audio.preload = "auto";

        audioRef.current = audio;

        return () => {
            audio.pause();
            audio.currentTime = 0;
            audioRef.current = null;
        };
    }, []);

    // Start / stop when scene changes
    useEffect(() => {
        const audio = audioRef.current;
        const video = videoRef.current;

        if (!audio || !video) return;

        if (active) {
            setPaused(false);

            video.play().catch(() => { });
            audio.play().catch((error) => {
                console.log("Welcome audio blocked:", error);
            });
        } else {
            video.pause();
            audio.pause();
            audio.currentTime = 0;

            setPaused(false);
        }
    }, [active]);

    // Tap to pause / resume
    const togglePlayback = () => {
        const video = videoRef.current;
        const audio = audioRef.current;

        if (!active || !video || !audio) return;

        if (video.paused) {
            video.play().catch(() => { });
            audio.play().catch(() => { });
            setPaused(false);
        } else {
            video.pause();
            audio.pause();
            setPaused(true);
        }
    };

    return (
        <section
            className={`welcome-section ${paused ? "media-paused" : ""
                }`}
            style={{
                "--welcome-zoom": 1 + zoom * 2.6,
                "--welcome-content-zoom": 1 + zoom * 0.12,
            }}
            onClick={togglePlayback}
        >
            <video
                ref={videoRef}
                className="welcome-video"
                autoPlay={active}
                muted
                loop
                playsInline
                preload="auto"
                onTimeUpdate={(event) =>
                    setCurrentTime(event.currentTarget.currentTime)
                }
            >
                <source src="/welcome.mp4" type="video/mp4" />
            </video>



            <div className="welcome-overlay" />

            <div className="welcome-content">
                <span className="welcome-eyebrow">
                    ✦ Kuchu Puchu aa gailan ✦
                </span>

                <h1>
                    WELCOME
                    <span>YADAV JII.</span>
                </h1>

                <p>
                    हमनी जा इहाँ रउआ स्वागत में खड़ा बानी यादव जी, आईं धीरे-धीरे कदम बढ़ाईं...
                </p>
            </div>

            <div className="welcome-bottom">
                A WARM WELCOME TO OUR BROTHER SATYAM
            </div>

            <div className="video-tap-hint">
                {paused ? "▶ " : "Ⅱ"}
            </div>
        </section>
    );
}

export default Welcome;
