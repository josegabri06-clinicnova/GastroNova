"use client";

import React, { useEffect, useState } from 'react';
import { BrowserRouter } from 'react-router-dom';
import { AppRoutes } from './router';
import SplashLoader from './components/SplashLoader';
import { DoctorSessionProvider } from './context/DoctorSessionContext';

export default function App() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return <SplashLoader />;
  }

  return (
    <BrowserRouter>
      <DoctorSessionProvider>
        <AppRoutes />
      </DoctorSessionProvider>
    </BrowserRouter>
  );
}
