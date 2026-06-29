import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, TextField, IconButton,
    Chip, CircularProgress, Dialog, DialogTitle, DialogContent,
    DialogActions, Button, Grid, Card, CardContent,
    InputAdornment, Tooltip, Snackbar, Alert, Tab, Tabs
} from '@mui/material';
import {
    Search, CheckCircle, Block, Visibility,
    Refresh, Close
} from '@mui/icons-material';
import { collection, getDocs, updateDoc, doc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase/config';

interface Withdrawal {
    id: string;
    userId: string;
    username: string;
    userName: string;
    phone: string;
    amount: number;
    method: string;
    status: 'PENDING' | 'APPROVED' | 'REJECTED';
    createdAt: number;
    approvedAt?: number;
    approvedBy?: string;
    transactionCode?: string;
    rejectionReason?: string;
}

const Withdrawals: React.FC = () => {
    const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
    const [filteredWithdrawals, setFilteredWithdrawals] = useState<Withdrawal[]>([]);
    const [loading, setLoading] = useState(true);
    const [tabValue, setTabValue] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedWithdrawal, setSelectedWithdrawal] = useState<Withdrawal | null>(null);
    const [openDetails, setOpenDetails] = useState(false);
    const [openRejectDialog, setOpenRejectDialog] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');
    const [processing, setProcessing] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });
    const [stats, setStats] = useState({
        pending: 0,
        approved: 0,
        rejected: 0,
        totalPaid: 0
    });

    useEffect(() => {
        fetchWithdrawals();
    }, []);

    useEffect(() => {
        filterWithdrawals();
    }, [withdrawals, tabValue, searchTerm]);

    const fetchWithdrawals = async () => {
        try {
            setLoading(true);
            const querySnapshot = await getDocs(
                query(collection(db, 'withdrawals'), orderBy('createdAt', 'desc'))
            );
            const data: Withdrawal[] = [];
            querySnapshot.forEach((doc) => {
                data.push({ id: doc.id, ...doc.data() } as Withdrawal);
            });
            setWithdrawals(data);
            setFilteredWithdrawals(data);
            
            // Calculate stats
            const pending = data.filter(w => w.status === 'PENDING').length;
            const approved = data.filter(w => w.status === 'APPROVED').length;
            const rejected = data.filter(w => w.status === 'REJECTED').length;
            const totalPaid = data
                .filter(w => w.status === 'APPROVED')
                .reduce((sum, w) => sum + w.amount, 0);
            
            setStats({ pending, approved, rejected, totalPaid });
            setLoading(false);
        } catch (error) {
            console.error('Error fetching withdrawals:', error);
            setLoading(false);
        }
    };

    const filterWithdrawals = () => {
        let filtered = withdrawals;
        
        // Filter by status (tab)
        const statusMap = ['PENDING', 'APPROVED', 'REJECTED'];
        if (tabValue < 3) {
            filtered = filtered.filter(w => w.status === statusMap[tabValue]);
        }
        
        // Search filter
        if (searchTerm) {
            filtered = filtered.filter(w =>
                w.username?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                w.userName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                w.phone?.includes(searchTerm) ||
                w.id?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        setFilteredWithdrawals(filtered);
    };

    const handleApprove = async (withdrawal: Withdrawal) => {
        if (!window.confirm(`Approve KES ${withdrawal.amount} withdrawal for ${withdrawal.userName}?`)) return;
        
        try {
            setProcessing(true);
            const transactionCode = 'TXN' + Math.random().toString(36).substring(2, 10).toUpperCase();
            
            await updateDoc(doc(db, 'withdrawals', withdrawal.id), {
                status: 'APPROVED',
                approvedAt: Date.now(),
                approvedBy: 'Admin',
                transactionCode: transactionCode
            });
            
            setSnackbar({ 
                open: true, 
                message: `KES ${withdrawal.amount} withdrawal approved!`, 
                severity: 'success' 
            });
            await fetchWithdrawals();
        } catch (error) {
            console.error('Error approving withdrawal:', error);
            setSnackbar({ open: true, message: 'Error approving withdrawal', severity: 'error' });
        } finally {
            setProcessing(false);
        }
    };

    const handleReject = async (withdrawal: Withdrawal) => {
        if (!rejectionReason.trim()) {
            setSnackbar({ open: true, message: 'Please provide a rejection reason', severity: 'error' });
            return;
        }
        
        try {
            setProcessing(true);
            await updateDoc(doc(db, 'withdrawals', withdrawal.id), {
                status: 'REJECTED',
                rejectedAt: Date.now(),
                rejectedBy: 'Admin',
                rejectionReason: rejectionReason
            });
            
            setSnackbar({ 
                open: true, 
                message: `KES ${withdrawal.amount} withdrawal rejected`, 
                severity: 'warning' as any 
            });
            setOpenRejectDialog(false);
            setRejectionReason('');
            await fetchWithdrawals();
        } catch (error) {
            console.error('Error rejecting withdrawal:', error);
            setSnackbar({ open: true, message: 'Error rejecting withdrawal', severity: 'error' });
        } finally {
            setProcessing(false);
        }
    };

    const handleViewDetails = (withdrawal: Withdrawal) => {
        setSelectedWithdrawal(withdrawal);
        setOpenDetails(true);
    };

    const getStatusChip = (status: string) => {
        switch(status) {
            case 'PENDING':
                return <Chip label="Pending" color="warning" size="small" />;
            case 'APPROVED':
                return <Chip label="Approved" color="success" size="small" icon={<CheckCircle />} />;
            case 'REJECTED':
                return <Chip label="Rejected" color="error" size="small" icon={<Block />} />;
            default:
                return <Chip label={status} size="small" />;
        }
    };

    const formatDate = (timestamp: number) => {
        if (!timestamp) return 'N/A';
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
            <Typography variant="h4" gutterBottom>Withdrawals</Typography>

            {/* Stats Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card sx={{ bgcolor: 'warning.light', color: 'warning.contrastText' }}>
                        <CardContent>
                            <Typography variant="caption">Pending</Typography>
                            <Typography variant="h5">{stats.pending}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card sx={{ bgcolor: 'success.light', color: 'success.contrastText' }}>
                        <CardContent>
                            <Typography variant="caption">Approved</Typography>
                            <Typography variant="h5">{stats.approved}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card sx={{ bgcolor: 'error.light', color: 'error.contrastText' }}>
                        <CardContent>
                            <Typography variant="caption">Rejected</Typography>
                            <Typography variant="h5">{stats.rejected}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card sx={{ bgcolor: 'primary.light', color: 'primary.contrastText' }}>
                        <CardContent>
                            <Typography variant="caption">Total Paid</Typography>
                            <Typography variant="h5">KES {stats.totalPaid.toLocaleString()}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Search and Tabs */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <Grid container spacing={2}>
                    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
                        <TextField
                            fullWidth
                            placeholder="Search by username, phone, or ID..."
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
                            onClick={fetchWithdrawals}
                            fullWidth
                        >
                            Refresh
                        </Button>
                    </Grid>
                </Grid>
                
                <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} sx={{ mt: 2 }}>
                    <Tab label={`Pending (${stats.pending})`} />
                    <Tab label={`Approved (${stats.approved})`} />
                    <Tab label={`Rejected (${stats.rejected})`} />
                </Tabs>
            </Paper>

            {/* Withdrawals Table */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>User</TableCell>
                            <TableCell>Amount</TableCell>
                            <TableCell>Phone</TableCell>
                            <TableCell>Date</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <CircularProgress />
                                    <Typography variant="body2" sx={{ mt: 2 }}>Loading withdrawals...</Typography>
                                </TableCell>
                            </TableRow>
                        ) : filteredWithdrawals.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        No withdrawals found
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredWithdrawals.map((w) => (
                                <TableRow key={w.id} hover>
                                    <TableCell>
                                        <Box>
                                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                {w.userName || w.username}
                                            </Typography>
                                            <Typography variant="caption" color="text.secondary">
                                                @{w.username}
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
                                            KES {w.amount}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>{w.phone}</TableCell>
                                    <TableCell>{formatDate(w.createdAt)}</TableCell>
                                    <TableCell>{getStatusChip(w.status)}</TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="View Details">
                                            <IconButton onClick={() => handleViewDetails(w)} size="small">
                                                <Visibility />
                                            </IconButton>
                                        </Tooltip>
                                        {w.status === 'PENDING' && (
                                            <>
                                                <Tooltip title="Approve">
                                                    <IconButton 
                                                        onClick={() => handleApprove(w)}
                                                        size="small"
                                                        color="success"
                                                        disabled={processing}
                                                    >
                                                        <CheckCircle />
                                                    </IconButton>
                                                </Tooltip>
                                                <Tooltip title="Reject">
                                                    <IconButton 
                                                        onClick={() => {
                                                            setSelectedWithdrawal(w);
                                                            setOpenRejectDialog(true);
                                                        }}
                                                        size="small"
                                                        color="error"
                                                        disabled={processing}
                                                    >
                                                        <Block />
                                                    </IconButton>
                                                </Tooltip>
                                            </>
                                        )}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* Details Dialog */}
            <Dialog open={openDetails} onClose={() => setOpenDetails(false)} maxWidth="sm" fullWidth>
                {selectedWithdrawal && (
                    <>
                        <DialogTitle>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Typography variant="h6">Withdrawal Details</Typography>
                                <IconButton onClick={() => setOpenDetails(false)}>
                                    <Close />
                                </IconButton>
                            </Box>
                        </DialogTitle>
                        <DialogContent>
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="caption" color="text.secondary">User</Typography>
                                    <Typography variant="body1">{selectedWithdrawal.userName || selectedWithdrawal.username}</Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="caption" color="text.secondary">Username</Typography>
                                    <Typography variant="body1">@{selectedWithdrawal.username}</Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="caption" color="text.secondary">Amount</Typography>
                                    <Typography variant="body1" sx={{ fontWeight: 600, color: 'success.main' }}>
                                        KES {selectedWithdrawal.amount}
                                    </Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="caption" color="text.secondary">Phone</Typography>
                                    <Typography variant="body1">{selectedWithdrawal.phone}</Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="caption" color="text.secondary">Method</Typography>
                                    <Typography variant="body1">{selectedWithdrawal.method || 'M-Pesa'}</Typography>
                                </Grid>
                                <Grid size={{ xs: 6 }}>
                                    <Typography variant="caption" color="text.secondary">Status</Typography>
                                    <Typography variant="body1">{getStatusChip(selectedWithdrawal.status)}</Typography>
                                </Grid>
                                <Grid size={{ xs: 12 }}>
                                    <Typography variant="caption" color="text.secondary">Requested</Typography>
                                    <Typography variant="body1">{formatDate(selectedWithdrawal.createdAt)}</Typography>
                                </Grid>
                                {selectedWithdrawal.approvedAt && (
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="caption" color="text.secondary">Approved At</Typography>
                                        <Typography variant="body1">{formatDate(selectedWithdrawal.approvedAt)}</Typography>
                                    </Grid>
                                )}
                                {selectedWithdrawal.transactionCode && (
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="caption" color="text.secondary">Transaction Code</Typography>
                                        <Typography variant="body1" sx={{ fontWeight: 600, color: 'primary.main' }}>
                                            {selectedWithdrawal.transactionCode}
                                        </Typography>
                                    </Grid>
                                )}
                                {selectedWithdrawal.rejectionReason && (
                                    <Grid size={{ xs: 12 }}>
                                        <Typography variant="caption" color="text.secondary">Rejection Reason</Typography>
                                        <Typography variant="body1" color="error">
                                            {selectedWithdrawal.rejectionReason}
                                        </Typography>
                                    </Grid>
                                )}
                            </Grid>
                        </DialogContent>
                        <DialogActions>
                            <Button onClick={() => setOpenDetails(false)}>Close</Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>

            {/* Reject Dialog */}
            <Dialog open={openRejectDialog} onClose={() => setOpenRejectDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle>Reject Withdrawal</DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2 }}>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                            Please provide a reason for rejecting this withdrawal:
                        </Typography>
                        <TextField
                            fullWidth
                            multiline
                            rows={3}
                            label="Rejection Reason"
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="e.g., Insufficient verification documents"
                        />
                    </Box>
                </DialogContent>
                <DialogActions>
                    <Button onClick={() => {
                        setOpenRejectDialog(false);
                        setRejectionReason('');
                    }}>Cancel</Button>
                    <Button 
                        variant="contained" 
                        color="error" 
                        onClick={() => selectedWithdrawal && handleReject(selectedWithdrawal)}
                        disabled={processing || !rejectionReason.trim()}
                    >
                        {processing ? 'Rejecting...' : 'Reject Withdrawal'}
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

export default Withdrawals;