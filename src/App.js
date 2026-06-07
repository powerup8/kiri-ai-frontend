import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Interview from './pages/Interview';
import Result from './pages/Result';
import Profile from './pages/Profile';

const PrivateRoute = ({ children }) => {
    const { user } = useAuth();
    return user ? children : <Navigate to="/login" />;
};

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Navigate to="/login" />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />
                    <Route path="/dashboard" element={
                        <PrivateRoute><Dashboard /></PrivateRoute>
                    } />
                    <Route path="/interview" element={
                        <PrivateRoute><Interview /></PrivateRoute>
                    } />
                    <Route path="/result" element={
                        <PrivateRoute><Result /></PrivateRoute>
                    } />
                    <Route path="/profile"
                        element={
                             <PrivateRoute>
                                <Profile />
                                </PrivateRoute>
                        }
                    />    
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;