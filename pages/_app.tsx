import { useEffect } from 'react';
import type { AppProps } from 'next/app';
import Head from 'next/head';

import { getFirebaseAnalytics } from '../lib/firebaseClient';
import '../styles/globals.css';

const MyApp = ({ Component, pageProps }: AppProps) => {
  useEffect(() => {
    getFirebaseAnalytics();
  }, []);

  return (
    <>
      <Head>
        <link rel="icon" type="image/png" href="/favicon 2.png" />
        <link rel="shortcut icon" type="image/png" href="/favicon 2.png" />
        <link rel="apple-touch-icon" href="/favicon 2.png" />
      </Head>
      <Component {...pageProps} />
    </>
  );
};

export default MyApp;
