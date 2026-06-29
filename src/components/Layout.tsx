import React from 'react';
import { Box, AppBar, Toolbar, Typography, Button, Drawer, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
    Dashboard, Assignment, People, Paid, Announcement, 
    Settings, Logout 
} from '@mui/icons-material';

interface LayoutProps {
    children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
    const { logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const menuItems = [
        { text: 'Dashboard', icon: <Dashboard />, path: '/' },
        { text: 'Users', icon: <People />, path: '/users' },
        { text: 'Tasks', icon: <Assignment />, path: '/tasks' },
        { text: 'Withdrawals', icon: <Paid />, path: '/withdrawals' },
        { text: 'Announcements', icon: <Announcement />, path: '/announcements' },
        { text: 'Settings', icon: <Settings />, path: '/settings' },
    ];

    const handleNavigate = (path: string) => {
        navigate(path);
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    return (
        <Box sx={{ display: 'flex' }}>
            <AppBar position="fixed" sx={{ zIndex: 1201 }}>
                <Toolbar>
                    <Typography variant="h6" sx={{ flexGrow: 1 }}>
                        ✍️ WritersHub Admin
                    </Typography>
                    <Button color="inherit" onClick={handleLogout} startIcon={<Logout />}>
                        Logout
                    </Button>
                </Toolbar>
            </AppBar>

            <Drawer
                variant="permanent"
                sx={{
                    width: 240,
                    flexShrink: 0,
                    '& .MuiDrawer-paper': { width: 240, boxSizing: 'border-box', mt: 8 },
                }}
            >
                <List>
                    {menuItems.map((item) => (
                        <ListItem 
                            key={item.text}
                            onClick={() => handleNavigate(item.path)}
                            sx={{ 
                                cursor: 'pointer',
                                bgcolor: location.pathname === item.path ? 'action.selected' : 'transparent',
                                '&:hover': { bgcolor: 'action.hover' }
                            }}
                        >
                            <ListItemIcon>{item.icon}</ListItemIcon>
                            <ListItemText primary={item.text} />
                        </ListItem>
                    ))}
                </List>
            </Drawer>

            <Box component="main" sx={{ flexGrow: 1, p: 3, mt: 8 }}>
                {children}
            </Box>
        </Box>
    );
};

export default Layout;