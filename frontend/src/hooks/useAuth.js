import { useSelector, useDispatch } from 'react-redux';
import { logoutLocal, setDemoUser } from '../redux/authSlice';

export const useAuth = () => {
  const dispatch = useDispatch();
  const { user, token, loading, error } = useSelector((state) => state.auth);
  const showTradePricePreview = useSelector((state) => state.ui.showTradePricePreview);

  const isAuthenticated = Boolean(user && token);
  const isAdmin = user?.role === 'admin';
  const isTrade =
    user?.role === 'trade' || user?.role === 'admin' || user?.isTradeApproved || showTradePricePreview;

  return {
    user,
    token,
    loading,
    error,
    isAuthenticated,
    isAdmin,
    isTrade,
    logout: () => dispatch(logoutLocal()),
    switchDemoRole: (role = 'trade') =>
      dispatch(
        setDemoUser({
          _id: `demo-${role}`,
          name: role === 'admin' ? 'Guildford Admin' : 'Liam Carter',
          company: role === 'admin' ? 'Advanced Air Parts Pty Ltd' : 'Western Sydney HVAC Pty Ltd',
          email: role === 'admin' ? 'admin@advancedairparts.com.au' : 'liam@wshvac.com.au',
          abn: '51 824 753 556',
          arcLicence: 'AU49218',
          role,
          isTradeApproved: role === 'trade' || role === 'admin',
        })
      ),
  };
};
