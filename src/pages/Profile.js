import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
    getProfile,
    updateUsername,
    changePassword,
    getUserResults,
    getBestScore,
    getAverageScore
} from '../services/api';

const Profile = () => {
    const { user, logout, login } = useAuth();
    const navigate = useNavigate();
    const userId = user?.userId;

    const [profile, setProfile] = useState(null);
    const [results, setResults] = useState([]);
    const [bestScore, setBestScore] = useState(0);
    const [avgScore, setAvgScore] = useState(0);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('profile');

    // Edit username states
    const [newUsername, setNewUsername] = useState('');
    const [usernameMsg, setUsernameMsg] = useState('');

    // Change password states
    const [oldPassword, setOldPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [passwordMsg, setPasswordMsg] = useState('');

    useEffect(() => {
        loadProfileData();
    }, []);

    const loadProfileData = async () => {
        try {
            const [profileRes, resultsRes,
                   bestRes, avgRes] =
                await Promise.all([
                    getProfile(userId),
                    getUserResults(userId),
                    getBestScore(userId),
                    getAverageScore(userId)
                ]);

            setProfile(profileRes.data);
            setNewUsername(profileRes.data.username);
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

    const handleUpdateUsername = async () => {
        try {
            if (!newUsername.trim()) {
                setUsernameMsg('Username cannot be empty!');
                return;
            }
            const res = await updateUsername(
                userId, newUsername);

            // Update local storage
            login({
                ...user,
                username: newUsername
            }, localStorage.getItem('token'));

            setProfile(res.data);
            setUsernameMsg(
                '✅ Username updated successfully!');
        } catch (err) {
            setUsernameMsg('❌ Error updating username!');
        }
    };

    const handleChangePassword = async () => {
        try {
            if (!oldPassword || !newPassword) {
                setPasswordMsg(
                    'Please fill all fields!');
                return;
            }
            if (newPassword !== confirmPassword) {
                setPasswordMsg(
                    '❌ New passwords do not match!');
                return;
            }
            if (newPassword.length < 6) {
                setPasswordMsg(
                    '❌ Password must be 6+ characters!');
                return;
            }

            const res = await changePassword(
                userId, oldPassword, newPassword);

            if (res.data ===
                'Password changed successfully!') {
                setPasswordMsg('✅ ' + res.data);
                setOldPassword('');
                setNewPassword('');
                setConfirmPassword('');
            } else {
                setPasswordMsg('❌ ' + res.data);
            }
        } catch (err) {
            setPasswordMsg('❌ Error changing password!');
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    if (loading) {
        return (
            <div style={styles.loadingContainer}>
                <p>Loading profile...</p>
            </div>
        );
    }

    return (
        <div style={styles.container}>

            {/* Navbar */}
            <div style={styles.navbar}>
                <h2 style={styles.logo}>
                    🎯 AI Interview System
                </h2>
                <div style={styles.navRight}>
                    <button
                        style={styles.navBtn}
                        onClick={() => navigate('/dashboard')}
                    >
                        Dashboard
                    </button>
                    <button
                        style={styles.logoutBtn}
                        onClick={handleLogout}
                    >
                        Logout
                    </button>
                </div>
            </div>

            <div style={styles.content}>

                {/* Profile Header */}
                <div style={styles.profileHeader}>
                    <div style={styles.avatarContainer}>
                        <div style={styles.avatar}>
                            {profile?.username
                                ?.charAt(0)
                                ?.toUpperCase()}
                        </div>
                        <div>
                            <h2 style={styles.profileName}>
                                {profile?.username}
                            </h2>
                            <p style={styles.profileEmail}>
                                📧 {profile?.email}
                            </p>
                            <span style={styles.roleBadge}>
                                {profile?.role}
                            </span>
                        </div>
                    </div>

                    {/* Stats */}
                    <div style={styles.statsRow}>
                        <div style={styles.statBox}>
                            <p style={styles.statNum}>
                                {results.length}
                            </p>
                            <p style={styles.statLbl}>
                                Interviews
                            </p>
                        </div>
                        <div style={styles.statBox}>
                            <p style={styles.statNum}>
                                {bestScore}%
                            </p>
                            <p style={styles.statLbl}>
                                Best Score
                            </p>
                        </div>
                        <div style={styles.statBox}>
                            <p style={styles.statNum}>
                                {avgScore}%
                            </p>
                            <p style={styles.statLbl}>
                                Average
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div style={styles.tabs}>
                    {['profile', 'password', 'history']
                        .map(tab => (
                        <button
                            key={tab}
                            style={{
                                ...styles.tab,
                                backgroundColor:
                                    activeTab === tab
                                    ? '#1a73e8' : 'white',
                                color:
                                    activeTab === tab
                                    ? 'white' : '#333'
                            }}
                            onClick={() =>
                                setActiveTab(tab)}
                        >
                            {tab === 'profile'
                                ? '👤 Edit Profile' :
                             tab === 'password'
                                ? '🔒 Change Password' :
                                '📊 History'}
                        </button>
                    ))}
                </div>

                {/* Edit Profile Tab */}
                {activeTab === 'profile' && (
                    <div style={styles.card}>
                        <h3 style={styles.cardTitle}>
                            👤 Edit Profile
                        </h3>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>
                                Username:
                            </label>
                            <input
                                style={styles.input}
                                type="text"
                                value={newUsername}
                                onChange={(e) =>
                                    setNewUsername(
                                        e.target.value)}
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>
                                Email:
                            </label>
                            <input
                                style={{
                                    ...styles.input,
                                    backgroundColor: '#f0f0f0'
                                }}
                                type="email"
                                value={profile?.email}
                                disabled
                            />
                            <p style={styles.hint}>
                                Email cannot be changed
                            </p>
                        </div>

                        {usernameMsg && (
                            <p style={{
                                ...styles.message,
                                color: usernameMsg
                                    .includes('✅')
                                    ? '#28a745' : '#dc3545'
                            }}>
                                {usernameMsg}
                            </p>
                        )}

                        <button
                            style={styles.saveBtn}
                            onClick={handleUpdateUsername}
                        >
                            💾 Save Changes
                        </button>
                    </div>
                )}

                {/* Change Password Tab */}
                {activeTab === 'password' && (
                    <div style={styles.card}>
                        <h3 style={styles.cardTitle}>
                            🔒 Change Password
                        </h3>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>
                                Current Password:
                            </label>
                            <input
                                style={styles.input}
                                type="password"
                                placeholder="Enter current password"
                                value={oldPassword}
                                onChange={(e) =>
                                    setOldPassword(
                                        e.target.value)}
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>
                                New Password:
                            </label>
                            <input
                                style={styles.input}
                                type="password"
                                placeholder="Enter new password"
                                value={newPassword}
                                onChange={(e) =>
                                    setNewPassword(
                                        e.target.value)}
                            />
                        </div>

                        <div style={styles.formGroup}>
                            <label style={styles.label}>
                                Confirm New Password:
                            </label>
                            <input
                                style={styles.input}
                                type="password"
                                placeholder="Confirm new password"
                                value={confirmPassword}
                                onChange={(e) =>
                                    setConfirmPassword(
                                        e.target.value)}
                            />
                        </div>

                        {passwordMsg && (
                            <p style={{
                                ...styles.message,
                                color: passwordMsg
                                    .includes('✅')
                                    ? '#28a745' : '#dc3545'
                            }}>
                                {passwordMsg}
                            </p>
                        )}

                        <button
                            style={styles.saveBtn}
                            onClick={handleChangePassword}
                        >
                            🔒 Change Password
                        </button>
                    </div>
                )}

                {/* History Tab */}
                {activeTab === 'history' && (
                    <div style={styles.card}>
                        <h3 style={styles.cardTitle}>
                            📊 Interview History
                        </h3>
                        {results.length === 0 ? (
                            <p style={styles.noData}>
                                No interviews yet!
                            </p>
                        ) : (
                            <table style={styles.table}>
                                <thead>
                                    <tr style={
                                        styles.tableHeader}>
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
                                            Feedback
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
                                        >
                                            <td style={styles.td}>
                                                {r.category}
                                            </td>
                                            <td style={styles.td}>
                                                {r.difficulty}
                                            </td>
                                            <td style={styles.td}>
                                                {r.company}
                                            </td>
                                            <td style={styles.td}>
                                                <span style={{
                                                    ...styles.badge,
                                                    backgroundColor:
                                                        r.score >= 80
                                                        ? '#28a745' :
                                                        r.score >= 60
                                                        ? '#ffc107' :
                                                        '#dc3545'
                                                }}>
                                                    {r.score}%
                                                </span>
                                            </td>
                                            <td style={styles.td}>
                                                {r.feedback}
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
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};

const styles = {
    container: {
        minHeight: '100vh',
        backgroundColor: '#f0f2f5'
    },
    loadingContainer: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh'
    },
    navbar: {
        backgroundColor: '#1a73e8',
        padding: '15px 30px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    logo: { color: 'white', margin: 0 },
    navRight: {
        display: 'flex',
        gap: '10px',
        alignItems: 'center'
    },
    navBtn: {
        backgroundColor: 'white',
        color: '#1a73e8',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '5px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    logoutBtn: {
        backgroundColor: '#1565c0',
        color: 'white',
        border: 'none',
        padding: '8px 16px',
        borderRadius: '5px',
        cursor: 'pointer'
    },
    content: { padding: '30px' },
    profileHeader: {
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        marginBottom: '20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
    },
    avatarContainer: {
        display: 'flex',
        alignItems: 'center',
        gap: '20px'
    },
    avatar: {
        width: '80px',
        height: '80px',
        borderRadius: '50%',
        backgroundColor: '#1a73e8',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '36px',
        fontWeight: 'bold'
    },
    profileName: {
        margin: '0 0 5px 0',
        color: '#333',
        fontSize: '24px'
    },
    profileEmail: {
        color: '#666',
        margin: '0 0 8px 0',
        fontSize: '14px'
    },
    roleBadge: {
        backgroundColor: '#e8f0fe',
        color: '#1a73e8',
        padding: '4px 12px',
        borderRadius: '20px',
        fontSize: '12px',
        fontWeight: 'bold'
    },
    statsRow: {
        display: 'flex',
        gap: '20px'
    },
    statBox: {
        textAlign: 'center',
        padding: '15px 25px',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px'
    },
    statNum: {
        fontSize: '28px',
        fontWeight: 'bold',
        color: '#1a73e8',
        margin: 0
    },
    statLbl: {
        color: '#666',
        margin: 0,
        fontSize: '13px'
    },
    tabs: {
        display: 'flex',
        gap: '10px',
        marginBottom: '20px'
    },
    tab: {
        padding: '10px 20px',
        border: '1px solid #ddd',
        borderRadius: '8px',
        cursor: 'pointer',
        fontSize: '14px',
        fontWeight: 'bold'
    },
    card: {
        backgroundColor: 'white',
        padding: '30px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        maxWidth: '600px'
    },
    cardTitle: {
        color: '#333',
        margin: '0 0 20px 0'
    },
    formGroup: { marginBottom: '20px' },
    label: {
        display: 'block',
        marginBottom: '8px',
        fontWeight: 'bold',
        color: '#333'
    },
    input: {
        width: '100%',
        padding: '12px',
        border: '1px solid #ddd',
        borderRadius: '5px',
        fontSize: '14px',
        boxSizing: 'border-box'
    },
    hint: {
        color: '#888',
        fontSize: '12px',
        margin: '5px 0 0 0'
    },
    message: {
        fontWeight: 'bold',
        margin: '10px 0'
    },
    saveBtn: {
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        padding: '12px 30px',
        borderRadius: '8px',
        fontSize: '16px',
        cursor: 'pointer',
        fontWeight: 'bold'
    },
    noData: {
        textAlign: 'center',
        color: '#666',
        padding: '20px'
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse'
    },
    tableHeader: { backgroundColor: '#f8f9fa' },
    th: {
        padding: '12px',
        textAlign: 'left',
        borderBottom: '2px solid #dee2e6',
        color: '#333'
    },
    tableRow: { borderBottom: '1px solid #dee2e6' },
    td: { padding: '12px', color: '#555' },
    badge: {
        color: 'white',
        padding: '4px 10px',
        borderRadius: '12px',
        fontSize: '12px',
        fontWeight: 'bold'
    }
};

export default Profile;