import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Box,
  Typography,
  Tabs,
  Tab,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  CircularProgress,
  Paper,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  MenuItem,
} from '@mui/material';
import {
  ArrowBack,
  Add,
  Assignment,
  BugReport,
  CheckCircle,
  Schedule,
  Person,
} from '@mui/icons-material';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tabValue, setTabValue] = useState(0);
  const [tasks, setTasks] = useState([]);
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [openTaskDialog, setOpenTaskDialog] = useState(false);
  const [openIssueDialog, setOpenIssueDialog] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [taskForm, setTaskForm] = useState({
    title: '',
    description: '',
    status: 'todo',
    priority: 'normal',
    deadline: '',
    assignedTo: '',
  });
  const [issueForm, setIssueForm] = useState({
    title: '',
    description: '',
  });

  useEffect(() => {
    fetchProjectDetails();
    fetchUsers();
  }, [id]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/api/users/getAllUserNamesAndProfessions');
      setUsers(response.data.users || []);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchProjectDetails = async () => {
    try {
      setLoading(true);
      const [projectRes, tasksRes, issuesRes] = await Promise.all([
        api.get(`/project/${id}`),
        api.get(`/tasks/project/${id}`).catch(() => ({ data: [] })),
        api.get(`/issues/project/${id}`).catch(() => ({ data: [] })),
      ]);
      
      setProject(projectRes.data);
      setTasks(tasksRes.data || []);
      setIssues(issuesRes.data || []);
    } catch (error) {
      console.error('Error fetching project:', error);
      navigate('/projects');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTask = async () => {
    if (!taskForm.title.trim()) return;

    try {
      setSubmitting(true);
      await api.post('/tasks/create', {
        ...taskForm,
        projectId: id,
        assignedTo: taskForm.assignedTo || null,
        deadline: taskForm.deadline || null,
      });
      setOpenTaskDialog(false);
      setTaskForm({
        title: '',
        description: '',
        status: 'todo',
        priority: 'normal',
        deadline: '',
        assignedTo: '',
      });
      fetchProjectDetails();
    } catch (error) {
      console.error('Error creating task:', error);
      alert(error.response?.data?.message || 'Failed to create task');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateIssue = async () => {
    if (!issueForm.title.trim()) return;

    try {
      setSubmitting(true);
      await api.post('/issues/create', {
        ...issueForm,
        projectId: id,
      });
      setOpenIssueDialog(false);
      setIssueForm({
        title: '',
        description: '',
      });
      fetchProjectDetails();
    } catch (error) {
      console.error('Error creating issue:', error);
      alert(error.response?.data?.message || 'Failed to create issue');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!project) {
    return null;
  }

  const getStatusColor = (status) => {
    const colors = {
      todo: 'default',
      doing: 'warning',
      done: 'success',
      open: 'error',
      closed: 'success',
    };
    return colors[status] || 'default';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'default',
      normal: 'primary',
      high: 'warning',
      urgent: 'error',
    };
    return colors[priority] || 'default';
  };

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 3 }}>
        <IconButton onClick={() => navigate('/projects')}>
          <ArrowBack />
        </IconButton>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 700, color: '#333' }}>
            {project.name}
          </Typography>
          <Typography variant="body2" sx={{ color: '#666' }}>
            Created by: {project.creator_name}
          </Typography>
        </Box>
      </Box>

      {project.description && (
        <Paper sx={{ p: 2, mb: 3, bgcolor: '#f5f5f5' }}>
          <Typography variant="body1">{project.description}</Typography>
        </Paper>
      )}

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
          <Tab
            icon={<Assignment />}
            iconPosition="start"
            label={`Tasks (${tasks.length})`}
          />
          <Tab
            icon={<BugReport />}
            iconPosition="start"
            label={`Issues (${issues.length})`}
          />
        </Tabs>
      </Box>

      {/* Tasks Tab */}
      {tabValue === 0 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Tasks</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setOpenTaskDialog(true)}
              sx={{ bgcolor: 'black', '&:hover': { bgcolor: '#333' } }}
            >
              Create Task
            </Button>
          </Box>

          {tasks.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <Assignment sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#999', mb: 1 }}>
                No tasks yet
              </Typography>
              <Typography variant="body2" sx={{ color: '#999', mb: 2 }}>
                Create your first task to get started
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpenTaskDialog(true)}
                sx={{ bgcolor: 'black', '&:hover': { bgcolor: '#333' } }}
              >
                Create Task
              </Button>
            </Paper>
          ) : (
            <Grid container spacing={2}>
              {['todo', 'doing', 'done'].map((status) => (
                <Grid item xs={12} md={4} key={status}>
                  <Paper sx={{ p: 2, bgcolor: '#f9f9f9', minHeight: 400 }}>
                    <Typography
                      variant="subtitle1"
                      sx={{ fontWeight: 600, mb: 2, textTransform: 'capitalize' }}
                    >
                      {status}
                    </Typography>
                    {tasks
                      .filter((task) => task.status === status)
                      .map((task) => (
                        <Card
                          key={task.id}
                          sx={{ mb: 2, cursor: 'pointer' }}
                          onClick={() => navigate(`/tasks/${task.id}`)}
                        >
                          <CardContent>
                            <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1 }}>
                              {task.title}
                            </Typography>
                            <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap' }}>
                              <Chip
                                label={task.priority}
                                size="small"
                                color={getPriorityColor(task.priority)}
                              />
                              {task.deadline && (
                                <Chip
                                  icon={<Schedule />}
                                  label={new Date(task.deadline).toLocaleDateString()}
                                  size="small"
                                />
                              )}
                            </Box>
                          </CardContent>
                        </Card>
                      ))}
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Issues Tab */}
      {tabValue === 1 && (
        <Box>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
            <Typography variant="h6">Issues</Typography>
            <Button
              variant="contained"
              startIcon={<Add />}
              onClick={() => setOpenIssueDialog(true)}
              sx={{ bgcolor: 'black', '&:hover': { bgcolor: '#333' } }}
            >
              Create Issue
            </Button>
          </Box>

          {issues.length === 0 ? (
            <Paper sx={{ p: 4, textAlign: 'center' }}>
              <BugReport sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
              <Typography variant="h6" sx={{ color: '#999', mb: 1 }}>
                No issues yet
              </Typography>
              <Typography variant="body2" sx={{ color: '#999', mb: 2 }}>
                Create an issue if you encounter any problems
              </Typography>
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={() => setOpenIssueDialog(true)}
                sx={{ bgcolor: 'black', '&:hover': { bgcolor: '#333' } }}
              >
                Create Issue
              </Button>
            </Paper>
          ) : (
            <Grid container spacing={2}>
              {issues.map((issue) => (
                <Grid item xs={12} md={6} key={issue.id}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', mb: 1 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {issue.title}
                        </Typography>
                        <Chip
                          label={issue.status}
                          size="small"
                          color={getStatusColor(issue.status)}
                        />
                      </Box>
                      <Typography variant="body2" sx={{ color: '#666', mb: 2 }}>
                        {issue.description}
                      </Typography>
                      <Typography variant="caption" sx={{ color: '#999' }}>
                        Created by: {issue.creator_name}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* Create Task Dialog */}
      <Dialog open={openTaskDialog} onClose={() => setOpenTaskDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Task</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Task Title"
            fullWidth
            variant="outlined"
            value={taskForm.title}
            onChange={(e) => setTaskForm({ ...taskForm, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={3}
            variant="outlined"
            value={taskForm.description}
            onChange={(e) => setTaskForm({ ...taskForm, description: e.target.value })}
            sx={{ mb: 2 }}
          />
          <Grid container spacing={2}>
            <Grid item xs={6}>
              <TextField
                select
                margin="dense"
                label="Status"
                fullWidth
                variant="outlined"
                value={taskForm.status}
                onChange={(e) => setTaskForm({ ...taskForm, status: e.target.value })}
              >
                <MenuItem value="todo">Todo</MenuItem>
                <MenuItem value="doing">Doing</MenuItem>
                <MenuItem value="done">Done</MenuItem>
              </TextField>
            </Grid>
            <Grid item xs={6}>
              <TextField
                select
                margin="dense"
                label="Priority"
                fullWidth
                variant="outlined"
                value={taskForm.priority}
                onChange={(e) => setTaskForm({ ...taskForm, priority: e.target.value })}
              >
                <MenuItem value="low">Low</MenuItem>
                <MenuItem value="normal">Normal</MenuItem>
                <MenuItem value="high">High</MenuItem>
                <MenuItem value="urgent">Urgent</MenuItem>
              </TextField>
            </Grid>
          </Grid>
            <TextField
              margin="dense"
              label="Deadline"
              type="date"
              fullWidth
              variant="outlined"
              value={taskForm.deadline}
              onChange={(e) => setTaskForm({ ...taskForm, deadline: e.target.value })}
              InputLabelProps={{ shrink: true }}
              sx={{ mt: 2, mb: 2 }}
            />
            <TextField
              select
              margin="dense"
              label="Assign To"
              fullWidth
              variant="outlined"
              value={taskForm.assignedTo}
              onChange={(e) => setTaskForm({ ...taskForm, assignedTo: e.target.value })}
            >
              <MenuItem value="">Unassigned</MenuItem>
              {users.map((user) => (
                <MenuItem key={user.id} value={user.id}>
                  {user.name}
                </MenuItem>
              ))}
            </TextField>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenTaskDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateTask}
            variant="contained"
            disabled={submitting || !taskForm.title.trim()}
            sx={{ bgcolor: 'black', '&:hover': { bgcolor: '#333' } }}
          >
            {submitting ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Create Issue Dialog */}
      <Dialog open={openIssueDialog} onClose={() => setOpenIssueDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Create New Issue</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Issue Title"
            fullWidth
            variant="outlined"
            value={issueForm.title}
            onChange={(e) => setIssueForm({ ...issueForm, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Description"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={issueForm.description}
            onChange={(e) => setIssueForm({ ...issueForm, description: e.target.value })}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenIssueDialog(false)}>Cancel</Button>
          <Button
            onClick={handleCreateIssue}
            variant="contained"
            disabled={submitting || !issueForm.title.trim()}
            sx={{ bgcolor: 'black', '&:hover': { bgcolor: '#333' } }}
          >
            {submitting ? 'Creating...' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default ProjectDetails;

