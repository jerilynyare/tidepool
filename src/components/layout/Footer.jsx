export default function Footer() {
  return (
    <footer className="mx-auto w-full max-w-[1536px] px-6 pb-8 pt-6 sm:px-8 lg:px-12">
      <div className="flex flex-col items-center justify-between gap-2 border-t border-slateocean/60 pt-5 text-center sm:flex-row sm:text-left">
        <p className="font-mono text-[10px] text-seafoam/50">
          tidepool.log © {new Date().getFullYear()}
        </p>

        <p className="text-xs text-seafoam/50">
          A quiet corner of the internet.
        </p>
      </div>
    </footer>
  );
}
