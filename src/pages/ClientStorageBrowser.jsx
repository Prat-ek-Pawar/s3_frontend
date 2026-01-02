import React, { useState } from 'react';
import { 
  Box, 
  Typography, 
  Paper, 
  Breadcrumbs, 
  Link, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  IconButton, 
  Button, 
  CircularProgress,
  Tooltip
} from '@mui/material';
import { 
  Folder as FolderIcon, 
  InsertDriveFile as FileIcon, 
  Delete as DeleteIcon, 
  Refresh as RefreshIcon,
  ArrowBack as BackIcon,
  NavigateNext as NavigateNextIcon,
  Visibility as VisibilityIcon,
  CloudUpload as UploadIcon,
} from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { storageApi } from '../api/services';
import { useSnackbar } from 'notistack';
import ConfirmDialog from '../components/shared/ConfirmDialog';

const isImage = (name) => /\.(jpg|jpeg|png|gif|webp|svg)$/i.test(name);
const isVideo = (name) => /\.(mp4|webm|ogg|mov)$/i.test(name);
const isAudio = (name) => /\.(mp3|wav|ogg|m4a)$/i.test(name);

const FileThumbnail = ({ previewUrl, name }) => {
  if (!previewUrl) return <FileIcon sx={{ mr: 1, color: 'action.active' }} />;

  if (isImage(name)) {
    return (
      <Box 
        component="img" 
        src={previewUrl} 
        sx={{ 
          width: { xs: 80, sm: 177 }, 
          height: { xs: 45, sm: 97 }, 
          objectFit: 'contain', 
          borderRadius: { xs: 1, sm: '24px' }, 
          mr: 2,
          border: '1px solid',
          borderColor: 'rgba(0, 0, 0, 0.08)',
          bgcolor: '#000'
        }} 
        alt={name}
        onError={(e) => { e.target.style.display = 'none'; }} 
      />
    );
  }

  if (isVideo(name)) {
    return (
      <Box 
        component="video" 
        src={previewUrl} 
        muted
        preload="metadata"
        sx={{ 
          width: { xs: 80, sm: 177 }, 
          height: { xs: 45, sm: 97 }, 
          objectFit: 'contain', 
          borderRadius: { xs: 1, sm: '24px' }, 
          mr: 2,
          border: '1px solid',
          borderColor: 'rgba(0, 0, 0, 0.08)',
          bgcolor: '#000'
        }} 
        onMouseOver={e => e.target.play()}
        onMouseOut={e => e.target.pause()}
      />
    );
  }

  if (isAudio(name)) {
    return (
      <Box sx={{ mr: 2, width: 220 }}>
        <audio controls src={previewUrl} style={{ width: '100%', height: 32 }} />
      </Box>
    );
  }

  return <FileIcon sx={{ mr: 1, color: 'action.active' }} />;
};

