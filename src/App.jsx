import { useEffect, useRef, useState } from "react";

import Entrance from "./components/Entrance";
import Welcome from "./components/Welcome";
import FarmJourney from "./components/FarmJourney";
import CinematicVideo from "./components/CinematicVideo";
import BillboardScene from "./components/BillboardScene";

import "./styles/global.css";

function App() {
    const [entered, setEntered] = useState(false);

    const [scene, setScene] = useState("welcome");
    const [outgoingScene, setOutgoingScene] = useState(null);

    const [welcomeZoom, setWelcomeZoom] = useState(0);
    const [farmZoom, setFarmZoom] = useState(0);
    const [storyTime, setStoryTime] = useState(0);

    const [transitioning, setTransitioning] = useState(false);

    const sceneRef = useRef("welcome");

    const welcomeZoomRef = useRef(0);
    const farmZoomRef = useRef(0);
    const storyTimeRef = useRef(0);

    const videoRef = useRef(null);

    const transitionRef = useRef(false);
    const transitionTimer = useRef(null);
    const storyResumeTimer = useRef(null);

    const touchStartY = useRef(null);
    const returningFromBillboardRef = useRef(false);

    // WELCOME ZOOM
    const changeWelcomeZoom = (value) => {
        const next = Math.max(0, Math.min(1, value));

        welcomeZoomRef.current = next;
        setWelcomeZoom(next);
    };

    // FARM ZOOM
    const changeFarmZoom = (value) => {
        const next = Math.max(0, Math.min(1, value));

        farmZoomRef.current = next;
        setFarmZoom(next);
    };

    // STORY VIDEO TIME
    const changeStoryTime = (value) => {
        const video = videoRef.current;

        if (!video) return;

        const duration = Number.isFinite(video.duration)
            ? video.duration
            : 43.21;

        const next = Math.max(0, Math.min(duration, value));

        video.currentTime = next;

        storyTimeRef.current = next;
        setStoryTime(next);
    };

    const handleVideoProgress = (time) => {
        storyTimeRef.current = time;
        setStoryTime(time);
    };

    // SCENE TRANSITION
    const startTransition = (nextScene) => {
        if (transitionRef.current) return;

        const previousScene = sceneRef.current;

        if (previousScene === nextScene) return;

        if (storyResumeTimer.current) {
            clearTimeout(storyResumeTimer.current);
            storyResumeTimer.current = null;
        }

        const video = videoRef.current;

        if (video) {
            video.pause();
        }

        transitionRef.current = true;

        setTransitioning(true);
        setOutgoingScene(previousScene);

        sceneRef.current = nextScene;
        setScene(nextScene);

        if (transitionTimer.current) {
            clearTimeout(transitionTimer.current);
        }

        transitionTimer.current = setTimeout(() => {
            transitionRef.current = false;

            setTransitioning(false);
            setOutgoingScene(null);
        }, 1400);
    };

    // FARM VIDEO + AUDIO SEQUENCE COMPLETE
    const handleFarmComplete = () => {
        if (sceneRef.current !== "farm") return;

        changeStoryTime(0);
        startTransition("story");
    };

    // STORY VIDEO COMPLETE
    const handleStoryComplete = () => {
        if (sceneRef.current !== "story") return;

        startTransition("billboard");
    };

    // RETURN FROM BILLBOARD TO STORY
    const handleBackToStory = () => {
        const video = videoRef.current;

        if (video) {
            video.pause();
        }

        returningFromBillboardRef.current = true;

        startTransition("story");
    };

    // RESTORE STORY VIDEO'S LAST FRAME
    useEffect(() => {
        if (scene !== "story") return;

        if (!returningFromBillboardRef.current) return;

        returningFromBillboardRef.current = false;

        const video = videoRef.current;

        if (!video) return;

        const restoreLastFrame = () => {
            const duration = Number.isFinite(video.duration)
                ? video.duration
                : 43.21;

            const lastFrameTime = Math.max(0, duration - 0.08);

            video.pause();
            video.currentTime = lastFrameTime;

            storyTimeRef.current = lastFrameTime;
            setStoryTime(lastFrameTime);
        };

        if (video.readyState >= 1) {
            restoreLastFrame();
        } else {
            video.addEventListener("loadedmetadata", restoreLastFrame, {
                once: true,
            });
        }

        return () => {
            video.removeEventListener("loadedmetadata", restoreLastFrame);
        };
    }, [scene]);

    // CAMERA / SCROLL MOVEMENT
    const handleCameraMovement = (delta) => {
        if (!entered || transitionRef.current) return;

        if (Math.abs(delta) < 0.5) return;

        const direction = delta > 0 ? 1 : -1;

        // WELCOME SCENE
        if (sceneRef.current === "welcome") {
            const next = welcomeZoomRef.current + delta / 700;

            if (next >= 1 && direction > 0) {
                changeWelcomeZoom(1);
                changeFarmZoom(0);

                startTransition("farm");
            } else {
                changeWelcomeZoom(next);
            }

            return;
        }

        // FARM SCENE
        if (sceneRef.current === "farm") {
            const next = farmZoomRef.current + delta / 700;

            const farmVideo = document.querySelector(".farm-video");

            if (farmVideo) {
                farmVideo.playbackRate =
                    direction > 0 ? 2.5 : 0.75;
            }

            if (next >= 1 && direction > 0) {
                changeFarmZoom(1);
                changeStoryTime(0);

                startTransition("story");
            } else if (next <= 0 && direction < 0) {
                changeFarmZoom(0);
                changeWelcomeZoom(0);

                startTransition("welcome");
            } else {
                changeFarmZoom(next);
            }

            return;
        }

        // STORY SCENE
        if (sceneRef.current === "story") {
            const video = videoRef.current;

            if (!video) return;

            // Scroll ke dauran video temporarily pause hogi
            video.pause();

            if (storyResumeTimer.current) {
                clearTimeout(storyResumeTimer.current);
                storyResumeTimer.current = null;
            }

            const duration = Number.isFinite(video.duration)
                ? video.duration
                : 43.21;

            const next = Math.max(
                0,
                Math.min(
                    duration,
                    video.currentTime + delta * 0.012
                )
            );

            changeStoryTime(next);

            // Story -> Billboard
            if (direction > 0 && next >= duration - 0.05) {
                changeStoryTime(duration);
                startTransition("billboard");
                return;
            }

            // Story -> Farm
            if (next <= 0 && direction < 0) {
                changeStoryTime(0);
                changeFarmZoom(0);

                startTransition("farm");
                return;
            }

            // Scroll down ke baad video resume
            if (direction > 0) {
                storyResumeTimer.current = setTimeout(() => {
                    if (sceneRef.current === "story") {
                        const currentVideo = videoRef.current;

                        if (currentVideo) {
                            currentVideo.playbackRate = 0.75;
                            currentVideo.play().catch(() => { });
                        }
                    }
                }, 300);
            }
        }

        // Billboard ka scroll uske component mein handle hota hai.
    };

    // GLOBAL WHEEL + TOUCH CONTROLS
    useEffect(() => {
        const handleWheel = (event) => {
            if (!entered) return;

            event.preventDefault();
            handleCameraMovement(event.deltaY);
        };

        const handleTouchStart = (event) => {
            if (!entered) return;

            if (sceneRef.current === "billboard") return;

            touchStartY.current = event.touches[0].clientY;
        };

        const handleTouchEnd = (event) => {
            if (!entered || touchStartY.current === null) return;

            if (sceneRef.current === "billboard") {
                touchStartY.current = null;
                return;
            }

            const endY = event.changedTouches[0].clientY;

            const difference = touchStartY.current - endY;

            if (Math.abs(difference) > 8) {
                handleCameraMovement(difference);
            }

            touchStartY.current = null;
        };

        window.addEventListener("wheel", handleWheel, {
            passive: false,
        });

        window.addEventListener("touchstart", handleTouchStart, {
            passive: true,
        });

        window.addEventListener("touchend", handleTouchEnd, {
            passive: true,
        });

        return () => {
            window.removeEventListener("wheel", handleWheel);
            window.removeEventListener("touchstart", handleTouchStart);
            window.removeEventListener("touchend", handleTouchEnd);

            if (transitionTimer.current) {
                clearTimeout(transitionTimer.current);
            }

            if (storyResumeTimer.current) {
                clearTimeout(storyResumeTimer.current);
            }
        };
    }, [entered]);

    // SCENE LAYER CLASSES
    const getLayerClass = (layerName) => {
        const classes = [
            "scene-layer",
            `${layerName}-layer`,
        ];

        classes.push(
            scene === layerName
                ? "scene-visible"
                : "scene-hidden"
        );

        if (
            transitioning &&
            outgoingScene === layerName
        ) {
            classes.push("scene-exiting");
        }

        return classes.join(" ");
    };

    // MAIN RENDER
    return (
        <main className="app-main">
            {!entered ? (
                <Entrance onEnter={() => setEntered(true)} />
            ) : (
                <div className="cinematic-stage">

                    {/* WELCOME SCENE */}
                    <div className={getLayerClass("welcome")}>
                        <Welcome
                            zoom={welcomeZoom}
                            active={scene === "welcome"}
                        />
                    </div>

                    {/* FARM SCENE */}
                    <div className={getLayerClass("farm")}>
                        <FarmJourney
                            active={scene === "farm"}
                            zoom={farmZoom}
                            onComplete={handleFarmComplete}
                        />
                    </div>

                    {/* STORY VIDEO SCENE */}
                    <div className={getLayerClass("story")}>
                        <CinematicVideo
                            active={scene === "story"}
                            videoRef={videoRef}
                            onProgress={handleVideoProgress}
                            onComplete={handleStoryComplete}
                        />
                    </div>

                    {/* BILLBOARD SCENE */}
                    <div className={getLayerClass("billboard")}>
                        <BillboardScene
                            active={scene === "billboard"}
                            onBackToStory={handleBackToStory}
                        />
                    </div>

                </div>
            )}
        </main>
    );
}

export default App;