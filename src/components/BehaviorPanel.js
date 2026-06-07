import React from 'react';

const BehaviorPanel = ({ behaviors, currentTip }) => {

    const getColor = (score) => {
        if (score >= 80) return '#28a745';
        if (score >= 60) return '#ffc107';
        return '#dc3545';
    };

    const latestBehavior =
        behaviors[behaviors.length - 1];

    return (
        <div style={styles.container}>
            <h4 style={styles.title}>
                🎭 KIRI Behavior Analysis
            </h4>

            {/* Current Tip */}
            {currentTip && (
                <div style={styles.tipBox}>
                    <p style={styles.tipText}>
                        💡 {currentTip}
                    </p>
                </div>
            )}

            {/* Scores */}
            {latestBehavior && (
                <div style={styles.scores}>

                    {/* Eye Contact */}
                    <div style={styles.scoreItem}>
                        <div style={styles.scoreHeader}>
                            <span style={styles.scoreLabel}>
                                👁️ Eye Contact
                            </span>
                            <span style={{
                                ...styles.scoreValue,
                                color: getColor(
                                    latestBehavior.eyeContact
                                    || 70)
                            }}>
                                {latestBehavior.eyeContact
                                    || 70}%
                            </span>
                        </div>
                        <div style={styles.barBg}>
                            <div style={{
                                ...styles.barFill,
                                width: `${latestBehavior
                                    .eyeContact || 70}%`,
                                backgroundColor: getColor(
                                    latestBehavior.eyeContact
                                    || 70)
                            }} />
                        </div>
                    </div>

                    {/* Posture */}
                    <div style={styles.scoreItem}>
                        <div style={styles.scoreHeader}>
                            <span style={styles.scoreLabel}>
                                🪑 Posture
                            </span>
                            <span style={{
                                ...styles.scoreValue,
                                color: getColor(
                                    latestBehavior.posture
                                    || 70)
                            }}>
                                {latestBehavior.posture
                                    || 70}%
                            </span>
                        </div>
                        <div style={styles.barBg}>
                            <div style={{
                                ...styles.barFill,
                                width: `${latestBehavior
                                    .posture || 70}%`,
                                backgroundColor: getColor(
                                    latestBehavior.posture
                                    || 70)
                            }} />
                        </div>
                    </div>

                    {/* Confidence */}
                    <div style={styles.scoreItem}>
                        <div style={styles.scoreHeader}>
                            <span style={styles.scoreLabel}>
                                💪 Confidence
                            </span>
                            <span style={{
                                ...styles.scoreValue,
                                color: getColor(
                                    latestBehavior.confidence
                                    || 70)
                            }}>
                                {latestBehavior.confidence
                                    || 70}%
                            </span>
                        </div>
                        <div style={styles.barBg}>
                            <div style={{
                                ...styles.barFill,
                                width: `${latestBehavior
                                    .confidence || 70}%`,
                                backgroundColor: getColor(
                                    latestBehavior.confidence
                                    || 70)
                            }} />
                        </div>
                    </div>

                    {/* Nervousness */}
                    <div style={styles.scoreItem}>
                        <div style={styles.scoreHeader}>
                            <span style={styles.scoreLabel}>
                                😰 Nervousness
                            </span>
                            <span style={{
                                ...styles.scoreValue,
                                color:
                                    latestBehavior
                                        .nervousness === 'Low'
                                    ? '#28a745' :
                                    latestBehavior
                                        .nervousness === 'Medium'
                                    ? '#ffc107' : '#dc3545'
                            }}>
                                {latestBehavior.nervousness
                                    || 'Low'}
                            </span>
                        </div>
                    </div>

                    {/* Expression */}
                    {latestBehavior.expression && (
                        <div style={styles.expression}>
                            <span style={styles.scoreLabel}>
                                😊 Expression:
                            </span>
                            <span style={styles.expressionText}>
                                {latestBehavior.expression}
                            </span>
                        </div>
                    )}
                </div>
            )}

            {/* History */}
            {behaviors.length > 0 && (
                <div style={styles.history}>
                    <p style={styles.historyTitle}>
                        📋 Tips History:
                    </p>
                    {behaviors.slice(-3).map((b, i) => (
                        <p key={i} style={styles.historyItem}>
                            • {b.tip}
                        </p>
                    ))}
                </div>
            )}
        </div>
    );
};

const styles = {
    container: {
        backgroundColor: '#0d1f3c',
        padding: '15px',
        borderRadius: '10px',
        border: '1px solid #1a237e'
    },
    title: {
        color: '#90CAF9',
        margin: '0 0 10px 0',
        fontSize: '14px'
    },
    tipBox: {
        backgroundColor: '#1a237e',
        padding: '10px',
        borderRadius: '8px',
        marginBottom: '10px',
        borderLeft: '3px solid #00d4ff'
    },
    tipText: {
        color: '#00d4ff',
        margin: 0,
        fontSize: '13px',
        fontWeight: 'bold'
    },
    scores: { marginBottom: '10px' },
    scoreItem: { marginBottom: '8px' },
    scoreHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        marginBottom: '3px'
    },
    scoreLabel: {
        color: '#90CAF9',
        fontSize: '12px'
    },
    scoreValue: {
        fontSize: '12px',
        fontWeight: 'bold'
    },
    barBg: {
        backgroundColor: '#1a237e',
        borderRadius: '5px',
        height: '6px'
    },
    barFill: {
        height: '6px',
        borderRadius: '5px',
        transition: 'width 0.5s'
    },
    expression: {
        display: 'flex',
        gap: '5px',
        alignItems: 'center',
        marginTop: '5px'
    },
    expressionText: {
        color: '#ccc',
        fontSize: '12px'
    },
    history: {
        borderTop: '1px solid #1a237e',
        paddingTop: '10px'
    },
    historyTitle: {
        color: '#90CAF9',
        fontSize: '12px',
        margin: '0 0 5px 0'
    },
    historyItem: {
        color: '#ccc',
        fontSize: '11px',
        margin: '3px 0'
    }
};

export default BehaviorPanel;