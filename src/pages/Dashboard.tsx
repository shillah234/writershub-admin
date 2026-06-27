import React, { useState, useEffect } from 'react';
import { 
    Box, Typography, Paper, Grid, Card, CardContent, 
    CircularProgress, Divider 
} from '@mui/material';
import { 
    People, Paid, Assignment, TrendingUp, 
    PersonAdd, CheckCircle, Pending, AttachMoney 
} from '@mui/icons-material';
import { collection, getDocs, query, where, Timestamp } from 'firebase/firestore';
import { db } from '../firebase/config';

// Define User type directly in this file to avoid import issues
interface UserData {
    id: string;
    firstName?: string;
    lastName?: string;
    username?: string;
    email?: string;
    phone?: string;
    isActivated?: boolean;
    walletBalance?: number;
    totalWithdrawn?: number;
    totalEarnings?: number;
    referralCode?: string;
    referredBy?: string;
    referrals?: string[];
    referralEarnings?: number;
    completedTasks?: string[];
    withdrawals?: any[];
    transactions?: any[];
    createdAt?: any;
    isAdmin?: boolean;
}

interface DashboardStats {
    totalUsers: number;
    activeUsers: number;
    pendingWithdrawals: number;
    totalPayouts: number;
    totalEarnings: number;
    tasksCompleted: number;
    activeTasks: number;
    newUsersToday: number;
}

const Dashboard: React.FC = () => {
    const [stats, setStats] = useState<DashboardStats>({
        totalUsers: 0,
        activeUsers: 0,
        pendingWithdrawals: 0,
        totalPayouts: 0,
        totalEarnings: 0,
        tasksCompleted: 0,
        activeTasks: 0,
        newUsersToday: 0
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            try {
                setLoading(true);
                console.log("🔍 Fetching dashboard stats...");
                
                // Get all users
                const usersSnapshot = await getDocs(collection(db, 'users'));
                const users: UserData[] = usersSnapshot.docs.map(doc => ({ 
                    id: doc.id, 
                    ...doc.data() 
                }));
                
                console.log("📊 Users found in Firestore:", users.length);
                console.log("📊 Full users data:", users);
                
                // Calculate user stats
                const totalUsers = users.length;
                const activeUsers = users.filter(u => u.isActivated === true).length;
                const newUsersToday = users.filter(u => {
                    const createdAt = u.createdAt?.toMillis?.() || u.createdAt || 0;
                    const today = new Date();
                    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime();
                    return createdAt >= startOfDay;
                }).length;
                
                console.log("👥 Total Users:", totalUsers);
                console.log("✅ Active Users:", activeUsers);
                console.log("🆕 New Users Today:", newUsersToday);
                
                // Calculate earnings
                let totalEarnings = 0;
                let totalPayouts = 0;
                let tasksCompleted = 0;
                
                users.forEach(u => {
                    totalEarnings += u.totalEarnings || 0;
                    totalPayouts += u.totalWithdrawn || 0;
                    tasksCompleted += u.completedTasks?.length || 0;
                });
                
                console.log("💰 Total Earnings:", totalEarnings);
                console.log("💸 Total Payouts:", totalPayouts);
                console.log("✅ Tasks Completed:", tasksCompleted);
                
                // Get pending withdrawals
                let pendingWithdrawals = 0;
                users.forEach(u => {
                    if (u.withdrawals && u.withdrawals.length > 0) {
                        const pending = u.withdrawals.filter((w: any) => w.status === 'PENDING');
                        pendingWithdrawals += pending.length;
                    }
                });
                
                console.log("⏳ Pending Withdrawals:", pendingWithdrawals);
                
                // Get active tasks
                const tasksSnapshot = await getDocs(query(collection(db, 'tasks'), where('isActive', '==', true)));
                const activeTasks = tasksSnapshot.size;
                
                console.log("📝 Active Tasks:", activeTasks);
                
                setStats({
                    totalUsers,
                    activeUsers,
                    pendingWithdrawals,
                    totalPayouts,
                    totalEarnings,
                    tasksCompleted,
                    activeTasks,
                    newUsersToday
                });
                setLoading(false);
            } catch (error) {
                console.error('❌ Error fetching stats:', error);
                setLoading(false);
            }
        };
        
        fetchStats();
    }, []);

    const StatCard = ({ title, value, subtitle, icon, color }: any) => (
        <Card sx={{ height: '100%' }}>
            <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <Box>
                        <Typography color="text.secondary" variant="overline">
                            {title}
                        </Typography>
                        {loading ? (
                            <CircularProgress size={24} sx={{ mt: 1 }} />
                        ) : (
                            <Typography variant="h4" sx={{ mt: 0.5 }}>
                                {value}
                            </Typography>
                        )}
                        {subtitle && (
                            <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                                {subtitle}
                            </Typography>
                        )}
                    </Box>
                    <Box sx={{ 
                        p: 1, 
                        borderRadius: 1, 
                        bgcolor: `${color}15`,
                        color: color 
                    }}>
                        {icon}
                    </Box>
                </Box>
            </CardContent>
        </Card>
    );

    return (
        <Box>
            <Typography variant="h4" gutterBottom>
                Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Welcome to your WritersHub admin dashboard. Monitor your platform's performance at a glance.
            </Typography>

            <Grid container spacing={3}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard 
                        title="Total Users" 
                        value={stats.totalUsers.toLocaleString()} 
                        subtitle={`${stats.newUsersToday} new today`}
                        icon={<People />} 
                        color="#1976d2" 
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard 
                        title="Active Users" 
                        value={stats.activeUsers.toLocaleString()} 
                        subtitle={`${Math.round((stats.activeUsers / (stats.totalUsers || 1)) * 100)}% of total`}
                        icon={<CheckCircle />} 
                        color="#2e7d32" 
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard 
                        title="Total Earnings" 
                        value={`KES ${stats.totalEarnings.toLocaleString()}`} 
                        subtitle={`KES ${stats.totalPayouts.toLocaleString()} paid out`}
                        icon={<AttachMoney />} 
                        color="#ed6c02" 
                    />
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <StatCard 
                        title="Pending Withdrawals" 
                        value={stats.pendingWithdrawals} 
                        subtitle={`${stats.activeTasks} active tasks`}
                        icon={<Pending />} 
                        color="#9c27b0" 
                    />
                </Grid>
            </Grid>

            <Divider sx={{ my: 4 }} />

            <Typography variant="h6" gutterBottom>
                Quick Actions
            </Typography>
            <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper sx={{ p: 2, textAlign: 'center', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
                        <Typography>📝</Typography>
                        <Typography variant="body2">Add Task</Typography>
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper sx={{ p: 2, textAlign: 'center', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
                        <Typography>👥</Typography>
                        <Typography variant="body2">View Users</Typography>
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper sx={{ p: 2, textAlign: 'center', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
                        <Typography>💰</Typography>
                        <Typography variant="body2">Process Withdrawals</Typography>
                    </Paper>
                </Grid>
                <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                    <Paper sx={{ p: 2, textAlign: 'center', cursor: 'pointer', '&:hover': { bgcolor: 'action.hover' } }}>
                        <Typography>📊</Typography>
                        <Typography variant="body2">View Reports</Typography>
                    </Paper>
                </Grid>
            </Grid>
        </Box>
    );
};

export default Dashboard;