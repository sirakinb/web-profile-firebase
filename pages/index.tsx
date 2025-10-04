import Head from 'next/head';
import Link from 'next/link';

const Home = () => {
  return (
    <>
      <Head>
        <title>DropCard Profiles</title>
      </Head>
      <main className="flex min-h-screen items-center justify-center bg-gradient-to-b from-[#001f3f] to-[#0074D9] px-4">
        <div className="w-full max-w-lg rounded-3xl bg-white/10 p-10 text-center text-white shadow-2xl backdrop-blur-xl">
          <h1 className="mb-4 text-2xl font-semibold">DropCard Profiles</h1>
          <p className="text-white/80">
            Append a card slug to <code className="rounded bg-white/10 px-2 py-1">/u/&lt;slug&gt;</code> to view a profile.
          </p>
          <p className="mt-6 text-sm text-white/60">
            Example: <Link href="/u/example" className="font-medium underline">/u/example</Link>
          </p>
        </div>
      </main>
    </>
  );
};

export default Home;
