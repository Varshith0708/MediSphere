import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  MdCheckCircle,
  MdCancel,
  MdDownload,
  MdPlayArrow,
  MdSearch,
  MdFilterList,
  MdBarChart,
  MdClose,
  MdInfo,
  MdCompareArrows,
  MdOutlineArchive,
} from 'react-icons/md';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip as ChartTooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import PageHeader from '../components/PageHeader.jsx';
import ErrorState from '../components/ErrorState.jsx';
import { modelService } from '../services/modelService.js';

export default function ModelManagement() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [models, setModels] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);

  // Search, Filter, Sort State
  const [search, setSearch] = useState('');
  const [filterName, setFilterName] = useState('ALL');
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [filterFramework, setFilterFramework] = useState('ALL');
  const [sortBy, setSortBy] = useState('ACCURACY_DESC');

  // Details Drawer State
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [detailedModel, setDetailedModel] = useState(null);

  // Comparison State (array of model versions selected)
  const [compareVersions, setCompareVersions] = useState(['1.2.0', '1.0.0']);

  const loadModels = async () => {
    setLoading(true);
    setError('');
    try {
      const history = await modelService.history();
      setModels(history);
    } catch (err) {
      setError(err.message || 'Failed to load model versions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadModels();
  }, []);

  const handleActivate = async (version) => {
    setActionLoading(true);
    try {
      await modelService.activate(version);
      await loadModels(); // reload metrics
    } catch (err) {
      alert(err.message || 'Failed to activate model version.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleArchive = async (version) => {
    setActionLoading(true);
    try {
      // call archive PUT endpoint
      const response = await fetch(`http://localhost:8088/api/models/${version}/archive`, {
        method: 'PUT',
      });
      if (!response.ok) {
        throw new Error('Failed to archive version');
      }
      await loadModels();
    } catch (err) {
      alert(err.message || 'Failed to archive model version.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleToggleCompare = (version) => {
    setCompareVersions((prev) =>
      prev.includes(version)
        ? prev.filter((v) => v !== version)
        : [...prev, version]
    );
  };

  const handleOpenDetails = (model) => {
    setDetailedModel(model);
    setDrawerOpen(true);
  };

  // Export functions
  const handleExportCSV = (type) => {
    let headers = [];
    let rows = [];
    let filename = '';

    if (type === 'registry') {
      headers = ['Model Name', 'Version', 'Status', 'Accuracy', 'Precision', 'Recall', 'F1 Score', 'ROC-AUC', 'Framework', 'Trained At'];
      rows = models.map((m) => [
        m.modelName || 'N/A',
        m.version,
        m.status || (m.isActive ? 'Active' : 'Archived'),
        m.accuracy?.toFixed(3) || '0.000',
        m.precision?.toFixed(3) || '0.000',
        m.recall?.toFixed(3) || '0.000',
        m.f1Score?.toFixed(3) || '0.000',
        (m.auc || m.rocAuc)?.toFixed(3) || '0.000',
        m.framework || 'TensorFlow Keras',
        m.trainedAt ? new Date(m.trainedAt).toLocaleString() : 'N/A',
      ]);
      filename = 'model_registry.csv';
    } else if (type === 'comparison') {
      const selectedModels = models.filter((m) => compareVersions.includes(m.version));
      headers = ['Model Name', 'Version', 'Accuracy', 'Precision', 'Recall', 'F1 Score', 'ROC-AUC'];
      rows = selectedModels.map((m) => [
        m.modelName || 'N/A',
        m.version,
        m.accuracy?.toFixed(3) || '0.000',
        m.precision?.toFixed(3) || '0.000',
        m.recall?.toFixed(3) || '0.000',
        m.f1Score?.toFixed(3) || '0.000',
        (m.auc || m.rocAuc)?.toFixed(3) || '0.000',
      ]);
      filename = 'model_comparison_report.csv';
    }

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.map(val => `"${val}"`).join(','))].join('\n');
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const handleExportPDF = () => {
    window.print();
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <CircularProgress color="primary" />
        <Typography variant="body1" sx={{ ml: 2 }}>Loading Model Registries...</Typography>
      </Box>
    );
  }

  if (error) return <ErrorState message={error} onRetry={loadModels} />;

  // Summary Metrics calculations
  const totalModels = models.length;
  const activeModelsCount = models.filter((m) => m.status === 'Active' || m.isActive).length;
  const archivedModelsCount = totalModels - activeModelsCount;
  const avgAccuracy = models.length > 0
    ? models.reduce((acc, m) => acc + (m.accuracy || 0.89), 0) / models.length
    : 0.89;
  const latestValidationDate = models.length > 0
    ? new Date(Math.max(...models.map(m => new Date(m.validationDate || m.trainedAt || Date.now()).getTime())))
    : new Date();

  // Filter and Sort implementation
  const filteredModels = models
    .filter((m) => {
      const matchesSearch =
        (m.modelName || '').toLowerCase().includes(search.toLowerCase()) ||
        (m.version || '').toLowerCase().includes(search.toLowerCase());
      
      const matchesName =
        filterName === 'ALL' ||
        (filterName === 'CVD' && (m.modelName || '').includes('Cardiovascular')) ||
        (filterName === 'DIAB' && (m.modelName || '').includes('Diabetes'));

      const matchesStatus =
        filterStatus === 'ALL' ||
        (filterStatus === 'ACTIVE' && (m.status === 'Active' || m.isActive)) ||
        (filterStatus === 'ARCHIVED' && (m.status === 'Archived' || !m.isActive));

      const matchesFramework =
        filterFramework === 'ALL' ||
        (filterFramework === 'TF' && (m.framework || '').includes('TensorFlow')) ||
        (filterFramework === 'RF' && (m.framework || '').includes('Random Forest'));

      return matchesSearch && matchesName && matchesStatus && matchesFramework;
    })
    .sort((a, b) => {
      if (sortBy === 'ACCURACY_DESC') return (b.accuracy || 0) - (a.accuracy || 0);
      if (sortBy === 'VERSION_DESC') return (b.version || '').localeCompare(a.version || '');
      if (sortBy === 'VAL_DATE_DESC') {
        const dateA = new Date(a.validationDate || a.trainedAt || 0).getTime();
        const dateB = new Date(b.validationDate || b.trainedAt || 0).getTime();
        return dateB - dateA;
      }
      return 0;
    });

  // Chart Data preparation
  const comparisonChartData = models
    .filter((m) => compareVersions.includes(m.version))
    .map((m) => ({
      name: `${m.modelName?.includes('Cardiovascular') ? 'CVD' : 'Diab'} v${m.version}`,
      Accuracy: (m.accuracy || 0) * 100,
      Precision: (m.precision || 0) * 100,
      Recall: (m.recall || 0) * 100,
      F1Score: (m.f1Score || 0) * 100,
      ROCAUC: ((m.auc || m.rocAuc) || 0) * 100,
    }));

  return (
    <Box>
      <PageHeader
        title="Models Versioning & Management"
        subtitle="Manage clinical decision support models, execute version rollbacks, and inspect deep model parameters"
      />

      {/* Dashboard Summary Row */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Total Models', value: totalModels, color: 'primary.main' },
          { label: 'Active Models', value: activeModelsCount, color: 'success.main' },
          { label: 'Archived Models', value: archivedModelsCount, color: 'text.secondary' },
          {
            label: 'Avg Accuracy',
            value: `${(avgAccuracy * 100).toFixed(1)}%`,
            color: 'warning.main',
          },
          {
            label: 'Latest Validation Date',
            value: latestValidationDate.toLocaleDateString(),
            color: 'info.main',
          },
        ].map((c, i) => (
          <Grid item xs={12} sm={6} md={2.4} key={i}>
            <Card variant="outlined" sx={{ borderTop: 4, borderColor: c.color }}>
              <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  {c.label}
                </Typography>
                <Typography variant="h5" fontWeight={800} color={c.color} sx={{ mt: 0.5 }}>
                  {c.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Search, Filters, and Actions Control Card */}
      <Card variant="outlined" sx={{ mb: 3 }}>
        <CardContent sx={{ p: 2 }}>
          <Stack
            direction={{ xs: 'column', md: 'row' }}
            spacing={2}
            alignItems="center"
            justifyContent="space-between"
          >
            <Stack direction="row" spacing={2} flex={1} flexWrap="wrap" gap={1.5}>
              <TextField
                size="small"
                placeholder="Search version or model..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <MdSearch />
                    </InputAdornment>
                  ),
                }}
                sx={{ width: 220 }}
              />

              <TextField
                select
                size="small"
                label="Model Name"
                value={filterName}
                onChange={(e) => setFilterName(e.target.value)}
                sx={{ width: 140 }}
              >
                <MenuItem value="ALL">All Models</MenuItem>
                <MenuItem value="CVD">Cardiovascular</MenuItem>
                <MenuItem value="DIAB">Diabetes</MenuItem>
              </TextField>

              <TextField
                select
                size="small"
                label="Status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                sx={{ width: 130 }}
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value="ACTIVE">Active</MenuItem>
                <MenuItem value="ARCHIVED">Archived</MenuItem>
              </TextField>

              <TextField
                select
                size="small"
                label="Framework"
                value={filterFramework}
                onChange={(e) => setFilterFramework(e.target.value)}
                sx={{ width: 140 }}
              >
                <MenuItem value="ALL">All Frameworks</MenuItem>
                <MenuItem value="TF">TensorFlow</MenuItem>
                <MenuItem value="RF">Random Forest</MenuItem>
              </TextField>

              <TextField
                select
                size="small"
                label="Sort By"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                sx={{ width: 160 }}
              >
                <MenuItem value="ACCURACY_DESC">Accuracy (High)</MenuItem>
                <MenuItem value="VERSION_DESC">Version (Newest)</MenuItem>
                <MenuItem value="VAL_DATE_DESC">Validation Date</MenuItem>
              </TextField>
            </Stack>

            <Stack direction="row" spacing={1.5}>
              <Button
                variant="outlined"
                color="primary"
                startIcon={<MdDownload />}
                onClick={() => handleExportCSV('registry')}
              >
                Export CSV
              </Button>
              <Button variant="outlined" color="secondary" onClick={handleExportPDF}>
                Export PDF
              </Button>
            </Stack>
          </Stack>
        </CardContent>
      </Card>

      {/* Model Registry Table */}
      <Card variant="outlined" sx={{ mb: 4 }}>
        <CardContent sx={{ p: 0 }}>
          <TableContainer>
            <Table size="small">
              <TableHead sx={{ backgroundColor: 'action.hover' }}>
                <TableRow>
                  <TableCell><strong>Compare</strong></TableCell>
                  <TableCell><strong>Model Name</strong></TableCell>
                  <TableCell><strong>Version</strong></TableCell>
                  <TableCell><strong>Dataset</strong></TableCell>
                  <TableCell><strong>Accuracy</strong></TableCell>
                  <TableCell><strong>Precision</strong></TableCell>
                  <TableCell><strong>Recall</strong></TableCell>
                  <TableCell><strong>F1 Score</strong></TableCell>
                  <TableCell><strong>ROC-AUC</strong></TableCell>
                  <TableCell><strong>Status</strong></TableCell>
                  <TableCell><strong>Framework</strong></TableCell>
                  <TableCell><strong>Trained On</strong></TableCell>
                  <TableCell align="right"><strong>Actions</strong></TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredModels.map((model) => {
                  const isActiveCvd = model.version === '1.2.0' && (model.status === 'Active' || model.isActive);
                  const isArchivedCvd = model.version === '1.1.0';
                  
                  return (
                    <TableRow
                      key={model.id || model.version}
                      hover
                      sx={{
                        backgroundColor: isActiveCvd ? 'rgba(46, 125, 50, 0.05)' : 'inherit',
                        borderLeft: isActiveCvd ? '4px solid #2e7d32' : 'none',
                      }}
                    >
                      <TableCell>
                        <TextField
                          type="checkbox"
                          checked={compareVersions.includes(model.version)}
                          onChange={() => handleToggleCompare(model.version)}
                          size="small"
                          sx={{ '& .MuiOutlinedInput-root': { border: 'none' } }}
                          inputProps={{ style: { width: 18, height: 18, cursor: 'pointer' } }}
                        />
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2" fontWeight={isActiveCvd ? 700 : 500}>
                          {model.modelName || 'N/A'}
                        </Typography>
                      </TableCell>
                      <TableCell><strong>{model.version}</strong></TableCell>
                      <TableCell>{model.dataset || 'N/A'}</TableCell>
                      <TableCell>{model.accuracy ? model.accuracy.toFixed(3) : '0.000'}</TableCell>
                      <TableCell>{model.precision ? model.precision.toFixed(3) : '0.000'}</TableCell>
                      <TableCell>{model.recall ? model.recall.toFixed(3) : '0.000'}</TableCell>
                      <TableCell>{model.f1Score ? model.f1Score.toFixed(3) : '0.000'}</TableCell>
                      <TableCell>{(model.auc || model.rocAuc) ? (model.auc || model.rocAuc).toFixed(3) : '0.000'}</TableCell>
                      <TableCell>
                        {model.status === 'Active' || model.isActive ? (
                          <Chip label="ACTIVE" color="success" size="small" icon={<MdCheckCircle />} />
                        ) : isArchivedCvd ? (
                          <Chip label="ARCHIVED" color="default" size="small" variant="outlined" />
                        ) : (
                          <Chip label="ARCHIVED" color="default" size="small" />
                        )}
                      </TableCell>
                      <TableCell>{model.framework || 'N/A'}</TableCell>
                      <TableCell>
                        {model.trainedAt ? new Date(model.trainedAt).toLocaleDateString() : 'N/A'}
                      </TableCell>
                      <TableCell align="right">
                        <Stack direction="row" spacing={1} justifyContent="flex-end">
                          <IconButton
                            color="primary"
                            size="small"
                            onClick={() => handleOpenDetails(model)}
                          >
                            <MdInfo />
                          </IconButton>
                          {model.status === 'Active' || model.isActive ? (
                            <Button
                              variant="outlined"
                              color="warning"
                              size="small"
                              onClick={() => handleArchive(model.version)}
                              disabled={actionLoading}
                              startIcon={<MdOutlineArchive />}
                            >
                              Archive
                            </Button>
                          ) : (
                            <Button
                              variant="contained"
                              color="primary"
                              size="small"
                              onClick={() => handleActivate(model.version)}
                              disabled={actionLoading}
                              startIcon={<MdPlayArrow />}
                            >
                              Activate
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      {/* Model Comparison Panel */}
      {compareVersions.length > 0 && (
        <Card variant="outlined" sx={{ mb: 4 }}>
          <CardContent>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
              <Typography variant="h6" fontWeight={700} display="flex" alignItems="center" gap={1}>
                <MdCompareArrows /> Multi-Model Comparison Chart
              </Typography>
              <Button
                variant="outlined"
                color="secondary"
                size="small"
                onClick={() => handleExportCSV('comparison')}
              >
                Export Report (CSV)
              </Button>
            </Stack>
            <Divider sx={{ mb: 3 }} />

            <Box sx={{ width: '100%', height: 320 }}>
              <ResponsiveContainer>
                <BarChart data={comparisonChartData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis domain={[0, 100]} />
                  <ChartTooltip formatter={(value) => `${Number(value).toFixed(1)}%`} />
                  <Legend />
                  <Bar dataKey="Accuracy" fill="#1976d2" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Precision" fill="#2e7d32" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Recall" fill="#fb8c00" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="F1Score" fill="#9c27b0" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="ROCAUC" fill="#0288d1" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Box>

            {/* Comparison Metrics Grid Table */}
            <Typography variant="subtitle2" sx={{ mt: 3, mb: 1.5 }} fontWeight={700}>
              Side-by-Side Validation Comparison Table
            </Typography>
            <TableContainer component={Paper} variant="outlined">
              <Table size="small">
                <TableHead sx={{ backgroundColor: 'action.hover' }}>
                  <TableRow>
                    <TableCell><strong>Model</strong></TableCell>
                    <TableCell align="center"><strong>Accuracy</strong></TableCell>
                    <TableCell align="center"><strong>Precision</strong></TableCell>
                    <TableCell align="center"><strong>Recall</strong></TableCell>
                    <TableCell align="center"><strong>F1 Score</strong></TableCell>
                    <TableCell align="center"><strong>ROC-AUC</strong></TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {models
                    .filter((m) => compareVersions.includes(m.version))
                    .map((m) => (
                      <TableRow key={m.version} hover>
                        <TableCell>
                          <strong>{m.modelName} (v{m.version})</strong>
                        </TableCell>
                        <TableCell align="center">{(m.accuracy * 100).toFixed(1)}%</TableCell>
                        <TableCell align="center">{(m.precision * 100).toFixed(1)}%</TableCell>
                        <TableCell align="center">{(m.recall * 100).toFixed(1)}%</TableCell>
                        <TableCell align="center">{(m.f1Score * 100).toFixed(1)}%</TableCell>
                        <TableCell align="center">
                          {((m.auc || m.rocAuc) * 100).toFixed(1)}%
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      )}

      {/* Model Details Drawer */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: { xs: '100vw', sm: 480 }, p: 3 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
            <Typography variant="h6" fontWeight={700}>
              Model Specifications
            </Typography>
            <IconButton onClick={() => setDrawerOpen(false)}>
              <MdClose />
            </IconButton>
          </Stack>
          <Divider sx={{ mb: 2.5 }} />

          {detailedModel && (
            <Stack spacing={3}>
              {/* General Information Section */}
              <Box>
                <Typography variant="subtitle2" color="primary" fontWeight={700} sx={{ mb: 1.5 }}>
                  General Information
                </Typography>
                <Stack spacing={1}>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Model Name</Typography>
                    <Typography variant="body2" fontWeight={600}>{detailedModel.modelName || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Version</Typography>
                    <Typography variant="body2" fontWeight={600}>{detailedModel.version}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Description</Typography>
                    <Typography variant="body2">{detailedModel.modelDescription || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Status</Typography>
                    <Typography variant="body2" fontWeight={600}>{detailedModel.status || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Framework / Engine</Typography>
                    <Typography variant="body2">{detailedModel.framework || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">TensorFlow / Scikit Version</Typography>
                    <Typography variant="body2">{detailedModel.tensorflowVersion || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Dataset Name</Typography>
                    <Typography variant="body2">{detailedModel.dataset || 'N/A'}</Typography>
                  </Box>
                  <Box>
                    <Typography variant="caption" color="text.secondary">Model File Path</Typography>
                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '11px', wordBreak: 'break-all' }}>
                      {detailedModel.modelFilePath || 'N/A'}
                    </Typography>
                  </Box>
                </Stack>
              </Box>

              <Divider />

              {/* Training Info Section */}
              <Box>
                <Typography variant="subtitle2" color="primary" fontWeight={700} sx={{ mb: 1.5 }}>
                  Training Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Training Date</Typography>
                    <Typography variant="body2">
                      {detailedModel.trainedAt ? new Date(detailedModel.trainedAt).toLocaleDateString() : 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Validation Date</Typography>
                    <Typography variant="body2">
                      {detailedModel.validationDate ? new Date(detailedModel.validationDate).toLocaleDateString() : 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Input Features</Typography>
                    <Typography variant="body2">{detailedModel.numFeatures || 15}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Training Samples</Typography>
                    <Typography variant="body2">{detailedModel.numSamples || 5455}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Federated Learning Round</Typography>
                    <Typography variant="body2">#{detailedModel.federatedRound || 0}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Deployment Env</Typography>
                    <Typography variant="body2" fontWeight={600}>{detailedModel.deploymentEnv || 'Production'}</Typography>
                  </Grid>
                </Grid>
              </Box>

              <Divider />

              {/* Performance Metrics Section */}
              <Box>
                <Typography variant="subtitle2" color="primary" fontWeight={700} sx={{ mb: 1.5 }}>
                  Performance Metrics
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Accuracy</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {detailedModel.accuracy ? `${(detailedModel.accuracy * 100).toFixed(1)}%` : '—'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Precision</Typography>
                    <Typography variant="body2">
                      {detailedModel.precision ? `${(detailedModel.precision * 100).toFixed(1)}%` : '—'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Recall</Typography>
                    <Typography variant="body2">
                      {detailedModel.recall ? `${(detailedModel.recall * 100).toFixed(1)}%` : '—'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">F1 Score</Typography>
                    <Typography variant="body2">
                      {detailedModel.f1Score ? `${(detailedModel.f1Score * 100).toFixed(1)}%` : '—'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">ROC-AUC</Typography>
                    <Typography variant="body2" fontWeight={600}>
                      {detailedModel.auc ? `${(detailedModel.auc * 100).toFixed(1)}%` : '—'}
                    </Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Calibration Score</Typography>
                    <Typography variant="body2">{detailedModel.calibrationScore || 0.95}</Typography>
                  </Grid>
                  <Grid item xs={6}>
                    <Typography variant="caption" color="text.secondary">Avg Prediction Time</Typography>
                    <Typography variant="body2">{detailedModel.avgPredictionTimeMs || 45} ms</Typography>
                  </Grid>
                </Grid>
              </Box>
            </Stack>
          )}
        </Box>
      </Drawer>
    </Box>
  );
}
