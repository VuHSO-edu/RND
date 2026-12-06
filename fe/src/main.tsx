import React from 'react';
import ReactDOM from 'react-dom/client';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ConfigProvider } from 'antd';
import viVN from 'antd/locale/vi_VN';
import App from './App';
import './index.css';
import './i18n';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      staleTime: 1000 * 60 * 5,
      retry: false,
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ConfigProvider
      locale={viVN}
      theme={{
        token: {
          colorPrimary: '#8B1E1E',
          colorInfo: '#1A365D',
          colorSuccess: '#2C7A7B',
          colorWarning: '#B7791F',
          colorError: '#C53030',
          colorTextBase: '#1F2937',
          colorBorder: '#E8DEC8',
          colorBgContainer: '#FFFDF9',
          colorBgElevated: '#FFFDF9',
          colorBgLayout: '#FBF9F5',
          borderRadius: 8,
          fontFamily: "'Be Vietnam Pro', 'Segoe UI', Arial, sans-serif",
        },
        components: {
          Button: {
            colorPrimary: '#8B1E1E',
            colorPrimaryHover: '#731818',
            colorPrimaryActive: '#6E1414',
            borderRadius: 8,
            fontWeight: 600,
          },
          Modal: {
            borderRadiusLG: 8,
            headerBg: '#1A365D',
            titleColor: '#FDFBF7',
            contentBg: '#FFFDF9',
          },
          Input: {
            colorText: '#1A365D',
            colorBgContainer: '#FFFDF9',
            colorBorder: '#E8DEC8',
            activeBorderColor: '#1A365D',
            hoverBorderColor: '#B7791F',
            borderRadius: 8,
          },
          Select: {
            colorText: '#1A365D',
            colorBgContainer: '#FFFDF9',
            colorBorder: '#E8DEC8',
            borderRadius: 8,
          },
          Table: {
            headerBg: '#F5EFE6',
            headerColor: '#1A365D',
            borderColor: '#E8DEC8',
            rowHoverBg: '#FBF9F5',
          },
          Breadcrumb: {
            linkColor: '#5C5346',
            linkHoverColor: '#8B1E1E',
            lastItemColor: '#8B1E1E',
          },
          Steps: {
            colorPrimary: '#8B1E1E',
          },
        },
      }}
    >
      <QueryClientProvider client={queryClient}>
        <App />
      </QueryClientProvider>
    </ConfigProvider>
  </React.StrictMode>
);
