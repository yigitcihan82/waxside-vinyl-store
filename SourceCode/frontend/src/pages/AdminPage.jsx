import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Badge, Box, Container, Paper, Stack, Tab, Tabs, Typography } from '@mui/material';
import LibraryAddOutlinedIcon from '@mui/icons-material/LibraryAddOutlined';
import Inventory2OutlinedIcon from '@mui/icons-material/Inventory2Outlined';
import QuestionAnswerOutlinedIcon from '@mui/icons-material/QuestionAnswerOutlined';
import { api } from '../api/client';
import AddProductTab from './admin/AddProductTab';
import ManageStockTab from './admin/ManageStockTab';
import MessagesTab from './admin/MessagesTab';
import { colors, fonts } from '../theme';

const TABS = ['add', 'stock', 'messages'];

export default function AdminPage() {
  const [params, setParams] = useSearchParams();
  const tab = Math.max(0, TABS.indexOf(params.get('tab') || 'add'));
  const [stats, setStats] = useState(null);

  const refreshStats = useCallback(() => {
    api.adminStats().then(setStats).catch(() => {});
  }, []);

  useEffect(refreshStats, [refreshStats]);

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
      <Typography variant="overline" sx={{ color: colors.accent }}>Back office</Typography>
      <Typography variant="h3" sx={{ fontSize: { xs: '2rem', md: '2.6rem' } }}>Admin panel</Typography>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, 1fr)', md: 'repeat(4, 1fr)' }, gap: 1.5, my: 3 }}>
        <Stat label="RECORDS" value={stats?.products} />
        <Stat label="LOW STOCK (≤5)" value={stats?.lowStock} warn={stats?.lowStock > 0} />
        <Stat label="SOLD OUT" value={stats?.outOfStock} warn={stats?.outOfStock > 0} />
        <Stat label="PENDING QUESTIONS" value={stats?.pendingQuestions} warn={stats?.pendingQuestions > 0} />
      </Box>

      <Paper elevation={0}>
        <Tabs
          value={tab}
          onChange={(_, v) => setParams({ tab: TABS[v] }, { replace: true })}
          variant="scrollable"
          allowScrollButtonsMobile
          sx={{ borderBottom: 1, borderColor: 'divider', px: 1 }}
        >
          <Tab icon={<LibraryAddOutlinedIcon />} iconPosition="start" label="Add Product" />
          <Tab icon={<Inventory2OutlinedIcon />} iconPosition="start" label="Manage Stock" />
          <Tab
            icon={<QuestionAnswerOutlinedIcon />}
            iconPosition="start"
            label={
              <Stack direction="row" alignItems="center" gap={1.5}>
                User Messages
                <Badge color="error" badgeContent={stats?.pendingQuestions || 0} />
              </Stack>
            }
          />
        </Tabs>
        <Box sx={{ p: { xs: 2, md: 3 } }}>
          {tab === 0 && <AddProductTab onCreated={refreshStats} />}
          {tab === 1 && <ManageStockTab onChanged={refreshStats} />}
          {tab === 2 && <MessagesTab onChanged={refreshStats} />}
        </Box>
      </Paper>
    </Container>
  );
}

function Stat({ label, value, warn }) {
  return (
    <Paper elevation={0} sx={{ px: 2, py: 1.5, borderColor: warn ? 'rgba(229,57,53,0.5)' : undefined }}>
      <Typography sx={{ fontFamily: fonts.mono, fontSize: 10.5, color: 'text.secondary', letterSpacing: '0.12em' }}>{label}</Typography>
      <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 26, color: warn ? colors.red : 'text.primary' }}>
        {value ?? '–'}
      </Typography>
    </Paper>
  );
}
