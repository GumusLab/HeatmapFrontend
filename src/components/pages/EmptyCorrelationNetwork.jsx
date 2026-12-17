import React from 'react';
import {
  Box,
  Button,
  Chip,
  IconButton,
  Paper,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AccountTreeIcon from '@mui/icons-material/AccountTree';

export function hasRenderableCorrelationNetwork(data) {
  return (
    Array.isArray(data?.nodes) &&
    data.nodes.length > 0 &&
    Array.isArray(data?.correlations) &&
    data.correlations.length > 0
  );
}

export default function EmptyCorrelationNetwork({
  clusterName,
  data,
  onClose,
}) {
  const genes = data?.rawResponse?.filteredGenes;
  const pairs = data?.rawResponse?.correlationMatrix?.totalPairsComputed;

  const statistics = [];

  if (Number.isInteger(genes) && genes >= 0) {
    statistics.push(`${genes} genes analyzed`);
  }

  if (Number.isInteger(pairs) && pairs >= 0) {
    statistics.push(`${pairs} pairs evaluated`);
  }

  return (
    <Paper
      elevation={0}
      sx={{
        width: '100%',
        marginTop: '50px',
        borderRadius: '12px',
        overflow: 'hidden',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          backgroundColor: '#f8fafc',
          padding: '4px 8px',
          flexWrap: 'wrap',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            flexWrap: 'wrap',
          }}
        >
          <Typography variant="subtitle1" fontWeight="bold">
            Gene Correlation Network
          </Typography>

          <Chip
            label={clusterName || 'Selected Cluster'}
            size="small"
            sx={{
              background: '#e0f2fe',
              color: '#0369a1',
              fontWeight: 600,
            }}
          />

          <Chip
            label="0 correlations"
            size="small"
            variant="outlined"
          />
        </Box>

        <IconButton
          onClick={onClose}
          aria-label="Close network"
          size="small"
        >
          <CloseIcon />
        </IconButton>
      </Box>

      <Box
        role="status"
        sx={{
          minHeight: '360px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 4,
          gap: 2,
          backgroundColor: '#ffffff',
        }}
      >
        <AccountTreeIcon
          sx={{ fontSize: 48, color: '#78909c' }}
        />

        <Typography variant="h6" fontWeight="bold">
          No significant correlations found
        </Typography>

        <Typography
          color="text.secondary"
          sx={{ maxWidth: '500px' }}
        >
          None of the selected gene pairs meet the current
          correlation and significance thresholds.
        </Typography>

        {statistics.length > 0 && (
          <Typography variant="body2" color="text.secondary">
            {statistics.join(' · ')}
          </Typography>
        )}

        <Button
          variant="outlined"
          onClick={onClose}
          sx={{ marginTop: 2, textTransform: 'none' }}
        >
          Back to heatmap
        </Button>
      </Box>
    </Paper>
  );
}
