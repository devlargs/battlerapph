export default function Maintenance() {
  return (
    <main className="flex min-h-dvh items-center justify-center bg-bg px-4 py-16">
      <div className="w-full max-w-xl">
        <img
          src="/logo192.png"
          alt="Battle Rap PH"
          width={56}
          height={56}
          className="mb-10 size-14"
        />
        <p className="label text-accent">Down for maintenance</p>
        <h1 className="mt-3 border-b-2 border-accent pb-4 font-display text-display-s text-fg">
          We&rsquo;ll be right back
        </h1>
        <p className="mt-6 text-base leading-relaxed text-fg-muted">
          We&rsquo;re fixing a few issues behind the scenes so battles, lyrics
          and emcee profiles load the way they should. The archive will be back
          shortly — thanks for your patience.
        </p>
      </div>
    </main>
  )
}
