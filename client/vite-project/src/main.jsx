import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'
import './index.css'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { Provider } from 'react-redux'
import store from './Redux/store.js'
import { QueryClient } from '@tanstack/react-query';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // Cache data for 5 minutes by default (adjust as needed)
      cacheTime: 10 * 60 * 1000, // Keep inactive data in cache for 10 minutes
      refetchOnWindowFocus: true, // Refetch when window regains focus
      retry: 2, // Retry failed queries up to 2 times
    },
    mutations: {
      retry: 1, // Retry failed mutations once
    },
  },
});

ReactDOM.createRoot(document.getElementById('root')).render(
<QueryClientProvider client={queryClient}>  
  <Provider store={store}>
  <BrowserRouter>
    <App />
    <Toaster/>
       <ReactQueryDevtools initialIsOpen={false} />
    </BrowserRouter> 
    </Provider>
</QueryClientProvider>)
