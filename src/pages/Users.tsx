import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, TextField, IconButton,
    Chip, CircularProgress, Dialog, DialogTitle, DialogContent,
    DialogActions, Button, Grid, Card, CardContent,
    InputAdornment, Avatar, Tooltip
} from '@mui/material';
import {
    Search, Visibility, Block, CheckCircle, Close,
    People, Email, Phone, Wallet, TrendingUp
} from '@mui/icons-material';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase/config';

interface User {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    email: string;
    phone: string;
    isActivated: boolean;
    walletBalance: number;
    totalEarnings: number;
    totalWithdrawn: number;
    referralCode: string;
    createdAt: any;
}

const Users: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    const [openDialog, setOpenDialog] = useState(false);
    const [processing, setProcessing] = useState(false);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const querySnapshot = await getDocs(collection(db, 'users'));
            const usersData: User[] = [];
            querySnapshot.forEach((doc) => {
                usersData.push({ id: doc.id, ...doc.data() } as User);
            });
            setUsers(usersData);
            setFilteredUsers(usersData);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching users:', error);
            setLoading(false);
        }
    };

    const handleSearch = (term: string) => {
        setSearchTerm(term);
        const filtered = users.filter((user) =>
            user.username?.toLowerCase().includes(term.toLowerCase()) ||
            user.email?.toLowerCase().includes(term.toLowerCase()) ||
            user.firstName?.toLowerCase().includes(term.toLowerCase()) ||
            user.lastName?.toLowerCase().includes(term.toLowerCase())
        );
        setFilteredUsers(filtered);
    };

    const toggleUserStatus = async (userId: string, currentStatus: boolean) => {
        if (window.confirm(`Are you sure you want to ${currentStatus ? 'deactivate' : 'activate'} this user?`)) {
            try {
                setProcessing(true);
                await updateDoc(doc(db, 'users', userId), {
                    isActivated: !currentStatus
                });
                await fetchUsers();
                setProcessing(false);
            } catch (error) {
                console.error('Error updating user status:', error);
                setProcessing(false);
            }
        }
    };

    const handleViewUser = (user: User) => {
        setSelectedUser(user);
        setOpenDialog(true);
    };

    const getStatusChip = (isActivated: boolean) => {
        return isActivated ? (
            <Chip label="Active" color="success" size="small" icon={<CheckCircle />} />
        ) : (
            <Chip label="Inactive" color="default" size="small" icon={<Block />} />
        );
    };

    const formatDate = (timestamp: any) => {
        if (!timestamp) return 'N/A';
        const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
        return date.toLocaleDateString('en-KE', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">
                    Users
                </Typography>
                <Typography variant="body2" color="text.secondary">
                    {filteredUsers.length} users found
                </Typography>
            </Box>

            {/* Search Bar */}
            <Paper sx={{ p: 2, mb: 3 }}>
                <TextField
                    fullWidth
                    placeholder="Search users by name, username, or email..."
                    value={searchTerm}
                    onChange={(e) => handleSearch(e.target.value)}
                    slotProps={{
                        input: {
                            startAdornment: (
                                <InputAdornment position="start">
                                    <Search sx={{ color: 'text.secondary' }} />
                                </InputAdornment>
                            ),
                        }
                    }}
                />
            </Paper>

            {/* Users Table */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>User</TableCell>
                            <TableCell>Contact</TableCell>
                            <TableCell>Wallet</TableCell>
                            <TableCell>Earnings</TableCell>
                            <TableCell>Joined</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                                    <CircularProgress />
                                    <Typography variant="body2" sx={{ mt: 2 }}>Loading users...</Typography>
                                </TableCell>
                            </TableRow>
                        ) : filteredUsers.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        No users found matching your search
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredUsers.map((user) => (
                                <TableRow key={user.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                            <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
                                                {user.firstName?.[0]}{user.lastName?.[0]}
                                            </Avatar>
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                                    {user.firstName} {user.lastName}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    @{user.username}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">{user.email}</Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            {user.phone}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                            KES {user.walletBalance?.toLocaleString() || 0}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" color="success.main">
                                            KES {user.totalEarnings?.toLocaleString() || 0}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2">{formatDate(user.createdAt)}</Typography>
                                    </TableCell>
                                    <TableCell>
                                        {getStatusChip(user.isActivated)}
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="View Profile">
                                            <IconButton onClick={() => handleViewUser(user)} size="small">
                                                <Visibility />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title={user.isActivated ? 'Deactivate' : 'Activate'}>
                                            <IconButton 
                                                onClick={() => toggleUserStatus(user.id, user.isActivated)}
                                                size="small"
                                                color={user.isActivated ? 'error' : 'success'}
                                                disabled={processing}
                                            >
                                                {user.isActivated ? <Block /> : <CheckCircle />}
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </TableContainer>

            {/* User Details Dialog */}
            <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
                {selectedUser && (
                    <>
                        <DialogTitle>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box sx={{ display: 'flex', alignItems: 'center' }}>
                                    <Avatar sx={{ mr: 2, bgcolor: 'primary.main', width: 48, height: 48 }}>
                                        {selectedUser.firstName?.[0]}{selectedUser.lastName?.[0]}
                                    </Avatar>
                                    <Box>
                                        <Typography variant="h6">
                                            {selectedUser.firstName} {selectedUser.lastName}
                                        </Typography>
                                        <Typography variant="caption" color="text.secondary">
                                            @{selectedUser.username} • {getStatusChip(selectedUser.isActivated)}
                                        </Typography>
                                    </Box>
                                </Box>
                                <IconButton onClick={() => setOpenDialog(false)}>
                                    <Close />
                                </IconButton>
                            </Box>
                        </DialogTitle>
                        <DialogContent>
                            <Grid container spacing={2} sx={{ mt: 1 }}>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="caption" color="text.secondary">
                                                <Email sx={{ fontSize: 16, mr: 0.5 }} /> Email
                                            </Typography>
                                            <Typography variant="body1">{selectedUser.email}</Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="caption" color="text.secondary">
                                                <Phone sx={{ fontSize: 16, mr: 0.5 }} /> Phone
                                            </Typography>
                                            <Typography variant="body1">{selectedUser.phone}</Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 4 }}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="caption" color="text.secondary">
                                                <Wallet sx={{ fontSize: 16, mr: 0.5 }} /> Wallet Balance
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 700 }}>
                                                KES {selectedUser.walletBalance?.toLocaleString() || 0}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 4 }}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="caption" color="text.secondary">
                                                <TrendingUp sx={{ fontSize: 16, mr: 0.5 }} /> Total Earnings
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 700, color: 'success.main' }}>
                                                KES {selectedUser.totalEarnings?.toLocaleString() || 0}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 4 }}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="caption" color="text.secondary">
                                                <People sx={{ fontSize: 16, mr: 0.5 }} /> Referral Code
                                            </Typography>
                                            <Typography variant="body1" sx={{ fontWeight: 700, color: 'primary.main' }}>
                                                {selectedUser.referralCode}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="caption" color="text.secondary">
                                                Account Created
                                            </Typography>
                                            <Typography variant="body1">{formatDate(selectedUser.createdAt)}</Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                                <Grid size={{ xs: 12, sm: 6 }}>
                                    <Card>
                                        <CardContent>
                                            <Typography variant="caption" color="text.secondary">
                                                Status
                                            </Typography>
                                            <Typography variant="body1" sx={{ mt: 1 }}>
                                                {getStatusChip(selectedUser.isActivated)}
                                            </Typography>
                                        </CardContent>
                                    </Card>
                                </Grid>
                            </Grid>
                        </DialogContent>
                        <DialogActions sx={{ p: 2 }}>
                            <Button 
                                variant="contained" 
                                color={selectedUser.isActivated ? 'error' : 'success'}
                                onClick={() => {
                                    toggleUserStatus(selectedUser.id, selectedUser.isActivated);
                                    setOpenDialog(false);
                                }}
                                startIcon={selectedUser.isActivated ? <Block /> : <CheckCircle />}
                            >
                                {selectedUser.isActivated ? 'Deactivate User' : 'Activate User'}
                            </Button>
                            <Button onClick={() => setOpenDialog(false)}>Close</Button>
                        </DialogActions>
                    </>
                )}
            </Dialog>
        </Box>
    );
};

export default Users;