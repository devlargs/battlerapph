export default function Maintenance() {
  return (
    <main className="flex min-h-dvh flex-col bg-bg px-4 py-10 sm:px-8">
      <p className="flex items-center gap-1.5 font-display text-2xl font-extrabold uppercase leading-none tracking-[0.01em] text-fg">
        Battle Rap
        <span className="bg-accent px-1.5 pb-0.5 pt-1 leading-none text-accent-fg">PH</span>
      </p>
      <div className="my-auto w-full max-w-2xl py-16">
        <p className="strap strap-accent">Down for maintenance</p>
        <h1 className="mt-4 font-display text-display uppercase text-fg">
          We&rsquo;ll be right back
        </h1>
        <p className="mt-6 max-w-measure text-lg leading-normal text-fg-muted">
          We&rsquo;re fixing a few things behind the scenes so battles, lyrics and
          emcee profiles load the way they should. Thanks for your patience.
        </p>
      </div>
    </main>
  )
}
