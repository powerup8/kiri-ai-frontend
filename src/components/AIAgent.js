import React, { useState, useEffect } from 'react';

const AIAgent = ({ isSpeaking, isListening }) => {

    const [mouthOpen, setMouthOpen] = useState(false);
    const [eyeBlink, setEyeBlink] = useState(false);

    // Animate mouth when speaking
    useEffect(() => {
        if (isSpeaking) {
            const interval = setInterval(() => {
                setMouthOpen(prev => !prev);
            }, 200);
            return () => clearInterval(interval);
        } else {
            setMouthOpen(false);
        }
    }, [isSpeaking]);

    // Blink eyes randomly
    useEffect(() => {
        const interval = setInterval(() => {
            setEyeBlink(true);
            setTimeout(() => setEyeBlink(false), 200);
        }, 3000);
        return () => clearInterval(interval);
    }, []);

    return (
        <div style={styles.agentContainer}>

            {/* Status Badge */}
            <div style={{
                ...styles.statusBadge,
                backgroundColor:
                    isSpeaking ? '#1a73e8' :
                    isListening ? '#28a745' : '#6c757d'
            }}>
                {isSpeaking ? '🔊 Speaking' :
                 isListening ? '👂 Listening' :
                 '🤖 Ready'}
            </div>

            {/* AI Face */}
            <svg
                width="200"
                height="200"
                viewBox="0 0 200 200"
                style={styles.agentFace}
            >
                {/* Head */}
                <circle
                    cx="100" cy="100" r="90"
                    fill="#1a73e8"
                    stroke="#0d47a1"
                    strokeWidth="3"
                />

                {/* Inner face */}
                <circle
                    cx="100" cy="100" r="75"
                    fill="#2196F3"
                />

                {/* Left Eye */}
                <ellipse
                    cx="72" cy="82"
                    rx="12"
                    ry={eyeBlink ? 2 : 14}
                    fill="white"
                />
                <circle
                    cx="75" cy="85"
                    r={eyeBlink ? 1 : 6}
                    fill="#0d47a1"
                />
                <circle
                    cx="77" cy="83"
                    r={eyeBlink ? 0 : 2}
                    fill="white"
                />

                {/* Right Eye */}
                <ellipse
                    cx="128" cy="82"
                    rx="12"
                    ry={eyeBlink ? 2 : 14}
                    fill="white"
                />
                <circle
                    cx="131" cy="85"
                    r={eyeBlink ? 1 : 6}
                    fill="#0d47a1"
                />
                <circle
                    cx="133" cy="83"
                    r={eyeBlink ? 0 : 2}
                    fill="white"
                />

                {/* Nose */}
                <ellipse
                    cx="100" cy="108"
                    rx="6" ry="4"
                    fill="#1565C0"
                />

                {/* Mouth */}
                {mouthOpen ? (
                    <ellipse
                        cx="100" cy="130"
                        rx="22" ry="14"
                        fill="#0d47a1"
                    />
                ) : (
                    <path
                        d="M 78 128 Q 100 145 122 128"
                        stroke="white"
                        strokeWidth="4"
                        fill="none"
                        strokeLinecap="round"
                    />
                )}

                {/* Ears */}
                <ellipse
                    cx="12" cy="100"
                    rx="12" ry="18"
                    fill="#1a73e8"
                    stroke="#0d47a1"
                    strokeWidth="2"
                />
                <ellipse
                    cx="188" cy="100"
                    rx="12" ry="18"
                    fill="#1a73e8"
                    stroke="#0d47a1"
                    strokeWidth="2"
                />

                {/* AI Circuit lines */}
                <line
                    x1="30" y1="60"
                    x2="50" y2="60"
                    stroke="#90CAF9"
                    strokeWidth="1.5"
                />
                <line
                    x1="150" y1="60"
                    x2="170" y2="60"
                    stroke="#90CAF9"
                    strokeWidth="1.5"
                />
                <line
                    x1="30" y1="140"
                    x2="50" y2="140"
                    stroke="#90CAF9"
                    strokeWidth="1.5"
                />
                <line
                    x1="150" y1="140"
                    x2="170" y2="140"
                    stroke="#90CAF9"
                    strokeWidth="1.5"
                />
            </svg>

            {/* Sound Waves when speaking */}
            {isSpeaking && (
                <div style={styles.soundWaves}>
                    {[1,2,3,4,5].map(i => (
                        <div
                            key={i}
                            style={{
                                ...styles.wave,
                                height: `${i * 8}px`,
                                animationDelay: `${i * 0.1}s`
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Listening Indicator */}
            {isListening && (
                <div style={styles.listeningWaves}>
                    {[1,2,3].map(i => (
                        <div
                            key={i}
                            style={{
                                ...styles.listeningRing,
                                width: `${i * 60}px`,
                                height: `${i * 60}px`,
                                animationDelay:
                                    `${i * 0.3}s`
                            }}
                        />
                    ))}
                </div>
            )}

            {/* Agent Name */}
            <p style={styles.agentName}>
                🤖 KIRI - AI Interviewer
            </p>
        </div>
    );
};

const styles = {
    agentContainer: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#0a1628',
        borderRadius: '15px',
        padding: '20px',
        position: 'relative',
        height: '100%',
        minHeight: '350px'
    },
    statusBadge: {
        color: 'white',
        padding: '6px 15px',
        borderRadius: '20px',
        fontSize: '13px',
        fontWeight: 'bold',
        marginBottom: '15px',
        transition: 'background-color 0.3s'
    },
    agentFace: {
        filter: 'drop-shadow(0 0 20px rgba(26,115,232,0.8))',
        transition: 'all 0.3s'
    },
    soundWaves: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        marginTop: '15px',
        height: '40px'
    },
    wave: {
        width: '4px',
        backgroundColor: '#1a73e8',
        borderRadius: '2px',
        animation: 'waveAnim 0.5s ease-in-out infinite alternate'
    },
    listeningWaves: {
        position: 'absolute',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
    },
    listeningRing: {
        position: 'absolute',
        borderRadius: '50%',
        border: '2px solid #28a745',
        animation: 'ringAnim 1.5s ease-out infinite',
        opacity: 0.6
    },
    agentName: {
        color: '#90CAF9',
        fontWeight: 'bold',
        fontSize: '14px',
        marginTop: '15px',
        letterSpacing: '1px'
    }
};

export default AIAgent;