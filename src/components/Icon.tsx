const ICONS = {
  star: "M12 2.5l2.9 6.1 6.6.9-4.8 4.6 1.2 6.6L12 17.5l-5.900 3.200 1.200-6.600L2.500 9.500l6.600-.9z",
  check: "M4 12.5l5.500 5.500L20.500 7",
  truck: "M2 6h12v11H2zM14 10h4.500L22 13.500V17h-8zM8.500 18.500a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM19.500 18.500a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z",
  tag: "M3 3h8.500L21 12.500 12.500 21 3 11.500zM8.500 7.500a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z",
  heart: "M12 20.500C5 15.500 2.500 12 2.500 8.500a4.700 4.700 0 0 1 9.500-1.500 4.700 4.700 0 0 1 9.500 1.500c0 3.500-2.500 7-9.500 12Z",
  phone: "M5 3h4l2 5-2.500 1.800a13 13 0 0 0 5.700 5.700L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2Z",
  facebook: "M13.500 22v-8.500h2.900l.5-3.500h-3.400V7.800c0-1 .4-1.800 1.900-1.800H17V2.900A19 19 0 0 0 14.600 2.700c-2.700 0-4.600 1.600-4.600 4.600V10H7v3.500h3V22z",
  x: "M17.700 3h3.100l-6.800 7.800L22 21h-6.300l-4.900-6.400L5.200 21H2.100l7.300-8.300L2 3h6.400l4.400 5.900zm-1.100 16.200h1.700L7.500 4.700H5.700z",
  youtube: "M22.500 7.200a2.800 2.800 0 0 0-2-2C18.800 4.700 12 4.700 12 4.700s-6.800 0-8.500.5a2.800 2.800 0 0 0-2 2A29 29 0 0 0 1 12a29 29 0 0 0 .5 4.800 2.800 2.800 0 0 0 2 2c1.700.5 8.500.5 8.500.5s6.800 0 8.500-.5a2.800 2.800 0 0 0 2-2A29 29 0 0 0 23 12a29 29 0 0 0-.5-4.800ZM9.800 15.200V8.800l5.700 3.200z",
  tiktok: "M16 2h-3.400v13.700a2.700 2.700 0 1 1-2.700-2.700c.3 0 .5 0 .8.1V9.600a6.200 6.200 0 1 0 5.300 6.100V8.800A7.500 7.500 0 0 0 20.500 10.200V6.800A4.500 4.500 0 0 1 16 2Z",
};
const SOLID = new Set(["star", "facebook", "x", "youtube", "tiktok"]);
export type IconName = keyof typeof ICONS;

export function Icon({ name, className }: { name: IconName; className: string }) {
  const solid = SOLID.has(name);
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={`shrink-0 ${className}`} fill={solid ? "currentColor" : "none"} stroke={solid ? "none" : "currentColor"}
      strokeWidth={name === "check" ? 3 : 1.7} strokeLinejoin="round" strokeLinecap="round"><path d={ICONS[name]} /></svg>
  );
}
