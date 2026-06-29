import React, { useState, useEffect } from 'react';
import {
    Box, Typography, Paper, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, TextField, IconButton,
    Chip, CircularProgress, Dialog, DialogTitle, DialogContent,
    DialogActions, Button, Grid, Card, CardContent,
    InputAdornment, Switch, FormControlLabel, MenuItem,
    Select, FormControl, InputLabel, Tooltip, Snackbar, Alert
} from '@mui/material';
import {
    Search, Add, Edit, Delete, CheckCircle, Block,
    Refresh
} from '@mui/icons-material';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase/config';

interface Task {
    id: string;
    title: string;
    description: string;
    reward: number;
    type: 'daily' | 'premium' | 'video' | 'survey';
    difficulty: 'easy' | 'medium' | 'hard';
    timeInMinutes: number;
    icon: string;
    isActive: boolean;
    isPremium: boolean;
    completedCount?: number;
    createdAt: any;
}

const Tasks: React.FC = () => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterType, setFilterType] = useState('all');
    const [openDialog, setOpenDialog] = useState(false);
    const [editingTask, setEditingTask] = useState<Task | null>(null);
    const [saving, setSaving] = useState(false);
    const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' as 'success' | 'error' });

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        reward: '',
        type: 'daily' as 'daily' | 'premium' | 'video' | 'survey',
        difficulty: 'easy' as 'easy' | 'medium' | 'hard',
        timeInMinutes: '5',
        icon: '📝',
        isActive: true,
        isPremium: false
    });

    useEffect(() => {
        fetchTasks();
    }, []);

    useEffect(() => {
        filterTasks();
    }, [tasks, searchTerm, filterType]);

    const fetchTasks = async () => {
        try {
            setLoading(true);
            const querySnapshot = await getDocs(collection(db, 'tasks'));
            const tasksData: Task[] = [];
            querySnapshot.forEach((doc) => {
                tasksData.push({ id: doc.id, ...doc.data() } as Task);
            });
            setTasks(tasksData);
            setFilteredTasks(tasksData);
            setLoading(false);
        } catch (error) {
            console.error('Error fetching tasks:', error);
            setLoading(false);
        }
    };

    const filterTasks = () => {
        let filtered = tasks;
        
        if (searchTerm) {
            filtered = filtered.filter(task =>
                task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                task.description.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }
        
        if (filterType !== 'all') {
            filtered = filtered.filter(task => task.type === filterType);
        }
        
        setFilteredTasks(filtered);
    };

    const handleOpenDialog = (task?: Task) => {
        if (task) {
            setEditingTask(task);
            setFormData({
                title: task.title,
                description: task.description,
                reward: task.reward.toString(),
                type: task.type,
                difficulty: task.difficulty,
                timeInMinutes: task.timeInMinutes.toString(),
                icon: task.icon,
                isActive: task.isActive,
                isPremium: task.isPremium
            });
        } else {
            setEditingTask(null);
            setFormData({
                title: '',
                description: '',
                reward: '',
                type: 'daily',
                difficulty: 'easy',
                timeInMinutes: '5',
                icon: '📝',
                isActive: true,
                isPremium: false
            });
        }
        setOpenDialog(true);
    };

    const handleCloseDialog = () => {
        setOpenDialog(false);
        setEditingTask(null);
    };

    const handleSaveTask = async () => {
        try {
            setSaving(true);
            
            const taskData = {
                title: formData.title,
                description: formData.description,
                reward: parseFloat(formData.reward),
                type: formData.type,
                difficulty: formData.difficulty,
                timeInMinutes: parseInt(formData.timeInMinutes),
                icon: formData.icon,
                isActive: formData.isActive,
                isPremium: formData.isPremium,
                createdAt: new Date().toISOString()
            };

            if (editingTask) {
                await updateDoc(doc(db, 'tasks', editingTask.id), taskData);
                setSnackbar({ open: true, message: 'Task updated successfully!', severity: 'success' });
            } else {
                await addDoc(collection(db, 'tasks'), taskData);
                setSnackbar({ open: true, message: 'Task added successfully!', severity: 'success' });
            }
            
            await fetchTasks();
            handleCloseDialog();
        } catch (error) {
            console.error('Error saving task:', error);
            setSnackbar({ open: true, message: 'Error saving task', severity: 'error' });
        } finally {
            setSaving(false);
        }
    };

    const handleDeleteTask = async (taskId: string) => {
        if (window.confirm('Are you sure you want to delete this task?')) {
            try {
                await deleteDoc(doc(db, 'tasks', taskId));
                await fetchTasks();
                setSnackbar({ open: true, message: 'Task deleted successfully!', severity: 'success' });
            } catch (error) {
                console.error('Error deleting task:', error);
                setSnackbar({ open: true, message: 'Error deleting task', severity: 'error' });
            }
        }
    };

    const toggleTaskStatus = async (taskId: string, currentStatus: boolean) => {
        try {
            await updateDoc(doc(db, 'tasks', taskId), {
                isActive: !currentStatus
            });
            await fetchTasks();
            setSnackbar({ 
                open: true, 
                message: `Task ${!currentStatus ? 'activated' : 'deactivated'} successfully!`, 
                severity: 'success' 
            });
        } catch (error) {
            console.error('Error toggling task status:', error);
            setSnackbar({ open: true, message: 'Error updating task status', severity: 'error' });
        }
    };

    const getTypeColor = (type: string) => {
        switch(type) {
            case 'premium': return 'warning';
            case 'video': return 'info';
            case 'survey': return 'success';
            default: return 'default';
        }
    };

    const getDifficultyColor = (difficulty: string) => {
        switch(difficulty) {
            case 'hard': return 'error';
            case 'medium': return 'warning';
            default: return 'success';
        }
    };

    return (
        <Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h4">Tasks</Typography>
                <Button variant="contained" startIcon={<Add />} onClick={() => handleOpenDialog()}>
                    Add Task
                </Button>
            </Box>

            {/* Stats Cards */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">Total Tasks</Typography>
                            <Typography variant="h5">{tasks.length}</Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">Active</Typography>
                            <Typography variant="h5" color="success.main">
                                {tasks.filter(t => t.isActive).length}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">Premium</Typography>
                            <Typography variant="h5" color="warning.main">
                                {tasks.filter(t => t.isPremium).length}
                            </Typography>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid size={{ xs: 6, sm: 3 }}>
                    <Card>
                        <CardContent>
                            <Typography variant="caption" color="text.secondary">Daily Tasks</Typography>
                            <Typography variant="h5" color="primary.main">
                                {tasks.filter(t => t.type === 'daily').length}
                            </Typography>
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
                            placeholder="Search tasks..."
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
                        <FormControl fullWidth size="small">
                            <InputLabel>Filter by Type</InputLabel>
                            <Select
                                value={filterType}
                                onChange={(e) => setFilterType(e.target.value)}
                                label="Filter by Type"
                            >
                                <MenuItem value="all">All Types</MenuItem>
                                <MenuItem value="daily">Daily</MenuItem>
                                <MenuItem value="premium">Premium</MenuItem>
                                <MenuItem value="video">Video</MenuItem>
                                <MenuItem value="survey">Survey</MenuItem>
                            </Select>
                        </FormControl>
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6, md: 3 }}>
                        <Button 
                            variant="outlined" 
                            startIcon={<Refresh />}
                            onClick={fetchTasks}
                            fullWidth
                        >
                            Refresh
                        </Button>
                    </Grid>
                </Grid>
            </Paper>

            {/* Tasks Table */}
            <TableContainer component={Paper}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Task</TableCell>
                            <TableCell>Reward</TableCell>
                            <TableCell>Type</TableCell>
                            <TableCell>Difficulty</TableCell>
                            <TableCell>Time</TableCell>
                            <TableCell>Status</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {loading ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                                    <CircularProgress />
                                    <Typography variant="body2" sx={{ mt: 2 }}>Loading tasks...</Typography>
                                </TableCell>
                            </TableRow>
                        ) : filteredTasks.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                                    <Typography variant="body1" color="text.secondary">
                                        No tasks found. Add your first task!
                                    </Typography>
                                </TableCell>
                            </TableRow>
                        ) : (
                            filteredTasks.map((task) => (
                                <TableRow key={task.id} hover>
                                    <TableCell>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Typography variant="h6">{task.icon}</Typography>
                                            <Box>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {task.title}
                                                </Typography>
                                                <Typography variant="caption" color="text.secondary">
                                                    {task.description.length > 50 
                                                        ? task.description.substring(0, 50) + '...' 
                                                        : task.description}
                                                </Typography>
                                            </Box>
                                        </Box>
                                    </TableCell>
                                    <TableCell>
                                        <Typography variant="body2" sx={{ fontWeight: 600, color: 'success.main' }}>
                                            KES {task.reward}
                                        </Typography>
                                    </TableCell>
                                    <TableCell>
                                        <Chip 
                                            label={task.type} 
                                            color={getTypeColor(task.type)} 
                                            size="small"
                                            variant={task.type === 'premium' ? 'filled' : 'outlined'}
                                        />
                                        {task.isPremium && (
                                            <Chip label="⭐" size="small" sx={{ ml: 0.5 }} />
                                        )}
                                    </TableCell>
                                    <TableCell>
                                        <Chip 
                                            label={task.difficulty} 
                                            color={getDifficultyColor(task.difficulty)} 
                                            size="small" 
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell>
                                        {task.timeInMinutes} min
                                    </TableCell>
                                    <TableCell>
                                        <Chip 
                                            label={task.isActive ? 'Active' : 'Inactive'} 
                                            color={task.isActive ? 'success' : 'default'} 
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="right">
                                        <Tooltip title="Edit">
                                            <IconButton onClick={() => handleOpenDialog(task)} size="small">
                                                <Edit />
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title={task.isActive ? 'Deactivate' : 'Activate'}>
                                            <IconButton 
                                                onClick={() => toggleTaskStatus(task.id, task.isActive)}
                                                size="small"
                                                color={task.isActive ? 'warning' : 'success'}
                                            >
                                                {task.isActive ? <Block /> : <CheckCircle />}
                                            </IconButton>
                                        </Tooltip>
                                        <Tooltip title="Delete">
                                            <IconButton 
                                                onClick={() => handleDeleteTask(task.id)}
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

            {/* Add/Edit Task Dialog */}
            <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle>
                    {editingTask ? 'Edit Task' : 'Add New Task'}
                </DialogTitle>
                <DialogContent>
                    <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <TextField
                            label="Title"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                            fullWidth
                            required
                            placeholder="Enter task title"
                        />
                        <TextField
                            label="Description"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            fullWidth
                            multiline
                            rows={2}
                            placeholder="Describe the task"
                        />
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 6 }}>
                                <TextField
                                    label="Reward (KES)"
                                    type="number"
                                    value={formData.reward}
                                    onChange={(e) => setFormData({ ...formData, reward: e.target.value })}
                                    fullWidth
                                    required
                                    placeholder="0"
                                    slotProps={{ 
                                        input: { 
                                            inputProps: { min: 0 } 
                                        } 
                                    }}
                                />
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <TextField
                                    label="Time (minutes)"
                                    type="number"
                                    value={formData.timeInMinutes}
                                    onChange={(e) => setFormData({ ...formData, timeInMinutes: e.target.value })}
                                    fullWidth
                                    required
                                    placeholder="5"
                                    slotProps={{ 
                                        input: { 
                                            inputProps: { min: 1 } 
                                        } 
                                    }}
                                />
                            </Grid>
                        </Grid>
                        <Grid container spacing={2}>
                            <Grid size={{ xs: 6 }}>
                                <FormControl fullWidth>
                                    <InputLabel>Type</InputLabel>
                                    <Select
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
                                        label="Type"
                                    >
                                        <MenuItem value="daily">Daily</MenuItem>
                                        <MenuItem value="premium">Premium</MenuItem>
                                        <MenuItem value="video">Video</MenuItem>
                                        <MenuItem value="survey">Survey</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                            <Grid size={{ xs: 6 }}>
                                <FormControl fullWidth>
                                    <InputLabel>Difficulty</InputLabel>
                                    <Select
                                        value={formData.difficulty}
                                        onChange={(e) => setFormData({ ...formData, difficulty: e.target.value as any })}
                                        label="Difficulty"
                                    >
                                        <MenuItem value="easy">Easy</MenuItem>
                                        <MenuItem value="medium">Medium</MenuItem>
                                        <MenuItem value="hard">Hard</MenuItem>
                                    </Select>
                                </FormControl>
                            </Grid>
                        </Grid>
                        <TextField
                            label="Icon (emoji)"
                            value={formData.icon}
                            onChange={(e) => setFormData({ ...formData, icon: e.target.value })}
                            fullWidth
                            placeholder="📝"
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
                                        checked={formData.isPremium} 
                                        onChange={(e) => setFormData({ ...formData, isPremium: e.target.checked })}
                                    />
                                }
                                label="Premium"
                            />
                        </Box>
                    </Box>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseDialog}>Cancel</Button>
                    <Button 
                        variant="contained" 
                        onClick={handleSaveTask}
                        disabled={saving || !formData.title || !formData.reward}
                    >
                        {saving ? 'Saving...' : editingTask ? 'Update Task' : 'Add Task'}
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

export default Tasks;