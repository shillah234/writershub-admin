import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, TextField, IconButton,
    Chip, CircularProgress, Dialog, DialogTitle, DialogContent,
    DialogActions, Button, Grid, Card, CardContent,
    InputAdornment, Switch, FormControlLabel, Tooltip,
    Snackbar, Alert, Tab, Tabs
} from '@mui/material';
import {
    Search, Add, Edit, Delete, CheckCircle, Block,
    PushPin, Refresh, Close
} from '@mui/icons-material';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';
import { useAuth } from '../contexts/AuthContext';

interface Announcement {
    id: string;
    title: string;
    message: string;
    isActive: boolean;
    isPinned: boolean;
    createdAt: number;
    createdBy: string;
}

const Announcements: React.FC = () => {
    const { user } = useAuth();
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [filteredAnnouncements, setFilteredAnnouncements] = useState<Announcement[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [openDialog, setOpenDialog] = useState(false);
    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
    const [saving, setSaving] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

    const [formData, setFormData] = useState({
        title: '',
        message: '',
        isActive: true,
        isPinned: false
    });

    useEffect(() => {
        fetchAnnouncements();
    }, []);

    useEffect(() => {
        filterAnnouncements();
    }, [announcements, searchTerm, filterType]);

    const fetchAnnouncements = async () => {
        try {
            setLoading(true);
            const querySnapshot = await getDocs(
                query(collection(db, 'announcements'), orderBy('createdAt', 'desc'))
            );
            const data: Announcement[] = [];
            querySnapshot.forEach((doc) => {
                data.push({ id: doc.id, ...doc.data() } as Announcement);
            });
            setAnnouncements(data);
            setFilteredAnnouncements(data);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching announcements:', error);
            setLoading(false);
        }
    };

    const filterAnnouncements = () => {
        let filtered = announcements;
        
        if (searchTerm) {
            filtered = filtered.filter(a =>
                a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                a.message.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        if (filterType === 'active') {
            filtered = filtered.filter(a => a.isActive);
        } else if (filterType === 'inactive') {
            filtered = filtered.filter(a => !a.isActive);
        } else if (filterType === 'pinned') {
            filtered = filtered.filter(a => a.isPinned);
        }
        
        setFilteredAnnouncements(filtered);
    };

    const handleOpenDialog = (announcement?: Announcement) => {
        if (announcement) {
            setEditingAnnouncement(announcement);
            setFormData({
                title: announcement.title,
                message: announcement.message,
                isActive: announcement.isActive,
                isPinned: announcement.isPinned
            });
        } else {
            setEditingAnnouncement(null);
            setFormData({
                title: '',
                message: '',
                isActive: true,
                isPinned: false
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingAnnouncement(null);
    };

    const handleSave = async () => {
        try {
            setSaving(true);
            
            const data = {
                title: formData.title,
                message: formData.message,
                isActive: formData.isActive,
                isPinned: formData.isPinned,
                createdAt: editingAnnouncement ? editingAnnouncement.createdAt : Date.now(),
                createdBy: user?.displayName || user?.email || 'Admin'
            };

            if (editingAnnouncement) {
                await updateDoc(doc(db, 'announcements', editingAnnouncement.id), data);
                setSnackbar({ open: true, message: 'Announcement updated!', severity: 'success' });
            } else {
                await addDoc(collection(db, 'announcements'), data);
                setSnackbar({ open: true, message: 'Announcement created!', severity: 'success' });
            }
            
            await fetchAnnouncements();
            handleCloseDialog();
        } catch (error) {
            console.error('Error saving announcement:', error);
            setSnackbar({ open: true, message: 'Error saving announcement', severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Delete this announcement?')) {
            try {
                await deleteDoc(doc(db, 'announcements', id));
                await fetchAnnouncements();
                setSnackbar({ open: true, message: 'Announcement deleted!', severity: 'success' });
            } catch (error) {
                console.error('Error deleting announcement:', error);
                setSnackbar({ open: true, message: 'Error deleting announcement', severity: 'error' });
            }
        }
    };

    const toggleStatus = async (id: string, currentStatus: boolean) => {
        try {
            await updateDoc(doc(db, 'announcements', id), {
                isActive: !currentStatus
            });
            await fetchAnnouncements();
        } catch (error) {
            console.error('Error toggling status:', error);
        }
    };

    const togglePin = async (id: string, currentPinned: boolean) => {
        try {
            await updateDoc(doc(db, 'announcements', id), {
                isPinned: !currentPinned
            });
            await fetchAnnouncements();
        } catch (error) {
            console.error('Error toggling pin:', error);
        }
    };

    const formatDate = (timestamp: number) => {
        return new Date(timestamp).toLocaleDateString('en-KE', {
            day: '2-digit',
            month: 'short',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">📢 Announcements</Typography>
                <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
                    New Announcement
                </Button>
            </Box>

            {/* Stats Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">Total</Typography>
                            <Typography variant="h5">{announcements.length}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card sx={{ bgcolor: 'success.light', color: 'success.contrastText' }}>
                        <CardContent>
                            <Typography variant="caption">Active</Typography>
                            <Typography variant="h5">{announcements.filter(a => a.isActive).length}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card sx={{ bgcolor: 'warning.light', color: 'warning.contrastText' }}>
                        <CardContent>
                            <Typography variant="caption">Pinned</Typography>
                            <Typography variant="h5">{announcements.filter(a => a.isPinned).length}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card sx={{ bgcolor: 'grey.200' }}>
                        <CardContent>
                            <Typography variant="caption">Inactive</Typography>
                            <Typography variant="h5">{announcements.filter(a => !a.isActive).length}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Search and Filters */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            fullWidth
                            placeholder="Search announcements..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            slotProps={{
                                input: {
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search />
                                        </InputAdornment>
                                    ),
                                }
                            }}
                        />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Button 
                            variant="outlined" 
                            startIcon={<Refresh />}
                            onClick={fetchAnnouncements}
                            fullWidth
                        >
                            Refresh
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* Announcements Table */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Title</TableCell>
                            <TableCell>Message</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell>Pinned</TableCell>
                            <TableCell>Created</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <CircularProgress />
                                    <Typography variant="body2" sx={{ mt: 2 }}>Loading announcements...</Typography>
                                </TableCell>
                            </TableRow>
                        ) : filteredAnnouncements.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        No announcements found
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredAnnouncements.map((a) => (
                                <TableRow key={a.id} hover>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            {a.title}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">
                                            {a.message.length > 60 ? a.message.substring(0, 60) + '...' : a.message}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip 
                                            label={a.isActive ? 'Active' : 'Inactive'} 
                                            color={a.isActive ? 'success' : 'default'} 
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {a.isPinned ? (
                                            <Chip label="📌 Pinned" color="warning" size="small" />
                                        ) : (
                                            <Chip label="—" size="small" variant="outlined" />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="caption">
                                            {formatDate(a.createdAt)}
                                        </Typography>
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Edit">
                                            <IconButton onClick={() => handleOpenDialog(a)} size="small">
                                                <Edit />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title={a.isPinned ? 'Unpin' : 'Pin'}>
                                            <IconButton 
                                                onClick={() => togglePin(a.id, a.isPinned)}
                                                size="small"
                                                color={a.isPinned ? 'warning' : 'default'}
                                            >
                                                <PushPin />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title={a.isActive ? 'Deactivate' : 'Activate'}>
                                            <IconButton 
                                                onClick={() => toggleStatus(a.id, a.isActive)}
                                                size="small"
                                                color={a.isActive ? 'warning' : 'success'}
                                            >
                                                {a.isActive ? <Block /> : <CheckCircle />}
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete">
                                            <IconButton 
                                                onClick={() => handleDelete(a.id)}
                                                size="small"
                                                color="error"
                                            >
                                                <Delete />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Add/Edit Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editingAnnouncement ? 'Edit Announcement' : 'New Announcement'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            fullWidth
                            required
                            placeholder="Enter announcement title"
                        />
                        <TextField
                            label="Message"
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                            fullWidth
                            multiline
                            rows={4}
                            placeholder="Write your announcement message here..."
                        />
                        <Box sx={{ display: 'flex', gap: 4 }}>
                            <FormControlLabel
                                control={
                                    <Switch 
                                        checked={formData.isActive} 
                                        onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                                    />
                                }
                                label="Active"
                            />
                            <FormControlLabel
                                control={
                                    <Switch 
                                        checked={formData.isPinned} 
                                        onChange={(e) => setFormData({ ...formData, isPinned: e.target.checked })}
                                    />
                                }
                                label="📌 Pin this announcement"
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button 
                        variant="contained" 
                        onClick={handleSave}
                        disabled={saving || !formData.title || !formData.message}
                    >
                        {saving ? 'Saving...' : editingAnnouncement ? 'Update' : 'Create'}
                    </Button>
                </DialogActions>
            </Dialog>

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

export default Announcements;