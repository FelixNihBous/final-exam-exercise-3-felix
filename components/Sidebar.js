import React from 'react';
import { Menu, Switch } from 'antd';
import { useRouter } from 'next/router';
import { useAppContext } from '../context/AppContext';

const Sidebar = () => {
  const { theme, setTheme } = useAppContext();
  const router = useRouter();

  const menuItems = [
    {
      key: 'dashboard',
      label: 'Dashboard',
      onClick: () => router.push('/dashboard'),
    },
    {
      key: 'employees',
      label: 'Employees',
      onClick: () => router.push('/employees'),
    },
  ];

  return (
    <div style={{
      width: '200px',
      backgroundColor: theme === 'dark' ? '#001529' : '#f0f2f5',
      color: theme === 'dark' ? '#ffffff' : '#000000',
      padding: '16px',
      height: '100vh',
    }}>
      <h3 style={{ color: theme === 'dark' ? '#ffffff' : '#000000' }}>Navigation</h3>
      <Menu
        mode="vertical"
        selectedKeys={[router.pathname === '/dashboard' ? 'dashboard' : 'employees']}
        items={menuItems}
        theme={theme}
        style={{ backgroundColor: 'transparent', border: 'none' }}
      />
      <div style={{ marginTop: '16px' }}>
        <label style={{ color: theme === 'dark' ? '#ffffff' : '#000000' }}>
          Dark Mode: <Switch checked={theme === 'dark'} onChange={(checked) => setTheme(checked ? 'dark' : 'light')} />
        </label>
      </div>
    </div>
  );
};

export default Sidebar;
