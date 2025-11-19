import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  CircularProgress,
  Paper,
  Chip,
  Button,
  IconButton,
} from '@mui/material';
import { Notifications as NotificationsIcon, CheckCircle } from '@mui/icons-material';
import api from '../utils/api';

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();
  }, []);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get('/notifications');
      setNotifications(response.data || []);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/notifications/read/${id}`);
      fetchNotifications(); // Refresh list
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.put('/notifications/read-all');
      fetchNotifications(); // Refresh list
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Typography variant="h4" sx={{ fontWeight: 700, color: '#333' }}>
          Notifications
        </Typography>
        {notifications.length > 0 && (
          <Button
            variant="outlined"
            startIcon={<CheckCircle />}
            onClick={handleMarkAllAsRead}
            size="small"
          >
            Mark All as Read
          </Button>
        )}
      </Box>

      {notifications.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <NotificationsIcon sx={{ fontSize: 80, color: '#ccc', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#999', mb: 1 }}>
            No notifications
          </Typography>
          <Typography variant="body2" sx={{ color: '#999' }}>
            Notifications will appear here once notification endpoints are available
          </Typography>
        </Paper>
      ) : (
        <Box>
                {notifications.map((notification) => (
                  <Card
                    key={notification.id}
                    sx={{
                      mb: 2,
                      bgcolor: notification.read_status ? 'white' : '#e3f2fd',
                      borderLeft: notification.read_status ? 'none' : '4px solid #1976d2',
                    }}
                  >
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                        <Box sx={{ flex: 1 }}>
                          <Typography variant="body1">{notification.message}</Typography>
                          <Typography variant="caption" sx={{ color: '#999', mt: 1, display: 'block' }}>
                            {new Date(notification.created_at).toLocaleString()}
                          </Typography>
                        </Box>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {!notification.read_status && (
                            <Chip label="New" color="primary" size="small" />
                          )}
                          {!notification.read_status && (
                            <IconButton
                              size="small"
                              onClick={() => handleMarkAsRead(notification.id)}
                              title="Mark as read"
                            >
                              <CheckCircle fontSize="small" />
                            </IconButton>
                          )}
                        </Box>
                      </Box>
                    </CardContent>
                  </Card>
                ))}
        </Box>
      )}
    </Box>
  );
};

export default Notifications;

