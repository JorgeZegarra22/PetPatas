import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { createTheme, ThemeProvider } from '@mui/material/styles';
import App from './App.jsx';
import './index.css';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { QueryClient, QueryClientProvider } from '@tanstack/react-query';

const queryClient = new QueryClient();
const theme = createTheme({
  typography: { fontFamily: 'var(--primary-font)' },
  palette: {
    primary: { main: '#005f73' },
    secondary: { main: '#ee9b00', contrastText: '#212529' },
  },
  shape: { borderRadius: 8 },
});

ReactDOM.createRoot(document.getElementById('root')).render(
  //<React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider theme={theme}>
          <App />
          <ToastContainer />
        </ThemeProvider>
      </BrowserRouter>
    </QueryClientProvider>
  //</React.StrictMode>
);
