import { useEffect } from 'react';
import type { AppProps } from 'next/app';

import { getFirebaseAnalytics } from '../lib/firebaseClient';
import '../styles/globals.css';

const MyApp = ({ Component, pageProps }: AppProps) => {
  useEffect(() => {
    getFirebaseAnalytics();
  }, []);

  return <Component {...pageProps} />;
};

export default MyApp;
