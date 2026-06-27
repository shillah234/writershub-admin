import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, createTheme, Box, Typography } from '@mui/material';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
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
                <Route path="/tasks" element={
                    <Box sx={{ p: 3 }}>
                        <Typography variant="h4">Tasks Management</Typography>
                        <Typography variant="body2" color="text.secondary">Coming soon...</Typography>
                    </Box>
                } />
                <Route path="/withdrawals" element={
                    <Box sx={{ p: 3 }}>
                        <Typography variant="h4">Withdrawals Management</Typography>
                        <Typography variant="body2" color="text.secondary">Coming soon...</Typography>
                    </Box>
                } />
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