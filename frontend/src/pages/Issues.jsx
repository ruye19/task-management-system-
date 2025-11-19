import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Paper,
} from '@mui/material';
import { BugReport } from '@mui/icons-material';
import api from '../utils/api';

const Issues = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIssues();
  }, []);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const response = await api.get('/issues/all');
      setIssues(response.data || []);
    } catch (error) {
      console.error('Error fetching issues:', error);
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
      <Typography variant="h4" sx={{ fontWeight: 700, mb: 4, color: '#333' }}>
        Issues
      </Typography>

      {issues.length === 0 ? (
        <Paper sx={{ p: 6, textAlign: 'center' }}>
          <BugReport sx={{ fontSize: 80, color: '#ccc', mb: 2 }} />
          <Typography variant="h6" sx={{ color: '#999', mb: 1 }}>
            No issues found
          </Typography>
          <Typography variant="body2" sx={{ color: '#999' }}>
            Issues will appear here once issue endpoints are available
          </Typography>
        </Paper>
      ) : (
        <Box>
          {issues.map((issue) => (
            <Card key={issue.id} sx={{ mb: 2 }}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 1 }}>
                      {issue.title}
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#666', mb: 1 }}>
                      {issue.description}
                    </Typography>
                    <Typography variant="caption" sx={{ color: '#999' }}>
                      Project: {issue.project_name} | Created by: {issue.creator_name}
                    </Typography>
                  </Box>
                  <Chip
                    label={issue.status}
                    color={issue.status === 'open' ? 'error' : 'success'}
                    size="small"
                  />
                </Box>
              </CardContent>
            </Card>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default Issues;

