import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, Box, Typography } from '@mui/material';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Tasks from './pages/Tasks';
import Withdrawals from './pages/Withdrawals';
import Announcements from './pages/Announcements';
import SettingsPage from './pages/Settings';
import Layout from './components/Layout';

const theme = createTheme({
    palette: {
        primary: { main: '#6200EE' },
        secondary: { main: '#03DAC6' },
    },
});

function AppContent() {
    const { user, isAdmin, loading } = useAuth();

    if (loading) {
        return <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
            <Typography>Loading...</Typography>
        </Box>;
    }

    if (!user || !isAdmin) {
        return <Login />;
    }

    return (
        <Layout>
            <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/users" element={<Users />} />
                <Route path="/tasks" element={<Tasks />} />
                <Route path="/withdrawals" element={<Withdrawals />} />
                <Route path="/announcements" element={<Announcements />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Layout>
    );
}

function App() {
    return (
        <ThemeProvider theme={theme}>
            <AuthProvider>
                <BrowserRouter>
                    <AppContent />
                </BrowserRouter>
            </AuthProvider>
        </ThemeProvider>
    );
}

export default App;