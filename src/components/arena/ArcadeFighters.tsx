/** Pixel combat artwork uses the same semantic palette as the lobby. */
export function ArcadeFighters() {
  return (
    <svg viewBox="0 0 230 100" aria-hidden="true" className="hidden h-24 w-56 shrink-0 sm:block" shapeRendering="crispEdges">
      <path d="M8 83h205M31 90h40m66 0h53" stroke="currentColor" strokeOpacity=".15" strokeWidth="3" />
      <g className="arcade-fighter text-arena-cyan">
        <path d="M28 25h34v38H28zM22 35h6v19h-6zM62 38h18v9H62zM31 63h10v14H31zM51 63h10v14H51z" fill="currentColor" />
        <path d="M45 35h7v8h-7zM55 35h7v8h-7z" className="fill-arena-paper" />
        <path d="M48 38h4v5h-4zM58 38h4v5h-4zM73 37h22v8H73z" className="fill-arena-ink" />
      </g>
      <g className="arcade-fighter text-arena-coral">
        <path d="M101 13h36v39h-36zM95 23h6v20h-6zM137 28h11v14h-11zM105 52h10v16h-10zM126 52h10v16h-10z" fill="currentColor" />
        <path d="M117 23h7v8h-7zM128 23h7v8h-7z" className="fill-arena-paper" />
        <path d="M120 26h4v5h-4zM131 26h4v5h-4zM147 5h5v29h-5zM140 33h19v5h-19z" className="fill-arena-ink" />
      </g>
      <g className="arcade-fighter text-primary">
        <path d="M170 35h34v37h-34zM164 45h6v18h-6zM174 72h9v12h-9zM193 72h9v12h-9z" fill="currentColor" />
        <path d="M172 44h7v8h-7zM182 44h7v8h-7z" className="fill-arena-paper" />
        <path d="M172 47h4v5h-4zM182 47h4v5h-4zM149 56h25v8h-25z" className="fill-arena-ink" />
      </g>
      <path d="M12 15v10m-5-5h10m191-4v10m-5-5h10M81 64v8m-4-4h8" stroke="currentColor" strokeWidth="3" />
    </svg>
  );
}