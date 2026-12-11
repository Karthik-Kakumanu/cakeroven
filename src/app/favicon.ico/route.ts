const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <rect width="64" height="64" rx="16" fill="#2B1D14"/>
  <path d="M14 39h36v8H14zM18 30h28v9H18zM22 21h20v9H22z" fill="#DD6B20"/>
  <path d="M32 13c2.8 0 5 2.2 5 5h-10c0-2.8 2.2-5 5-5z" fill="#F6C453"/>
</svg>`;

export function GET() {
  return new Response(favicon, {
    headers: { "Content-Type": "image/svg+xml" },
  });
}
