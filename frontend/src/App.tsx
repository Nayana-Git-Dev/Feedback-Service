import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Chip,
  Container,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';

type Category = 'bug' | 'feature_request' | 'praise' | 'other';

type RecordItem = {
  id: string;
  feedbackText: string;
  category: Category;
  sentiment: 'positive' | 'neutral' | 'negative';
  severity: 'low' | 'medium' | 'high';
  summary: string;
  suggestedAction: string;
  submittedAt: string;
  status: 'new' | 'triaged' | 'resolved';
};

const API = 'http://localhost:3000/api';

async function fetchFeedbackRecords(): Promise<RecordItem[]> {
  const response = await fetch(`${API}/feedback`);

  if (!response.ok) {
    throw new Error('Could not load feedback records');
  }

  return await response.json() as RecordItem[];
}

export default function App() {
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // Initial data loading
  useEffect(() => {
    let cancelled = false;

    fetchFeedbackRecords()
      .then((data) => {
        if (!cancelled) {
          setRecords(data);
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'API unavailable');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Refresh records when required
  const refresh = useCallback(async () => {
    try {
      const data = await fetchFeedbackRecords();
      setRecords(data);
      setError('');
    } catch (e) {
      setError(e instanceof Error ? e.message : 'API unavailable');
    }
  }, []);

  const counts = useMemo(
    () =>
      records.reduce((acc, item) => {
        acc[item.category] = (acc[item.category] || 0) + 1;
        return acc;
      }, {} as Record<string, number>),
    [records],
  );

  async function submit() {
    setError('');
    setBusy(true);

    try {
      const response = await fetch(`${API}/feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text }),
      });

      const body = await response.json();

      if (!response.ok) {
        throw new Error(body.message || 'Submission failed');
      }

      setText('');
      await refresh();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Submission failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" sx={{ fontWeight: 700 }} gutterBottom>
        Feedback Intake
      </Typography>

      <Typography color="text.secondary" sx={{ mb: 3 }}>
        Submit feedback and review its rule-based structured summary.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          New feedback
        </Typography>

        <TextField
          fullWidth
          multiline
          minRows={3}
          maxRows={6}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tell us what happened or what could be better…"
          slotProps={{ htmlInput: { maxLength: 5000 } }}
        />

        <Stack
          direction="row"
          sx={{
            justifyContent: 'space-between',
            alignItems: 'center',
            mt: 1,
          }}
        >
          <Typography variant="caption" color="text.secondary">
            {text.length}/5000 characters
          </Typography>

          <Button
            variant="contained"
            disabled={busy || !text.trim()}
            onClick={() => void submit()}
          >
            {busy ? 'Submitting…' : 'Submit feedback'}
          </Button>
        </Stack>
      </Paper>

      <Paper variant="outlined" sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Records by category
        </Typography>

        {Object.keys(counts).length === 0 ? (
          <Typography color="text.secondary">
            No records yet.
          </Typography>
        ) : (
          <Stack
            direction="row"
            sx={{ gap: 1, flexWrap: 'wrap' }}
          >
            {Object.entries(counts).map(([category, count]) => (
              <Chip
                key={category}
                label={`${category.replace('_', ' ')}: ${count}`}
              />
            ))}
          </Stack>
        )}
      </Paper>

      <Stack
        direction="row"
        sx={{
          alignItems: 'center',
          justifyContent: 'space-between',
          mb: 1,
        }}
      >
        <Typography variant="h6">
          Feedback records ({records.length})
        </Typography>

        <Button onClick={() => void refresh()}>
          Refresh
        </Button>
      </Stack>

      <Stack sx={{ gap: 2 }}>
        {records.map((record) => (
          <Paper key={record.id} variant="outlined" sx={{ p: 2 }}>
            <Stack
              direction="row"
              sx={{ gap: 1, flexWrap: 'wrap', mb: 1 }}
            >
              <Chip
                size="small"
                label={record.category.replace('_', ' ')}
              />

              <Chip
                size="small"
                color={record.severity === 'high' ? 'error' : 'default'}
                label={`Severity: ${record.severity}`}
              />

              <Chip
                size="small"
                variant="outlined"
                label={record.sentiment}
              />

              <Chip
                size="small"
                variant="outlined"
                label={`Status: ${record.status}`}
              />
            </Stack>

            <Typography sx={{ fontWeight: 600 }}>
              {record.summary}
            </Typography>

            <Typography variant="body2" sx={{ mt: 1 }}>
              <b>Suggested action:</b> {record.suggestedAction}
            </Typography>

            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: 'block', mt: 1 }}
            >
              {new Date(record.submittedAt).toLocaleString()} · {record.id}
            </Typography>

            <Box
              sx={{
                mt: 1,
                p: 1,
                bgcolor: 'action.hover',
                borderRadius: 1,
              }}
            >
              <Typography variant="body2">
                {record.feedbackText}
              </Typography>
            </Box>
          </Paper>
        ))}
      </Stack>
    </Container>
  );
}