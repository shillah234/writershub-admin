import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Grid, Card, CardContent,
    TextField, Button, Switch, FormControlLabel,
    Snackbar, Alert, CircularProgress, Divider,
    InputAdornment
} from '@mui/material';
import {
    Save, Settings, Lock, Email, AttachMoney,
    People, Refresh, Info
} from '@mui/icons-material';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

interface AppSettings {
    minimumWithdrawal: number;
    referralBonus: number;
    activationFee: number;
    maintenanceMode: boolean;
    supportEmail: string;
    maxWithdrawal: number;
    referralLimit: number;
}

const SettingsPage: React.FC = () => {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState<AppSettings>({
        minimumWithdrawal: 1000,
        referralBonus: 20,
        activationFee: 100,
        maintenanceMode: false,
        supportEmail: 'support@writershub.com',
        maxWithdrawal: 50000,
        referralLimit: 100
    });
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            setLoading(true);
            const docRef = doc(db, 'settings', 'app');
            const docSnap = await getDoc(docRef);
            
            if (docSnap.exists()) {
                const data = docSnap.data();
                setSettings({
                    minimumWithdrawal: data.minimumWithdrawal || 1000,
                    referralBonus: data.referralBonus || 20,
                    activationFee: data.activationFee || 100,
                    maintenanceMode: data.maintenanceMode || false,
                    supportEmail: data.supportEmail || 'support@writershub.com',
                    maxWithdrawal: data.maxWithdrawal || 50000,
                    referralLimit: data.referralLimit || 100
                });
            }
            setLoading(false);
        } catch (error) {
            console.error('Error fetching settings:', error);
            setLoading(false);
        }
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            await setDoc(doc(db, 'settings', 'app'), settings);
            setSnackbar({ open: true, message: 'Settings saved successfully!', severity: 'success' });
            setSaving(false);
        } catch (error) {
            console.error('Error saving settings:', error);
            setSnackbar({ open: true, message: 'Error saving settings', severity: 'error' });
            setSaving(false);
        }
    };

    const SettingCard = ({ title, icon, children }: any) => (
        <Card>
            <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
                    {icon}
                    <Typography variant="h6">{title}</Typography>
                </Box>
                {children}
            </CardContent>
        </Card>
    );

    if (loading) {
        return (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '50vh' }}>
                <CircularProgress />
            </Box>
        );
    }

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    ⚙️ Settings
                </Typography>
                <Button 
                    variant="contained" 
                    startIcon={<Save />}
                    onClick={handleSave}
                    disabled={saving}
                >
                    {saving ? 'Saving...' : 'Save Settings'}
                </Button>
            </Box>

            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                These settings control your app's behavior. Changes take effect immediately.
            </Typography>

            <Grid container spacing={3}>
                {/* Financial Settings */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <SettingCard title="Financial Settings" icon={<AttachMoney />}>
                        <TextField
                            fullWidth
                            label="Minimum Withdrawal (KES)"
                            type="number"
                            value={settings.minimumWithdrawal}
                            onChange={(e) => setSettings({ ...settings, minimumWithdrawal: parseInt(e.target.value) || 0 })}
                            sx={{ mb: 2 }}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start">KES</InputAdornment>,
                                }
                            }}
                        />
                        <TextField
                            fullWidth
                            label="Maximum Withdrawal (KES)"
                            type="number"
                            value={settings.maxWithdrawal}
                            onChange={(e) => setSettings({ ...settings, maxWithdrawal: parseInt(e.target.value) || 0 })}
                            sx={{ mb: 2 }}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start">KES</InputAdornment>,
                                }
                            }}
                        />
                        <TextField
                            fullWidth
                            label="Referral Bonus (KES)"
                            type="number"
                            value={settings.referralBonus}
                            onChange={(e) => setSettings({ ...settings, referralBonus: parseInt(e.target.value) || 0 })}
                            sx={{ mb: 2 }}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start">KES</InputAdornment>,
                                }
                            }}
                        />
                        <TextField
                            fullWidth
                            label="Activation Fee (KES)"
                            type="number"
                            value={settings.activationFee}
                            onChange={(e) => setSettings({ ...settings, activationFee: parseInt(e.target.value) || 0 })}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start">KES</InputAdornment>,
                                }
                            }}
                        />
                    </SettingCard>
                </Grid>

                {/* App Settings */}
                <Grid size={{ xs: 12, md: 6 }}>
                    <SettingCard title="App Settings" icon={<Settings />}>
                        <TextField
                            fullWidth
                            label="Support Email"
                            type="email"
                            value={settings.supportEmail}
                            onChange={(e) => setSettings({ ...settings, supportEmail: e.target.value })}
                            sx={{ mb: 2 }}
                            slotProps={{
                                input: {
                                    startAdornment: <InputAdornment position="start"><Email /></InputAdornment>,
                                }
                            }}
                        />
                        <TextField
                            fullWidth
                            label="Referral Limit"
                            type="number"
                            value={settings.referralLimit}
                            onChange={(e) => setSettings({ ...settings, referralLimit: parseInt(e.target.value) || 0 })}
                            helperText="Maximum referrals per user"
                            sx={{ mb: 2 }}
                        />
                        <Divider sx={{ my: 2 }} />
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box>
                                <Typography variant="body1">Maintenance Mode</Typography>
                                <Typography variant="caption" color="text.secondary">
                                    {settings.maintenanceMode ? 'App is currently offline' : 'App is online'}
                                </Typography>
                            </Box>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={settings.maintenanceMode}
                                        onChange={(e) => setSettings({ ...settings, maintenanceMode: e.target.checked })}
                                        color="warning"
                                    />
                                }
                                label=""
                            />
                        </Box>
                        {settings.maintenanceMode && (
                            <Box sx={{ mt: 1, p: 1, bgcolor: 'warning.light', borderRadius: 1 }}>
                                <Typography variant="caption" color="warning.contrastText">
                                    ⚠️ Maintenance mode is ON. Users cannot access the app.
                                </Typography>
                            </Box>
                        )}
                    </SettingCard>
                </Grid>

                {/* Info Card */}
                <Grid size={{ xs: 12 }}>
                    <Card sx={{ bgcolor: 'info.light', color: 'info.contrastText' }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                <Info />
                                <Box>
                                    <Typography variant="body2">
                                        💡 These settings are stored in Firestore and applied immediately.
                                        No app update is required for changes to take effect.
                                    </Typography>
                                </Box>
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Snackbar */}
            <Snackbar 
                open={snackbar.open} 
                autoHideDuration={3000} 
                onClose={() => setSnackbar({ ...snackbar, open: false })}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
                    {snackbar.message}
                </Alert>
            </Snackbar>
        </Box>
    );
};

export default SettingsPage;