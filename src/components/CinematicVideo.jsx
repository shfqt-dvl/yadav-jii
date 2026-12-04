import { useEffect, useRef, useState } from "react";
import "./CinematicVideo.css";

const VIDEO_DURATION = 43.21;

function getPosition(time, keyframes) {
    if (time <= keyframes[0].time) return keyframes[0];

    for (let i = 0; i < keyframes.length - 1; i++) {
        const a = keyframes[i];
        const b = keyframes[i + 1];

        if (time >= a.time && time <= b.time) {
            const progress = (time - a.time) / (b.time - a.time);

            return {
                x: a.x + (b.x - a.x) * progress,
                y: a.y + (b.y - a.y) * progress,
            };
        }
    }

    return keyframes[keyframes.length - 1];
}

// Visual dialogues only — no voice playback
const DIALOGUES = [
    {
        id: "chaff",
        start: 0.45,
        end: 2.9,
        text: "चल मेरी गाड़ी, तू टुक-टुक… आज चारा तैयार करीं!",
        speaker: "Satyam",
        positions: [
            { time: 0.45, x: 37, y: 31 },
            { time: 1.4, x: 44, y: 26 },
            { time: 2.2, x: 48, y: 23 },
            { time: 2.9, x: 50, y: 23 },
        ],
    },
    {
        id: "milking",
        start: 4.9,
        end: 8.65,
        text: "अरे भइया, ससुरा लात मत मारिहऽ रे!",
        speaker: "Satyam",
        positions: [
            { time: 4.9, x: 51, y: 35 },
            { time: 6.1, x: 51, y: 34 },
            { time: 7.3, x: 50, y: 35 },
            { time: 8.65, x: 50, y: 36 },
        ],
    },
    {
        id: "feeding",
        start: 8.95,
        end: 11.55,
        text: "आ जा रानी, आराम से खा… पूरा पेट भरऽ!",
        speaker: "Satyam",
        positions: [
            { time: 8.95, x: 62, y: 34 },
            { time: 10.1, x: 63, y: 29 },
            { time: 11.55, x: 65, y: 27 },
        ],
    },
    {
        id: "namaste",
        start: 11.8,
        end: 13.55,
        text: "चलऽ, आज के काम समाप्त भइल… अब आराम करीं, राजा!",
        speaker: "Satyam",
        positions: [
            { time: 11.8, x: 51, y: 21 },
            { time: 12.6, x: 52, y: 20 },
            { time: 13.55, x: 52, y: 20 },
        ],
    },
    {
        id: "surprise",
        start: 16.45,
        end: 19.7,
        text: "अरे बाप रे! ई सजावट हमरा खातिर?!",
        speaker: "Satyam",
        positions: [
            { time: 16.45, x: 38, y: 25 },
            { time: 17.3, x: 40, y: 23 },
            { time: 18.4, x: 44, y: 22 },
            { time: 19.7, x: 46, y: 23 },
        ],
    },
    {
        id: "friends",
        start: 23.65,
        end: 25.8,
        text: "अरे भइलोग! तू लोग इहाँ?!",
        speaker: "Satyam",
        positions: [
            { time: 23.65, x: 66, y: 29 },
            { time: 24.5, x: 65, y: 27 },
            { time: 25.8, x: 63, y: 27 },
        ],
    },
    {
        id: "party",
        start: 38.0,
        end: 42.5,
        text: "चलो भाई, अब पार्टी करते हैं!",
        speaker: "Friend",
        positions: [
            { time: 38.0, x: 27, y: 27 },
            { time: 40.0, x: 29, y: 25 },
            { time: 42.5, x: 31, y: 25 },
        ],
    },
];

const BIRTHDAY_CLOUDS = [
    {
        id: "birthday-one",
        text: "हैप्पी बर्थडे सत्यम भाई!",
        positions: [
            { time: 26.0, x: 27, y: 36 },
            { time: 28.5, x: 29, y: 34 },
            { time: 31.0, x: 30, y: 35 },
        ],
    },
    {
        id: "birthday-two",
        text: "जन्मदिन मुबारक हो भाई!",
        positions: [
            { time: 26.0, x: 51, y: 33 },
            { time: 28.5, x: 51, y: 31 },
            { time: 31.0, x: 52, y: 32 },
        ],
    },
    {
        id: "birthday-three",
        text: "आज तो जमके मजा आएगा!",
        positions: [
            { time: 26.0, x: 75, y: 36 },
            { time: 28.5, x: 73, y: 34 },
            { time: 31.0, x: 72, y: 35 },
        ],
    },
];

function ThoughtCloud({
    text,
    position,
    speaker,
    delay = 0,
}) {
    return (
        <div
            className={`thought-cloud-wrap ${speaker === "Friend" ? "friend-cloud" : ""
                }`}
            style={{
                left: `${position.x}%`,
                top: `${position.y}%`,
                "--cloud-delay": `${delay}ms`,
            }}
        >
            <div className="thought-cloud">
                <span className="thought-cloud-text">{text}</span>
            </div>

            <span className="thought-dot thought-dot-one" />
            <span className="thought-dot thought-dot-two" />
            <span className="thought-dot thought-dot-three" />
        </div>
    );
}

