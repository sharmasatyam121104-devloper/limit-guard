const RouteError = () => {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white px-6 text-center">
      <h1 className="text-2xl font-bold tracking-tight text-gray-900">
        Something went wrong
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-gray-500">
        This usually happens right after a new version is deployed. Reloading
        the page will load the latest version.
      </p>
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
      >
        Reload page
      </button>
    </main>
  );
};

export default RouteError;
