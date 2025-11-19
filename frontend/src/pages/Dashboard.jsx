import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Paper,
} from '@mui/material';
import {
  Assignment,
  Folder,
  Schedule,
  CheckCircle,
  Warning,
  TrendingUp,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTasks: 0,
    tasksTodo: 0,
    tasksDoing: 0,
    tasksDone: 0,
    tasksDueToday: 0,
    overdueTasks: 0,
    totalProjects: 0,
    recentProjects: [],
  });
  const [myTasks, setMyTasks] = useState([]);
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch projects, tasks, and notifications in parallel
      const [projectsRes, tasksRes, notificationsRes] = await Promise.all([
        api.get('/project'),
        api.get('/tasks/my-tasks').catch(() => ({ data: [] })), // Handle if no tasks
        api.get('/notifications').catch(() => ({ data: [] })), // Handle if no notifications
      ]);

      const projects = projectsRes.data || [];
      const tasks = tasksRes.data || [];
      const notifs = notificationsRes.data || [];

      // Calculate stats from tasks
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const tasksDueToday = tasks.filter((task) => {
        if (!task.deadline) return false;
        const deadline = new Date(task.deadline);
        deadline.setHours(0, 0, 0, 0);
        return deadline.getTime() === today.getTime();
      }).length;

      const overdueTasks = tasks.filter((task) => {
        if (!task.deadline) return false;
        const deadline = new Date(task.deadline);
        deadline.setHours(0, 0, 0, 0);
        return deadline.getTime() < today.getTime() && task.status !== 'done';
      }).length;

      setStats({
        totalTasks: tasks.length,
        tasksTodo: tasks.filter((t) => t.status === 'todo').length,
        tasksDoing: tasks.filter((t) => t.status === 'doing').length,
        tasksDone: tasks.filter((t) => t.status === 'done').length,
        tasksDueToday,
        overdueTasks,
        totalProjects: projects.length,
        recentProjects: projects.slice(0, 5),
      });

      setMyTasks(tasks.slice(0, 5)); // Show first 5 tasks
      setNotifications(notifs.slice(0, 5)); // Show first 5 notifications
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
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
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 1, color: '#333' }}>
        Welcome back, {user?.name}! 👋
      </Typography>
      <Typography variant="body1" sx={{ color: '#666', mb: 4 }}>
        Here's an overview of your work
      </Typography>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#e3f2fd', borderLeft: '4px solid #1976d2' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#1976d2' }}>
                    {stats.totalTasks}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666', mt: 0.5 }}>
                    Total Tasks
                  </Typography>
                </Box>
                <Assignment sx={{ fontSize: 40, color: '#1976d2', opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#fff3e0', borderLeft: '4px solid #ff9800' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#ff9800' }}>
                    {stats.tasksDoing}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666', mt: 0.5 }}>
                    In Progress
                  </Typography>
                </Box>
                <TrendingUp sx={{ fontSize: 40, color: '#ff9800', opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#e8f5e9', borderLeft: '4px solid #4caf50' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#4caf50' }}>
                    {stats.tasksDone}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666', mt: 0.5 }}>
                    Completed
                  </Typography>
                </Box>
                <CheckCircle sx={{ fontSize: 40, color: '#4caf50', opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{ bgcolor: '#fce4ec', borderLeft: '4px solid #e91e63' }}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <Box>
                  <Typography variant="h4" sx={{ fontWeight: 700, color: '#e91e63' }}>
                    {stats.tasksDueToday}
                  </Typography>
                  <Typography variant="body2" sx={{ color: '#666', mt: 0.5 }}>
                    Due Today
                  </Typography>
                </Box>
                <Schedule sx={{ fontSize: 40, color: '#e91e63', opacity: 0.7 }} />
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* My Tasks Section */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                My Tasks
              </Typography>
              <Button size="small" onClick={() => navigate('/projects')}>
                View All
              </Button>
            </Box>
            <Box sx={{ mb: 2 }}>
              <Chip
                label={`${stats.tasksDueToday} tasks due today`}
                color="primary"
                size="small"
                sx={{ mr: 1, mb: 1 }}
              />
              {stats.overdueTasks > 0 && (
                <Chip
                  label={`${stats.overdueTasks} overdue`}
                  color="error"
                  size="small"
                  sx={{ mr: 1, mb: 1 }}
                />
              )}
              <Chip
                label={`${stats.tasksDoing} in progress`}
                color="warning"
                size="small"
                sx={{ mb: 1 }}
              />
            </Box>
            {myTasks.length === 0 ? (
              <Typography variant="body2" sx={{ color: '#999', fontStyle: 'italic' }}>
                No tasks assigned to you yet
              </Typography>
            ) : (
              <Box>
                {myTasks.map((task) => (
                  <Box
                    key={task.id}
                    sx={{
                      p: 1.5,
                      mb: 1,
                      borderRadius: 1,
                      bgcolor: '#f5f5f5',
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#eeeeee' },
                    }}
                    onClick={() => navigate(`/tasks/${task.id}`)}
                  >
                    <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                      {task.title}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666' }}>
                      {task.project_name} • {task.status}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Projects Section */}
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, height: '100%' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Recent Projects
              </Typography>
              <Button size="small" onClick={() => navigate('/projects')}>
                View All
              </Button>
            </Box>
            {stats.recentProjects.length === 0 ? (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Folder sx={{ fontSize: 48, color: '#ccc', mb: 2 }} />
                <Typography variant="body2" sx={{ color: '#999', mb: 2 }}>
                  No projects yet
                </Typography>
                <Button
                  variant="contained"
                  size="small"
                  onClick={() => navigate('/projects')}
                >
                  Create Project
                </Button>
              </Box>
            ) : (
              <Box>
                {stats.recentProjects.map((project) => (
                  <Box
                    key={project.id}
                    sx={{
                      p: 2,
                      mb: 1,
                      borderRadius: 1,
                      bgcolor: '#f5f5f5',
                      cursor: 'pointer',
                      '&:hover': { bgcolor: '#eeeeee' },
                    }}
                    onClick={() => navigate(`/projects/${project.id}`)}
                  >
                    <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                      {project.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#666' }}>
                      Created by: {project.creator_name || 'Unknown'}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Notifications Section */}
        <Grid item xs={12}>
          <Paper sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6" sx={{ fontWeight: 600 }}>
                Recent Notifications
              </Typography>
              <Button size="small" onClick={() => navigate('/notifications')}>
                View All
              </Button>
            </Box>
            {notifications.length === 0 ? (
              <Typography variant="body2" sx={{ color: '#999', fontStyle: 'italic' }}>
                No notifications
              </Typography>
            ) : (
              <Box>
                {notifications.map((notif) => (
                  <Box
                    key={notif.id}
                    sx={{
                      p: 1.5,
                      mb: 1,
                      borderRadius: 1,
                      bgcolor: notif.read_status ? '#f5f5f5' : '#e3f2fd',
                      borderLeft: notif.read_status ? 'none' : '3px solid #1976d2',
                    }}
                  >
                    <Typography variant="body2">{notif.message}</Typography>
                    <Typography variant="caption" sx={{ color: '#999' }}>
                      {new Date(notif.created_at).toLocaleString()}
                    </Typography>
                  </Box>
                ))}
              </Box>
            )}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;

