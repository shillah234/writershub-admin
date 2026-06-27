import React, { useState } from 'react';
import { Container, Box, TextField, Button, Typography, Paper, Alert } from '@mui/material';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase/config';

const Login: React.FC = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log("🔐 Login button clicked");
        console.log("📧 Email:", email);
        
        setError('');
        setLoading(true);

        try {
            console.log("⏳ Attempting to sign in...");
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            console.log("✅ Sign in successful!");
            console.log("👤 User UID:", userCredential.user?.uid);
            console.log("👤 User Email:", userCredential.user?.email);
            
            // Login successful - wait for AuthContext to handle redirect
            console.log("⏳ Waiting for AuthContext to process...");
            
        } catch (err: any) {
            console.error("❌ Login error:", err);
            console.error("❌ Error code:", err.code);
            console.error("❌ Error message:", err.message);
            
            if (err.code === 'auth/user-not-found') {
                setError('No user found with this email');
            } else if (err.code === 'auth/wrong-password') {
                setError('Incorrect password');
            } else if (err.code === 'auth/invalid-email') {
                setError('Invalid email format');
            } else {
                setError(err.message || 'Login failed. Please check your credentials.');
            }
        }
        setLoading(false);
        console.log("🔓 Login process completed");
    };

    return (
        <Container maxWidth="sm">
            <Box sx={{ mt: 8, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <Paper sx={{ p: 4, width: '100%', borderRadius: 2 }}>
                    <Typography variant="h4" align="center" gutterBottom>
                        ✍️ WritersHub Admin
                    </Typography>
                    <Typography variant="body2" color="text.secondary" align="center" sx={{ mb: 3 }}>
                        Enter your credentials to manage your platform
                    </Typography>

                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    <form onSubmit={handleSubmit}>
                        <TextField
                            fullWidth
                            label="Email Address"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            margin="normal"
                            required
                            placeholder="admin@writershub.com"
                        />
                        <TextField
                            fullWidth
                            label="Password"
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            margin="normal"
                            required
                            placeholder="Enter your password"
                        />
                        <Button
                            fullWidth
                            type="submit"
                            variant="contained"
                            size="large"
                            disabled={loading}
                            sx={{ mt: 3, py: 1.5 }}
                        >
                            {loading ? 'Logging in...' : 'Login'}
                        </Button>
                    </form>
                </Paper>
            </Box>
        </Container>
    );
};

export default Login;