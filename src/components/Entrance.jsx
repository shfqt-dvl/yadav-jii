
import { useState } from "react";
import "./Entrance.css";

const CORRECT_PASSWORD = "0512";

function Entrance({ onEnter }) {
    const [password, setPassword] = useState("");
    const [unlocked, setUnlocked] = useState(false);
    const [error, setError] = useState("");

    const handleUnlock = (e) => {
        e.preventDefault();

        if (password.trim() === CORRECT_PASSWORD) {
            setError("");
            setUnlocked(true);
        } else {
            setPassword("");
            setError("Incorrect password. Please try again.");
        }
    };

    const handlePosterClick = () => {
        if (!unlocked) return;
        onEnter?.();
    };

    return (
        <section className="entrance">

            {/* YOUR ORIGINAL ENTRANCE VIDEO */}
            <video
                className="entrance-video"
                autoPlay
                muted
                loop
                playsInline
                preload="auto"
            >
                <source src="/entrance.mp4" type="video/mp4" />
            </video>

            <div className="entrance-video-overlay" />

            {/* PASSWORD GATEWAY */}
            <div
                className={`password-gateway ${unlocked ? "gateway-hidden" : ""
                    }`}
            >
                <div className="gateway-inner">
                    <span className="gateway-star">✦</span>

                    <span className="gateway-eyebrow">
                        A PRIVATE BIRTHDAY EXPERIENCE
                    </span>

                    <h1>
                        A Special Journey
                        <br />
                        Awaits You
                    </h1>

                    <p>
                        Enter the secret password to unlock your special journey.
                    </p>

                    <form onSubmit={handleUnlock}>
                        <label htmlFor="entrance-password">
                            ENTER SECRET PASSWORD
                        </label>

                        <input
                            id="entrance-password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            autoComplete="off"
                            disabled={unlocked}
                        />

                        {error && (
                            <p className="password-error">{error}</p>
                        )}

                        <button type="submit" disabled={unlocked}>
                            UNLOCK THE GATE <span>→</span>
                        </button>
                    </form>

                    <span className="gateway-footer">
                        ✦ MADE ESPECIALLY FOR YOU ✦
                    </span>
                </div>
            </div>

            {/* DARK RED CURTAIN */}
            <div
                className={`entrance-curtain curtain-left ${unlocked ? "curtain-open" : ""
                    }`}
            />

            <div
                className={`entrance-curtain curtain-right ${unlocked ? "curtain-open" : ""
                    }`}
            />

            {/* INVISIBLE CLICK AREA OVER THE REAL WOODEN POSTER */}
            <button
                type="button"
                className={`poster-hotspot ${unlocked ? "poster-hotspot-active" : ""
                    }`}
                onClick={handlePosterClick}
                aria-label="Enter the farm"
                tabIndex={unlocked ? 0 : -1}
                disabled={!unlocked}
            />

            {!unlocked && (
                <div className="entrance-bottom">
                    A SPECIAL JOURNEY AWAITS YOU
                </div>
            )}

        </section>
    );
}

export default Entrance;
