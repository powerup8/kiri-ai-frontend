import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getUserResults, getBestScore,
         getAverageScore } from '../services/api';

const Dashboard = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const userId = user?.userId;

    const [results, setResults] = useState([]);
    const [bestScore, setBestScore] = useState(0);
    const [avgScore, setAvgScore] = useState(0);
    const [loading, setLoading] = useState(true);
    const [activeCategory, setActiveCategory] =
        useState(null);

    useEffect(() => {
        if (userId) loadDashboardData();
    }, [userId]);

    const loadDashboardData = async () => {
        try {
            const [resultsRes, bestRes, avgRes] =
                await Promise.all([
                    getUserResults(userId),
                    getBestScore(userId),
                    getAverageScore(userId)
                ]);
            setResults(resultsRes.data);
            setBestScore(bestRes.data);
            setAvgScore(
                Number(avgRes.data).toFixed(1));
        } catch (err) {
            console.log('Error:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const categories = [
        { name: 'Java',       icon: '☕', color: '#1a73e8' },
        { name: 'Python',     icon: '🐍', color: '#28a745' },
        { name: 'DSA',        icon: '🔢', color: '#ff9800' },
        { name: 'HR',         icon: '👔', color: '#e91e63' },
        { name: 'JavaScript', icon: '🌐', color: '#f9a825' },
        { name: 'SQL',        icon: '🗄️', color: '#7c4dff' },
        { name: 'React',      icon: '⚛️', color: '#00b8d4' },
        { name: 'SpringBoot', icon: '🍃', color: '#2e7d32' },
        { name: 'C++',        icon: '💻', color: '#6a1b9a' },
        { name: 'NodeJS',     icon: '🟢', color: '#1b5e20' },
        { name: 'C',          icon: '🦀', color: '#bf360c' },
    ];

    const getGrade = (score) =>
        score >= 90 ? 'A+' :
        score >= 80 ? 'A'  :
        score >= 70 ? 'B'  :
        score >= 60 ? 'C'  :
        score >= 50 ? 'D'  : 'F';

    const getScoreColor = (score) =>
        score >= 80 ? '#28a745' :
        score >= 60 ? '#ffc107' : '#dc3545';

    return (
        <div style={styles.container}>

            {/* Sidebar */}
            <div style={styles.sidebar}>
                <div style={styles.sidebarLogo}>
                    <span style={styles.logoIcon}>🤖</span>
                    <span style={styles.logoText}>
                        KIRI AI
                    </span>
                </div>

                <div style={styles.sidebarUser}>
                    <div style={styles.userAvatar}>
                        {(user?.username || user?.email)
                            ?.charAt(0)?.toUpperCase()}
                    </div>
                    <div>
                        <p style={styles.userName}>
                            {user?.username || 'User'}
                        </p>
                        <p style={styles.userEmail}>
                            {user?.email}
                        </p>
                    </div>
                </div>

                <div style={styles.sidebarDivider} />

                <nav style={styles.sidebarNav}>
                    <div style={{
                        ...styles.navItem,
                        ...styles.navItemActive
                    }}>
                        <span>📊</span>
                        <span>Dashboard</span>
                    </div>
                    <div
                        style={styles.navItem}
                        onClick={() => navigate('/interview')}
                    >
                        <span>🎯</span>
                        <span>Start Interview</span>
                    </div>
                    <div
                        style={styles.navItem}
                        onClick={() => navigate('/profile')}
                    >
                        <span>👤</span>
                        <span>My Profile</span>
                    </div>
                </nav>

                <div style={styles.sidebarBottom}>
                    <div
                        style={styles.logoutNavItem}
                        onClick={handleLogout}
                    >
                        <span>🚪</span>
                        <span>Logout</span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div style={styles.main}>

                {/* Top Header */}
                <div style={styles.topHeader}>
                    <div>
                        <h1 style={styles.pageTitle}>
                            Dashboard
                        </h1>
                        <p style={styles.pageSubtitle}>
                            Welcome back,{' '}
                            <span style={styles.highlight}>
                                {user?.username || 'User'}
                            </span>
                            ! Ready to practice? 💪
                        </p>
                    </div>
                    <button
                        style={styles.startInterviewBtn}
                        onClick={() => navigate('/interview')}
                    >
                        🚀 Start Interview
                    </button>
                </div>

                {/* Stats Cards */}
                <div style={styles.statsRow}>
                    <div style={styles.statCard}>
                        <div style={styles.statIconBox}>
                            <span style={styles.statIcon}>
                                📋
                            </span>
                        </div>
                        <div>
                            <p style={styles.statLabel}>
                                Total Interviews
                            </p>
                            <p style={styles.statValue}>
                                {results.length}
                            </p>
                        </div>
                    </div>

                    <div style={{
                        ...styles.statCard,
                        ...styles.statCardGreen
                    }}>
                        <div style={{
                            ...styles.statIconBox,
                            backgroundColor:
                                'rgba(40,167,69,0.2)'
                        }}>
                            <span style={styles.statIcon}>
                                🏆
                            </span>
                        </div>
                        <div>
                            <p style={styles.statLabel}>
                                Best Score
                            </p>
                            <p style={{
                                ...styles.statValue,
                                color: '#28a745'
                            }}>
                                {bestScore}%
                            </p>
                        </div>
                    </div>

                    <div style={{
                        ...styles.statCard,
                        ...styles.statCardYellow
                    }}>
                        <div style={{
                            ...styles.statIconBox,
                            backgroundColor:
                                'rgba(255,193,7,0.2)'
                        }}>
                            <span style={styles.statIcon}>
                                📈
                            </span>
                        </div>
                        <div>
                            <p style={styles.statLabel}>
                                Average Score
                            </p>
                            <p style={{
                                ...styles.statValue,
                                color: '#ffc107'
                            }}>
                                {avgScore}%
                            </p>
                        </div>
                    </div>

                    <div style={{
                        ...styles.statCard,
                        ...styles.statCardPurple
                    }}>
                        <div style={{
                            ...styles.statIconBox,
                            backgroundColor:
                                'rgba(106,27,154,0.2)'
                        }}>
                            <span style={styles.statIcon}>
                                ⭐
                            </span>
                        </div>
                        <div>
                            <p style={styles.statLabel}>
                                Best Grade
                            </p>
                            <p style={{
                                ...styles.statValue,
                                color: '#ce93d8'
                            }}>
                                {getGrade(bestScore)}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Categories */}
                <div style={styles.section}>
                    <div style={styles.sectionHeader}>
                        <h2 style={styles.sectionTitle}>
                            📚 Choose Category
                        </h2>
                        <p style={styles.sectionSub}>
                            Select a topic to start
                            your interview
                        </p>
                    </div>
                    <div style={styles.categoriesGrid}>
                        {categories.map(cat => (
                            <div
                                key={cat.name}
                                style={{
                                    ...styles.catCard,
                                    borderColor:
                                        activeCategory
                                        === cat.name
                                        ? cat.color
                                        : 'transparent',
                                    boxShadow:
                                        activeCategory
                                        === cat.name
                                        ? `0 0 15px ${cat.color}44`
                                        : '0 2px 8px rgba(0,0,0,0.3)'
                                }}
                                onClick={() => {
                                    setActiveCategory(
                                        cat.name);
                                    navigate('/interview',
                                        { state: {
                                            category: cat.name
                                        }});
                                }}
                                onMouseEnter={e => {
                                    e.currentTarget.style
                                        .transform =
                                        'translateY(-4px)';
                                    e.currentTarget.style
                                        .borderColor =
                                        cat.color;
                                }}
                                onMouseLeave={e => {
                                    e.currentTarget.style
                                        .transform =
                                        'translateY(0)';
                                    e.currentTarget.style
                                        .borderColor =
                                        'transparent';
                                }}
                            >
                                <div style={{
                                    ...styles.catIconBox,
                                    backgroundColor:
                                        cat.color + '22'
                                }}>
                                    <span style={
                                        styles.catIconText}>
                                        {cat.icon}
                                    </span>
                                </div>
                                <p style={{
                                    ...styles.catName,
                                    color: cat.color
                                }}>
                                    {cat.name}
                                </p>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Results */}
                <div style={styles.section}>
                    <div style={styles.sectionHeader}>
                        <h2 style={styles.sectionTitle}>
                            📊 Recent Results
                        </h2>
                        <p style={styles.sectionSub}>
                            Your interview history
                        </p>
                    </div>

                    {loading ? (
                        <div style={styles.loadingBox}>
                            <p style={styles.loadingText}>
                                ⏳ Loading results...
                            </p>
                        </div>
                    ) : results.length === 0 ? (
                        <div style={styles.emptyBox}>
                            <p style={styles.emptyIcon}>
                                🎯
                            </p>
                            <p style={styles.emptyTitle}>
                                No interviews yet!
                            </p>
                            <p style={styles.emptyDesc}>
                                Start your first interview
                                and track your progress
                            </p>
                            <button
                                style={styles.emptyBtn}
                                onClick={() =>
                                    navigate('/interview')}
                            >
                                Start Now →
                            </button>
                        </div>
                    ) : (
                        <div style={styles.tableWrapper}>
                            <table style={styles.table}>
                                <thead>
                                    <tr>
                                        <th style={styles.th}>
                                            Category
                                        </th>
                                        <th style={styles.th}>
                                            Difficulty
                                        </th>
                                        <th style={styles.th}>
                                            Company
                                        </th>
                                        <th style={styles.th}>
                                            Score
                                        </th>
                                        <th style={styles.th}>
                                            Grade
                                        </th>
                                        <th style={styles.th}>
                                            Date
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {results.map(r => (
                                        <tr
                                            key={r.id}
                                            style={
                                                styles.tableRow}
                                            onMouseEnter={e =>
                                                e.currentTarget
                                                .style
                                                .backgroundColor
                                                = '#1a237e33'}
                                            onMouseLeave={e =>
                                                e.currentTarget
                                                .style
                                                .backgroundColor
                                                = 'transparent'}
                                        >
                                            <td style={styles.td}>
                                                <span style={
                                                    styles.catBadge}>
                                                    {r.category}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={{
                                                    ...styles.diffBadge,
                                                    backgroundColor:
                                                        r.difficulty
                                                        === 'Easy'
                                                        ? '#1b5e2033' :
                                                        r.difficulty
                                                        === 'Medium'
                                                        ? '#e65100033' :
                                                        '#b71c1c33',
                                                    color:
                                                        r.difficulty
                                                        === 'Easy'
                                                        ? '#66bb6a' :
                                                        r.difficulty
                                                        === 'Medium'
                                                        ? '#ffa726' :
                                                        '#ef5350'
                                                }}>
                                                    {r.difficulty}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                {r.company ||
                                                    'General'}
                                            </td>
                                            <td style={styles.td}>
                                                <div style={
                                                    styles.scoreBar}>
                                                    <div style={{
                                                        ...styles
                                                        .scoreBarFill,
                                                        width:
                                                            `${r.score}%`,
                                                        backgroundColor:
                                                            getScoreColor(
                                                                r.score)
                                                    }} />
                                                    <span style={{
                                                        ...styles
                                                        .scoreText,
                                                        color:
                                                            getScoreColor(
                                                                r.score)
                                                    }}>
                                                        {r.score}%
                                                    </span>
                                                </div>
                                            </td>
                                            <td style={styles.td}>
                                                <span style={{
                                                    ...styles
                                                    .gradeBadge,
                                                    color:
                                                        getScoreColor(
                                                            r.score)
                                                }}>
                                                    {getGrade(
                                                        r.score)}
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                {new Date(
                                                    r.interviewDate
                                                ).toLocaleDateString()}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        backgroundColor: '#0a1628',
        color: 'white',
        fontFamily: 'Segoe UI, sans-serif'
    },

    // Sidebar
    sidebar: {
        width: '240px',
        minWidth: '240px',
        backgroundColor: '#0d1f3c',
        borderRight: '1px solid #1a237e',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 0'
    },
    sidebarLogo: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '0 20px 20px 20px',
        borderBottom: '1px solid #1a237e'
    },
    logoIcon: { fontSize: '28px' },
    logoText: {
        fontSize: '22px',
        fontWeight: 'bold',
        color: '#00d4ff',
        letterSpacing: '2px'
    },
    sidebarUser: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '20px',
        borderBottom: '1px solid #1a237e'
    },
    userAvatar: {
        width: '42px',
        height: '42px',
        borderRadius: '50%',
        backgroundColor: '#1a73e8',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '18px',
        fontWeight: 'bold',
        color: 'white',
        flexShrink: 0
    },
    userName: {
        margin: 0,
        fontWeight: 'bold',
        fontSize: '14px',
        color: 'white'
    },
    userEmail: {
        margin: 0,
        fontSize: '11px',
        color: '#90CAF9',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        maxWidth: '140px'
    },
    sidebarDivider: {
        height: '1px',
        backgroundColor: '#1a237e',
        margin: '10px 0'
    },
    sidebarNav: {
        flex: 1,
        padding: '10px 0'
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 20px',
        cursor: 'pointer',
        fontSize: '14px',
        color: '#90CAF9',
        transition: 'all 0.2s',
        borderLeft: '3px solid transparent'
    },
    navItemActive: {
        backgroundColor: '#1a237e44',
        color: '#00d4ff',
        borderLeft: '3px solid #00d4ff'
    },
    sidebarBottom: {
        borderTop: '1px solid #1a237e',
        padding: '10px 0'
    },
    logoutNavItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        padding: '12px 20px',
        cursor: 'pointer',
        fontSize: '14px',
        color: '#ef5350',
        transition: 'all 0.2s'
    },

    // Main
    main: {
        flex: 1,
        padding: '30px',
        overflowY: 'auto'
    },
    topHeader: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: '30px'
    },
    pageTitle: {
        margin: '0 0 5px 0',
        fontSize: '28px',
        fontWeight: 'bold',
        color: 'white'
    },
    pageSubtitle: {
        margin: 0,
        fontSize: '14px',
        color: '#90CAF9'
    },
    highlight: {
        color: '#00d4ff',
        fontWeight: 'bold'
    },
    startInterviewBtn: {
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        padding: '12px 28px',
        borderRadius: '8px',
        fontSize: '16px',
        cursor: 'pointer',
        fontWeight: 'bold',
        boxShadow: '0 4px 15px rgba(26,115,232,0.4)'
    },

    // Stats
    statsRow: {
        display: 'flex',
        gap: '20px',
        marginBottom: '30px'
    },
    statCard: {
        flex: 1,
        backgroundColor: '#0d1f3c',
        border: '1px solid #1a237e',
        borderRadius: '12px',
        padding: '20px',
        display: 'flex',
        alignItems: 'center',
        gap: '15px'
    },
    statCardGreen: { borderColor: '#1b5e2066' },
    statCardYellow: { borderColor: '#e6510066' },
    statCardPurple: { borderColor: '#6a1b9a66' },
    statIconBox: {
        width: '48px',
        height: '48px',
        borderRadius: '10px',
        backgroundColor: 'rgba(26,115,232,0.2)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
    },
    statIcon: { fontSize: '22px' },
    statLabel: {
        margin: '0 0 4px 0',
        fontSize: '12px',
        color: '#90CAF9'
    },
    statValue: {
        margin: 0,
        fontSize: '28px',
        fontWeight: 'bold',
        color: '#00d4ff'
    },

    // Section
    section: { marginBottom: '30px' },
    sectionHeader: { marginBottom: '15px' },
    sectionTitle: {
        margin: '0 0 4px 0',
        fontSize: '18px',
        fontWeight: 'bold',
        color: 'white'
    },
    sectionSub: {
        margin: 0,
        fontSize: '13px',
        color: '#90CAF9'
    },

    // Categories
    categoriesGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(6, 1fr)',
        gap: '12px'
    },
    catCard: {
        backgroundColor: '#0d1f3c',
        border: '2px solid transparent',
        borderRadius: '12px',
        padding: '15px 10px',
        cursor: 'pointer',
        textAlign: 'center',
        transition: 'all 0.25s ease'
    },
    catIconBox: {
        width: '44px',
        height: '44px',
        borderRadius: '10px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        margin: '0 auto 8px auto'
    },
    catIconText: { fontSize: '22px' },
    catName: {
        margin: 0,
        fontSize: '12px',
        fontWeight: 'bold'
    },

    // Table
    tableWrapper: {
        backgroundColor: '#0d1f3c',
        borderRadius: '12px',
        border: '1px solid #1a237e',
        overflow: 'hidden'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse'
    },
    th: {
        padding: '14px 16px',
        textAlign: 'left',
        fontSize: '12px',
        fontWeight: 'bold',
        color: '#90CAF9',
        backgroundColor: '#1a237e55',
        borderBottom: '1px solid #1a237e',
        textTransform: 'uppercase',
        letterSpacing: '0.5px'
    },
    tableRow: {
        borderBottom: '1px solid #1a237e33',
        transition: 'background-color 0.2s',
        cursor: 'default'
    },
    td: {
        padding: '12px 16px',
        fontSize: '13px',
        color: '#ccc',
        verticalAlign: 'middle'
    },
    catBadge: {
        backgroundColor: '#1a73e822',
        color: '#00d4ff',
        padding: '3px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 'bold'
    },
    diffBadge: {
        padding: '3px 10px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 'bold'
    },
    scoreBar: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
    },
    scoreBarFill: {
        height: '6px',
        borderRadius: '3px',
        maxWidth: '80px',
        minWidth: '10px',
        transition: 'width 0.3s'
    },
    scoreText: {
        fontSize: '13px',
        fontWeight: 'bold'
    },
    gradeBadge: {
        fontSize: '16px',
        fontWeight: 'bold'
    },

    // Empty state
    emptyBox: {
        backgroundColor: '#0d1f3c',
        border: '1px solid #1a237e',
        borderRadius: '12px',
        padding: '50px',
        textAlign: 'center'
    },
    emptyIcon: {
        fontSize: '48px',
        margin: '0 0 15px 0'
    },
    emptyTitle: {
        fontSize: '18px',
        fontWeight: 'bold',
        color: 'white',
        margin: '0 0 8px 0'
    },
    emptyDesc: {
        color: '#90CAF9',
        margin: '0 0 20px 0',
        fontSize: '14px'
    },
    emptyBtn: {
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        padding: '10px 24px',
        borderRadius: '8px',
        fontSize: '14px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },

    // Loading
    loadingBox: {
        backgroundColor: '#0d1f3c',
        border: '1px solid #1a237e',
        borderRadius: '12px',
        padding: '40px',
        textAlign: 'center'
    },
    loadingText: {
        color: '#90CAF9',
        fontSize: '14px',
        margin: 0
    }
};

export default Dashboard;