function CinematicVideo({
    active = false,
    videoRef,
    onProgress,
    onComplete,
}) {
    const [currentTime, setCurrentTime] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const completionTimerRef = useRef(null);
    const completedRef = useRef(false);

    const zoomPoints = [
        [0, 1],
        [0.12, 1.13],
        [0.25, 1.02],
        [0.42, 1.12],
        [0.58, 1.02],
        [0.78, 1.14],
        [0.9, 1.03],
        [1, 1.16],
    ];

    const getZoom = () => {
        const position = Math.min(currentTime / VIDEO_DURATION, 1);

        for (let i = 0; i < zoomPoints.length - 1; i++) {
            const [start, startZoom] = zoomPoints[i];
            const [end, endZoom] = zoomPoints[i + 1];

            if (position >= start && position <= end) {
                const amount = (position - start) / (end - start);

                return startZoom + (endZoom - startZoom) * amount;
            }
        }

        return 1;
    };

    // Auto-play when Story scene becomes active
    useEffect(() => {
        const video = videoRef?.current;

        if (!video) return;

        if (active) {
            completedRef.current = false;
            setIsPaused(false);

            video.playbackRate = 0.75;
            video.play().catch(() => {
                setIsPaused(true);
            });
        } else {
            video.pause();
        }

        return () => {
            video.pause();
        };
    }, [active, videoRef]);

    // Clear pending transition when component becomes inactive/unmounts
    useEffect(() => {
        return () => {
            if (completionTimerRef.current) {
                clearTimeout(completionTimerRef.current);
            }
        };
    }, []);

    // Tap/click video to pause or resume
    const togglePlayback = (event) => {
        if (event) event.stopPropagation();

        const video = videoRef?.current;

        if (!video || !active || completedRef.current) return;

        if (video.paused) {
            video.play().then(() => {
                setIsPaused(false);
            }).catch(() => {
                setIsPaused(true);
            });
        } else {
            video.pause();
            setIsPaused(true);
        }
    };

    const handleTimeUpdate = () => {
        const video = videoRef?.current;

        if (!video) return;

        setCurrentTime(video.currentTime);
        onProgress?.(video.currentTime);
    };

    // After the video ends, wait 2 seconds and open Billboard
    const handleVideoEnded = () => {
        if (completedRef.current) return;

        completedRef.current = true;
        setIsPaused(true);

        if (completionTimerRef.current) {
            clearTimeout(completionTimerRef.current);
        }

        completionTimerRef.current = setTimeout(() => {
            if (active) {
                onComplete?.();
            }
        }, 2000);
    };

    const getSceneContent = () => {
        if (currentTime < 4.7) {
            return {
                icon: "✦",
                eyebrow: "गाँव आ खेती के दिनचर्या ",
                heading: "हर दिन के शुरुआत देखभाल से होला.",
                description: "Hard work is the heart of our farm.",
                id: "chaff",
            };
        }

        if (currentTime < 8.9) {
            return {
                icon: "◈",
                eyebrow: "PURE CARE. PURE FRESHNESS.",
                heading: "रोज़ के देखभाल के एगो पलe.",
                description: "Every little effort makes a difference.",
                id: "milk",
            };
        }

        if (currentTime < 16.2) {
            return {
                icon: "❋",
                eyebrow: "FRESH FROM OUR FARM",
                heading: "प्रकृति के करीब एगो जिनगी.",
                description: "Fresh fodder, happy moments.",
                id: "feeding",
            };
        }

        return {
            icon: "✧",
            eyebrow: "A SPECIAL DAY",
            heading: "एगो यादगार दिन.",
            description: "Celebrating life, friendship and happiness.",
            id: "birthday",
        };
    };

    const sceneContent = getSceneContent();

    const activeDialogue = DIALOGUES.find(
        (dialogue) =>
            currentTime >= dialogue.start &&
            currentTime <= dialogue.end
    );

    const birthdayActive =
        currentTime >= 26.0 && currentTime <= 31.0;

    return (
        <section
            className={`cinematic-video-scene ${active ? "video-scene-active" : ""
                }`}
            style={{
                "--story-zoom": getZoom(),
            }}
        >
            <div
                className="story-video-frame"
                onClick={togglePlayback}
            >
                <video
                    ref={videoRef}
                    className="story-video"
                    muted
                    playsInline
                    preload="auto"
                    onTimeUpdate={handleTimeUpdate}
                    onEnded={handleVideoEnded}
                >
                    <source
                        src="/farm-story-combined.mp4"
                        type="video/mp4"
                    />
                </video>

                {active && (
                    <div className="story-playback-hint">
                        {isPaused ? "▶" : "Ⅱ "}
                    </div>
                )}
            </div>

            <div className="story-video-shade" />

            <div className="story-caption" key={sceneContent.id}>
                <span className="story-caption-icon">
                    {sceneContent.icon}
                </span>

                <span className="story-caption-eyebrow">
                    {sceneContent.eyebrow}
                </span>

                <h2>{sceneContent.heading}</h2>
                <p>{sceneContent.description}</p>

                <span className="story-caption-line" />
            </div>

            <div className="story-dialogue-layer">
                {activeDialogue && (
                    <ThoughtCloud
                        key={activeDialogue.id}
                        text={activeDialogue.text}
                        speaker={activeDialogue.speaker}
                        position={getPosition(
                            currentTime,
                            activeDialogue.positions
                        )}
                    />
                )}

                {birthdayActive &&
                    BIRTHDAY_CLOUDS.map((cloud, index) => (
                        <ThoughtCloud
                            key={cloud.id}
                            text={cloud.text}
                            speaker="Friend"
                            delay={index * 180}
                            position={getPosition(
                                currentTime,
                                cloud.positions
                            )}
                        />
                    ))}
            </div>
        </section>
    );
}

export default CinematicVideo;