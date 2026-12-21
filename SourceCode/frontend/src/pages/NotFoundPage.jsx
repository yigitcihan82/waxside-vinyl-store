import { Link as RouterLink } from 'react-router-dom';
import { Button } from '@mui/material';
import EmptyState from '../components/EmptyState';

export default function NotFoundPage() {
  return (
    <EmptyState
      label="404"
      title="This groove skipped"
      text="The page you are looking for doesn't exist."
      action={<Button component={RouterLink} to="/" variant="contained">Back to the crates</Button>}
    />
  );
}
