import { useState } from 'react';
import { Link as RouterLink, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  AppBar, Badge, Box, Button, Container, Divider, IconButton, ListItemIcon, Menu, MenuItem, Toolbar, Tooltip, Typography,
} from '@mui/material';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import PersonOutlineIcon from '@mui/icons-material/PersonOutline';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import AdminPanelSettingsOutlinedIcon from '@mui/icons-material/AdminPanelSettingsOutlined';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotify } from '../context/NotifyContext';
import VinylDisc from './VinylDisc';
import { colors, fonts } from '../theme';

const navSx = {
  color: 'text.secondary',
  fontFamily: fonts.mono,
  fontSize: '0.78rem',
  letterSpacing: '0.12em',
  textTransform: 'uppercase',
  px: 1.5,
  minWidth: 0,
  '&.active': { color: 'text.primary', boxShadow: `inset 0 -2px 0 ${colors.accent}`, borderRadius: 0 },
  '&:hover': { color: 'text.primary', background: 'transparent' },
};

export default function Layout() {
  const { user, isAdmin, logout } = useAuth();
  const { count } = useCart();
  const notify = useNotify();
  const navigate = useNavigate();
  const [anchor, setAnchor] = useState(null);

  const handleLogout = async () => {
    setAnchor(null);
    await logout();
    notify('Logged out. See you at the next drop.', 'info');
    navigate('/');
  };

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <AppBar position="sticky" elevation={0} sx={{ bgcolor: 'rgba(14,14,16,0.88)', backdropFilter: 'blur(10px)', borderBottom: `1px solid ${colors.line}`, border: 0, borderBottomStyle: 'solid' }}>
        {/* ticker strip */}
        <Box sx={{ bgcolor: colors.accent, color: '#FFFFFF', fontFamily: fonts.mono, fontSize: 11, letterSpacing: '0.16em', textAlign: 'center', py: 0.4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', px: 1 }}>
          RAP &amp; R&amp;B ON WAX · NEW + USED · SHIPS IN RIGID MAILERS
        </Box>
        <Container maxWidth="lg">
          <Toolbar disableGutters sx={{ gap: { xs: 0.5, sm: 1.5 }, minHeight: { xs: 60, sm: 68 } }}>
            <Box component={RouterLink} to="/" sx={{ display: 'flex', alignItems: 'center', gap: 1.2, textDecoration: 'none', color: 'text.primary', mr: { xs: 'auto', md: 3 } }}>
              <VinylDisc size={30} spin label="" sublabel="" />
              <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, fontSize: { xs: 20, sm: 23 }, letterSpacing: '-0.04em' }}>
                WAX<Box component="span" sx={{ color: colors.accent }}>SIDE</Box>
              </Typography>
            </Box>

            <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 0.5, flexGrow: 1 }}>
              <Button component={NavLink} to="/" end sx={navSx}>Crates</Button>
              {user && <Button component={NavLink} to="/orders" sx={navSx}>Orders</Button>}
              {isAdmin && <Button component={NavLink} to="/admin" sx={navSx}>Admin</Button>}
            </Box>

            <Tooltip title="Cart">
              <IconButton component={RouterLink} to="/cart" aria-label={`Cart with ${count} items`}>
                <Badge badgeContent={count} color="primary" max={99}>
                  <ShoppingBagOutlinedIcon />
                </Badge>
              </IconButton>
            </Tooltip>

            {user ? (
              <>
                <Button
                  onClick={(e) => setAnchor(e.currentTarget)}
                  startIcon={<PersonOutlineIcon />}
                  sx={{ color: 'text.primary', maxWidth: 180, '& .label': { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' } }}
                  aria-haspopup="menu"
                >
                  <span className="label">{user.fullName.split(' ')[0]}</span>
                </Button>
                <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)} slotProps={{ paper: { sx: { minWidth: 220, mt: 1 } } }}>
                  <Box sx={{ px: 2, py: 1 }}>
                    <Typography variant="body2" fontWeight={600}>{user.fullName}</Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ fontFamily: fonts.mono }}>{user.email}</Typography>
                  </Box>
                  <Divider />
                  <MenuItem component={RouterLink} to="/orders" onClick={() => setAnchor(null)}>
                    <ListItemIcon><ReceiptLongOutlinedIcon fontSize="small" /></ListItemIcon>Transaction history
                  </MenuItem>
                  {isAdmin && (
                    <MenuItem component={RouterLink} to="/admin" onClick={() => setAnchor(null)}>
                      <ListItemIcon><AdminPanelSettingsOutlinedIcon fontSize="small" /></ListItemIcon>Admin panel
                    </MenuItem>
                  )}
                  <MenuItem onClick={handleLogout}>
                    <ListItemIcon><LogoutIcon fontSize="small" /></ListItemIcon>Log out
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Button component={RouterLink} to="/login" variant="outlined" color="secondary" size="small">
                Log in
              </Button>
            )}
          </Toolbar>
        </Container>
      </AppBar>

      <Box component="main" sx={{ flexGrow: 1 }}>
        <Outlet />
      </Box>

      <Box component="footer" sx={{ borderTop: `1px solid ${colors.line}`, mt: 8, py: 4 }}>
        <Container maxWidth="lg" sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontFamily: fonts.display, fontWeight: 700, letterSpacing: '-0.03em' }}>
            WAX<Box component="span" sx={{ color: colors.accent }}>SIDE</Box>
            <Typography component="span" color="text.secondary" sx={{ ml: 1.5, fontSize: 13, fontFamily: fonts.body }}>
              Rap &amp; R&amp;B vinyl, crate-dug and graded by hand.
            </Typography>
          </Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: fonts.mono }}>
            © {new Date().getFullYear()} WAXSIDE RECORDS · WEB DESIGN &amp; PROGRAMMING PROJECT
          </Typography>
        </Container>
      </Box>
    </Box>
  );
}
