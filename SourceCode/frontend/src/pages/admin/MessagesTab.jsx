import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Alert, Box, Button, Chip, Paper, Skeleton, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import { api } from '../../api/client';
import EmptyState from '../../components/EmptyState';
import { useNotify } from '../../context/NotifyContext';
import { colors, fonts } from '../../theme';
import { formatDateTime } from '../../utils/format';

/** Admin inbox for product questions. Unanswered ones are listed first. */
export default function MessagesTab({ onChanged }) {
  const [filter, setFilter] = useState('PENDING');
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setQuestions(null);
    api.adminQuestions(filter).then(setQuestions).catch((e) => setError(e.message));
  }, [filter]);

  useEffect(load, [load]);

  const onAnswered = (updated) => {
    setQuestions((list) =>
      filter === 'PENDING' ? list.filter((q) => q.id !== updated.id) : list.map((q) => (q.id === updated.id ? updated : q)),
    );
    onChanged?.();
  };

  return (
    <Box>
      <ToggleButtonGroup
        size="small"
        exclusive
        value={filter}
        onChange={(_, v) => v && setFilter(v)}
        sx={{ mb: 2.5, '& .MuiToggleButton-root': { fontFamily: fonts.mono, fontSize: 12, px: 2 } }}
      >
        <ToggleButton value="PENDING">PENDING</ToggleButton>
        <ToggleButton value="ANSWERED">ANSWERED</ToggleButton>
        <ToggleButton value="ALL">ALL</ToggleButton>
      </ToggleButtonGroup>

      {error && <Alert severity="error">{error}</Alert>}
      {!questions && !error && <Stack gap={1.5}>{[0, 1, 2].map((i) => <Skeleton key={i} variant="rectangular" height={140} />)}</Stack>}
      {questions && questions.length === 0 && (
        <EmptyState
          label="INBOX"
          title={filter === 'PENDING' ? 'Inbox zero' : 'No messages'}
          text={filter === 'PENDING' ? 'Every customer question has an answer. Nice.' : 'No questions in this view yet.'}
        />
      )}
      <Stack gap={1.5}>
        {questions?.map((q) => <QuestionItem key={q.id} q={q} onAnswered={onAnswered} />)}
      </Stack>
    </Box>
  );
}

function QuestionItem({ q, onAnswered }) {
  const notify = useNotify();
  const answered = q.status === 'ANSWERED';
  const [editing, setEditing] = useState(!answered);
  const [text, setText] = useState(q.answer || '');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (text.trim().length < 2) {
      setErr('Answer must be at least 2 characters.');
      return;
    }
    setSaving(true);
    try {
      const updated = await api.answer(q.id, text.trim());
      notify('Answer published on the product page');
      setEditing(false);
      onAnswered(updated);
    } catch (e) {
      setErr(e.fieldErrors?.answer || e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: 2.25, borderLeft: `3px solid ${answered ? colors.green : colors.red}` }}>
      <Stack direction="row" justifyContent="space-between" gap={2} flexWrap="wrap" alignItems="flex-start">
        <Box sx={{ minWidth: 0 }}>
          <Typography
            component={RouterLink}
            to={`/records/${q.productId}`}
            sx={{ fontFamily: fonts.mono, fontSize: 12, color: colors.accent, textDecoration: 'none', letterSpacing: '0.06em' }}
          >
            {q.productArtist} – {q.productTitle}
          </Typography>
          <Typography sx={{ fontWeight: 600, mt: 0.5 }}>{q.question}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: fonts.mono }}>
            {q.askedBy} · {formatDateTime(q.createdAt)}
          </Typography>
        </Box>
        {answered ? (
          <Chip size="small" label="ANSWERED" sx={{ bgcolor: colors.green, color: colors.bg, fontWeight: 700 }} />
        ) : (
          <Chip size="small" label="PENDING" sx={{ bgcolor: colors.red, color: '#fff', fontWeight: 700 }} />
        )}
      </Stack>

      {editing ? (
        <Box sx={{ mt: 2 }}>
          <TextField
            fullWidth
            multiline
            minRows={2}
            label="Your answer"
            value={text}
            onChange={(e) => { setText(e.target.value); setErr(''); }}
            error={!!err}
            helperText={err || `${text.length}/2000`}
            inputProps={{ maxLength: 2000 }}
          />
          <Stack direction="row" gap={1} justifyContent="flex-end" sx={{ mt: 1.5 }}>
            {answered && <Button color="secondary" onClick={() => { setEditing(false); setText(q.answer || ''); }}>Cancel</Button>}
            <Button variant="contained" onClick={save} disabled={saving}>{saving ? 'Saving…' : answered ? 'Update answer' : 'Send answer'}</Button>
          </Stack>
        </Box>
      ) : (
        <Box sx={{ mt: 1.5, pl: 2, borderLeft: `1px dashed ${colors.line}` }}>
          <Typography>{q.answer}</Typography>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: fonts.mono }}>Answered {formatDateTime(q.answeredAt)}</Typography>
            <Button size="small" onClick={() => setEditing(true)}>Edit</Button>
          </Stack>
        </Box>
      )}
    </Paper>
  );
}
