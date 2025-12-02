import React from 'react';
import Sidebar from './Sidebar';
import { useAppContext } from '../context/AppContext';

const Layout = ({ children }) => {
  const { theme } = useAppContext();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', backgroundColor: theme === 'dark' ? '#141414' : '#ffffff' }}>
      <Sidebar />
      <div style={{ flex: 1, padding: '24px', backgroundColor: theme === 'dark' ? '#141414' : '#ffffff', color: theme === 'dark' ? '#ffffff' : '#000000' }}>
        {children}
      </div>
    </div>
  );
};

export default Layout;
