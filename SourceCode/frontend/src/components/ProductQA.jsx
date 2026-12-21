import { useEffect, useState } from 'react';
import { Link as RouterLink, useLocation } from 'react-router-dom';
import { Alert, Box, Button, Chip, Paper, Skeleton, Stack, TextField, Typography } from '@mui/material';
import ForumOutlinedIcon from '@mui/icons-material/ForumOutlined';
import { api } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useNotify } from '../context/NotifyContext';
import { colors, fonts } from '../theme';
import { formatDate, formatDateTime } from '../utils/format';

/** Product Q&A: list of questions with admin answers + "ask a question" form. */
export default function ProductQA({ productId }) {
  const { user } = useAuth();
  const notify = useNotify();
  const location = useLocation();
  const [questions, setQuestions] = useState(null);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [fieldError, setFieldError] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    let alive = true;
    setQuestions(null);
    api.questions(productId)
      .then((q) => alive && setQuestions(q))
      .catch((e) => alive && setError(e.message));
    return () => { alive = false; };
  }, [productId]);

  const submit = async (e) => {
    e.preventDefault();
    const value = text.trim();
    if (value.length < 5) {
      setFieldError('Question must be at least 5 characters.');
      return;
    }
    setSending(true);
    try {
      const created = await api.ask(productId, value);
      setQuestions((q) => [created, ...(q || [])]);
      setText('');
      setFieldError('');
      notify('Question sent. Our crate diggers will answer soon.');
    } catch (err) {
      setFieldError(err.fieldErrors?.question || err.message);
    } finally {
      setSending(false);
    }
  };

  return (
    <Box component="section" aria-labelledby="qa-heading">
      <Stack direction="row" alignItems="center" gap={1.2} sx={{ mb: 2 }}>
        <ForumOutlinedIcon sx={{ color: colors.accent }} />
        <Typography id="qa-heading" variant="h5">Questions &amp; Answers</Typography>
        {questions && <Chip size="small" label={questions.length} />}
      </Stack>

      <Paper elevation={0} sx={{ p: 2.5, mb: 3 }}>
        {user ? (
          <Box component="form" onSubmit={submit} noValidate>
            <TextField
              label="Ask about pressing, condition, shipping…"
              fullWidth
              multiline
              minRows={2}
              value={text}
              onChange={(e) => { setText(e.target.value); if (fieldError) setFieldError(''); }}
              error={Boolean(fieldError)}
              helperText={fieldError || `${text.length}/1000`}
              inputProps={{ maxLength: 1000 }}
            />
            <Stack direction="row" justifyContent="flex-end" sx={{ mt: 1.5 }}>
              <Button type="submit" variant="contained" disabled={sending}>
                {sending ? 'Sending…' : 'Ask question'}
              </Button>
            </Stack>
          </Box>
        ) : (
          <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ sm: 'center' }} justifyContent="space-between" gap={1.5}>
            <Typography color="text.secondary">Log in to ask the shop a question about this record.</Typography>
            <Button component={RouterLink} to="/login" state={{ from: location.pathname }} variant="outlined" color="secondary">
              Log in to ask
            </Button>
          </Stack>
        )}
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}
      {!questions && !error && (
        <Stack gap={1.5}>
          {[0, 1].map((i) => <Skeleton key={i} variant="rectangular" height={92} />)}
        </Stack>
      )}
      {questions && questions.length === 0 && (
        <Typography color="text.secondary" sx={{ fontFamily: fonts.mono, fontSize: 13 }}>
          NO QUESTIONS YET — BE THE FIRST TO ASK.
        </Typography>
      )}
      <Stack gap={1.5}>
        {questions?.map((q) => (
          <Paper key={q.id} elevation={0} sx={{ p: 2.25, borderLeft: `3px solid ${q.status === 'ANSWERED' ? colors.green : colors.line}` }}>
            <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={2} flexWrap="wrap">
              <Typography sx={{ fontWeight: 600 }}>Q: {q.question}</Typography>
              {q.status === 'ANSWERED' ? (
                <Chip size="small" label="ANSWERED" sx={{ bgcolor: colors.green, color: colors.bg, fontWeight: 700 }} />
              ) : (
                <Chip size="small" label="PENDING · AWAITING REPLY" variant="outlined" sx={{ color: 'text.secondary' }} />
              )}
            </Stack>
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: fonts.mono }}>
              {q.askedBy} · {formatDate(q.createdAt)}
            </Typography>
            {q.answer && (
              <Box sx={{ mt: 1.5, pl: 2, borderLeft: `1px dashed ${colors.line}` }}>
                <Typography sx={{ color: 'text.primary' }}>
                  <Box component="span" sx={{ color: colors.accent, fontWeight: 700, mr: 0.75 }}>WaxSide:</Box>
                  {q.answer}
                </Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: fonts.mono }}>
                  Answered {formatDateTime(q.answeredAt)}
                </Typography>
              </Box>
            )}
          </Paper>
        ))}
      </Stack>
    </Box>
  );
}
