export default function Footer() {
  return (
    <footer className="fixed bottom-0 left-0 right-0 p-6 flex justify-center items-center pointer-events-none">
      <a 
        href="https://t.me/antinaseller" 
        target="_blank" 
        rel="noopener noreferrer"
        className="pointer-events-auto group flex items-center gap-2 bg-white/50 backdrop-blur-md px-6 py-3 rounded-full border border-white/20 shadow-lg hover:shadow-primary/20 transition-all hover:-translate-y-1"
      >
        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em]">Credit:</span>
        <span className="text-sm font-black text-primary group-hover:text-accent transition-colors">TG: @antinaseller</span>
      </a>
    </footer>
  );
}
