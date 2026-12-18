export function Star({ className }: { className?: string }) {
  return (
    <svg className={className} aria-hidden="true" viewBox="0 0 20 24" fill="currentColor">
      <path d="M10 0C11.3 9.4 12.4 10.7 20 12C12.4 13.3 11.3 14.6 10 24C8.7 14.6 7.6 13.3 0 12C7.6 10.7 8.7 9.4 10 0Z" />
    </svg>
  );
}

export function HeartOrbit() {
  return (
    <svg className="orbit" aria-hidden="true" viewBox="0 0 54 46" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">
      <path d="M28 38C22 30 8 24 9.5 14.6C10.8 6.7 21.1 7.3 25.3 17C30.9 2.1 46.1 5.4 42.2 17.9C39.6 25.8 32 31.2 28 38Z" />
      <path d="M13 23.8C-3.5 34.4 3.2 37.2 19.4 32.3C28.5 29.6 49.8 19.7 50 15.6C50.1 13.9 47.6 13.9 45.7 14.1" strokeWidth="1.35" />
      <path d="M14 15Q14 12 17.6 12.8" strokeWidth="1.4" />
      <path d="M44 25Q44.7 31 50 31.5Q44.7 32 44 38Q43.5 32 38.2 31.5Q43.5 31 44 25M6.8 2Q7.1 6.3 11 6.5Q7.1 6.8 6.8 11Q6.5 6.8 2.6 6.5Q6.5 6.3 6.8 2" stroke="none" fill="currentColor" />
    </svg>
  );
}

export function Signature() {
  return (
    <div className="signature" aria-label="Para Sio">
      Para Sio
      <svg viewBox="0 0 164 60" fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
        <path d="M5 47C39 39 78 39 117 42C142 44 157 39 158 36C158 34.5 148 35 142 37C136 39 137 41 144 41" strokeWidth="1.3" />
        <path d="M36 49Q49 45 80 45" strokeWidth="1" />
        <path d="M144 32C139 25 126 19 128 12C129 8 136 9 141 17C142 11 148 2 153 5C158 9 151 22 144 32Z" strokeWidth="1.7" />
      </svg>
    </div>
  );
}

export function Divider() {
  return <div className="divider" aria-hidden="true"><span /><Star /><span /></div>;
}