const ClientStorageBrowser = () => {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { enqueueSnackbar } = useSnackbar();
  
  const [path, setPath] = useState('/');
  const [deleteConfirm, setDeleteConfirm] = useState({ open: false, item: null });
  const fileInputRef = React.useRef(null);

  const uploadMutation = useMutation({
    mutationFn: (file) => storageApi.upload(clientId, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storage', clientId] });
      queryClient.invalidateQueries({ queryKey: ['usage', clientId] });
      enqueueSnackbar('File uploaded successfully', { variant: 'success' });
    },
    onError: () => {
      enqueueSnackbar('Failed to upload file', { variant: 'error' });
    }
  });

  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      uploadMutation.mutate(file);
    }
    // Reset input
    event.target.value = '';
  };

  const { data: contents, isLoading, refetch } = useQuery({
    queryKey: ['storage', clientId, path],
    queryFn: () => storageApi.list(clientId, path),
  });

  const deleteMutation = useMutation({
    mutationFn: (item) => {
      if (item.type === 'folder') {
        return storageApi.deleteFolder(clientId, item.key);
      }
      return storageApi.deleteObject(clientId, item.key);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storage', clientId] });
      queryClient.invalidateQueries({ queryKey: ['usage', clientId] });
      enqueueSnackbar('Item deleted successfully', { variant: 'success' });
      setDeleteConfirm({ open: false, item: null });
    },
    onError: () => {
      enqueueSnackbar('Failed to delete item', { variant: 'error' });
    }
  });

  const handleFolderClick = (folderName) => {
    const newPath = path === '/' ? `/${folderName}/` : `${path}${folderName}/`;
    setPath(newPath);
  };

  const handleBreadcrumbClick = (p) => {
    setPath(p);
  };

  const getBreadcrumbs = () => {
    const parts = path.split('/').filter(Boolean);
    let currentPath = '/';
    const crumbs = [{ label: 'Root', path: '/' }];
    
    parts.forEach((part) => {
      currentPath += `${part}/`;
      crumbs.push({ label: part, path: currentPath });
    });
    
    return crumbs;
  };

  const formatSize = (bytes) => {
    if (!bytes) return '-';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };
  




  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <IconButton onClick={() => navigate(`/clients/${clientId}`)} sx={{ mr: 2 }}>
            <BackIcon />
          </IconButton>
          <Typography variant="h4">S3 Storage Browser</Typography>
        </Box>
        <Box>
           <input
            type="file"
            hidden
            ref={fileInputRef}
            onChange={handleFileUpload}
          />
          <Button 
            startIcon={uploadMutation.isPending ? <CircularProgress size={20} color="inherit" /> : <UploadIcon />} 
            variant="contained" 
            sx={{ mr: 2 }}
            onClick={() => fileInputRef.current.click()}
            disabled={uploadMutation.isPending}
          >
            {uploadMutation.isPending ? 'Uploading...' : 'Upload File'}
          </Button>
          <Button startIcon={<RefreshIcon />} onClick={() => refetch()} variant="outlined">
            Refresh
          </Button>
        </Box>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <Breadcrumbs separator={<NavigateNextIcon fontSize="small" />}>
          {getBreadcrumbs().map((crumb, index) => (
            <Link
              key={crumb.path}
              component="button"
              underline="hover"
              color={index === getBreadcrumbs().length - 1 ? 'text.primary' : 'inherit'}
              onClick={() => handleBreadcrumbClick(crumb.path)}
              sx={{ fontWeight: index === getBreadcrumbs().length - 1 ? 600 : 400 }}
            >
              {crumb.label}
            </Link>
          ))}
        </Breadcrumbs>
      </Paper>

      <TableContainer component={Paper}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>Name</TableCell>
              <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>Size</TableCell>
              <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>Last Modified</TableCell>
              <TableCell align="center">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {isLoading ? (
              <TableRow><TableCell colSpan={4} align="center"><CircularProgress size={24} sx={{ my: 2 }} /></TableCell></TableRow>
            ) : contents?.length === 0 ? (
              <TableRow><TableCell colSpan={4} align="center">This folder is empty</TableCell></TableRow>


            ) : contents?.map((item) => (
              <TableRow key={item.key} hover>
                <TableCell sx={{ maxWidth: { xs: 120, sm: 'none' } }}>
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    {item.type === 'folder' ? (
                      <FolderIcon sx={{ mr: 2, color: 'primary.main', flexShrink: 0 }} />
                    ) : (
                      <Box sx={{ flexShrink: 0 }}>
                        <FileThumbnail previewUrl={item.previewUrl} name={item.name} />
                      </Box>
                    )}

                    {item.type === 'folder' ? (
                      <Link 
                        component="button" 
                        variant="body2" 
                        underline="hover" 
                        onClick={() => handleFolderClick(item.name)}
                        sx={{ textAlign: 'left', wordBreak: 'break-all', fontWeight: 500 }}
                      >
                        {item.name}
                      </Link>
                    ) : (
                      <Box>
                        <Typography variant="body2" sx={{ wordBreak: 'break-word' }}>{item.name}</Typography>
                        <Typography variant="caption" color="text.secondary" sx={{ display: { xs: 'block', sm: 'none' } }}>
                          {formatSize(item.size)}
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </TableCell>
                <TableCell sx={{ display: { xs: 'none', sm: 'table-cell' } }}>{item.type === 'folder' ? '-' : formatSize(item.size)}</TableCell>
                <TableCell sx={{ display: { xs: 'none', md: 'table-cell' } }}>{item.lastModified ? new Date(item.lastModified).toLocaleString() : '-'}</TableCell>
                <TableCell align="center">
                  <Box sx={{ display: 'flex', justifyContent: 'center' }}>
                    {item.type !== 'folder' && (
                      <Tooltip title="Preview/Download">
                         <IconButton size="small" onClick={() => window.open(item.previewUrl, '_blank')} disabled={!item.previewUrl}>
                           <VisibilityIcon fontSize="small" />
                         </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title={`Delete ${item.type}`}>
                      <IconButton size="small" onClick={() => setDeleteConfirm({ open: true, item })}>
                        <DeleteIcon color="error" fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <ConfirmDialog
        open={deleteConfirm.open}
        title={`Delete ${deleteConfirm.item?.type === 'folder' ? 'Folder' : 'File'}`}
        content={`Are you sure you want to delete "${deleteConfirm.item?.name}"? ${deleteConfirm.item?.type === 'folder' ? 'All contents within this folder will be permanently removed.' : ''} This action cannot be undone.`}
        onConfirm={() => deleteMutation.mutate(deleteConfirm.item)}
        onCancel={() => setDeleteConfirm({ open: false, item: null })}
        loading={deleteMutation.isPending}
      />
    </Box>
  );
};

export default ClientStorageBrowser;
