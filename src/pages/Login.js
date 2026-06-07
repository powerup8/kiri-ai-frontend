import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { loginUser } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { login } = useAuth();
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await loginUser({ 
                email, password 
            });
            console.log('Response:', response.data);

            const token = response.data.token;
            const userId = response.data.userId;
            const username = response.data.username;

            if (token) {
                login({
                    email,
                    userId,
                    username
                }, token);
                navigate('/dashboard');
            }
        } catch (err) {
            console.log('Error:', err.response);
            if (!err.response) {
                setError('❌ Server not running!');
            } else if (err.response.status === 401) {
                setError('❌ Wrong email or password!');
            } else {
                setError('❌ Error: ' + err.response.status);
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h2 style={styles.title}>
                    🎯 AI Interview System
                </h2>
                <h3 style={styles.subtitle}>Login</h3>

                {error && (
                    <p style={styles.error}>{error}</p>
                )}

                <form onSubmit={handleLogin}>
                    <input
                        style={styles.input}
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => 
                            setEmail(e.target.value)}
                        required
                    />
                    <input
                        style={styles.input}
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => 
                            setPassword(e.target.value)}
                        required
                    />
                    <button
                        style={styles.button}
                        type="submit"
                        disabled={loading}
                    >
                        {loading ? 'Logging in...' : 'Login'}
                    </button>
                </form>

                <p style={styles.link}>
                    Don't have an account?{' '}
                    <Link to="/register">Register here</Link>
                </p>
            </div>
        </div>
    );
};

const styles = {
    container: {
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100vh',
        backgroundColor: '#f0f2f5'
    },
    card: {
        backgroundColor: 'white',
        padding: '40px',
        borderRadius: '10px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        width: '400px'
    },
    title: { 
        textAlign: 'center', 
        color: '#1a73e8' 
    },
    subtitle: { 
        textAlign: 'center', 
        color: '#333' 
    },
    input: {
        width: '100%',
        padding: '12px',
        margin: '8px 0',
        borderRadius: '5px',
        border: '1px solid #ddd',
        fontSize: '14px',
        boxSizing: 'border-box'
    },
    button: {
        width: '100%',
        padding: '12px',
        backgroundColor: '#1a73e8',
        color: 'white',
        border: 'none',
        borderRadius: '5px',
        fontSize: '16px',
        cursor: 'pointer',
        marginTop: '10px'
    },
    error: { 
        color: 'red', 
        textAlign: 'center' 
    },
    link: { 
        textAlign: 'center', 
        marginTop: '15px' 
    }
};

export default Login;