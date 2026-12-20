// Shown instantly while a signed-in page waits for its data (Plaid calls can
// take a second or two), instead of the old page appearing frozen.
const Loading = () => (
    <section className="flex w-full flex-col gap-8 px-5 py-7 sm:px-8 lg:py-12" aria-busy="true">
        <p role="status" className="sr-only">
            Loading…
        </p>
        <div aria-hidden="true" className="flex animate-pulse flex-col gap-8">
            <div className="flex flex-col gap-3">
                <div className="h-8 w-64 max-w-full rounded-lg bg-gray-200" />
                <div className="h-4 w-80 max-w-full rounded bg-gray-100" />
            </div>
            <div className="h-44 w-full rounded-xl border border-gray-200 bg-gray-50" />
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="h-48 rounded-[20px] bg-gray-100" />
                <div className="h-48 rounded-[20px] bg-gray-100" />
            </div>
            <div className="flex flex-col gap-3">
                {Array.from({ length: 5 }, (_, i) => (
                    <div key={i} className="h-10 w-full rounded-lg bg-gray-50" />
                ))}
            </div>
        </div>
    </section>
);

export default Loading;
