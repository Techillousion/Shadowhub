export const isImageAvatar = (a?: string) => !!a && /^https?:\/\//.test(a);

export function AvatarView({ value, className = "" }: { value?: string; className?: string }) {
  if (isImageAvatar(value)) return <img src={value} alt="" className={"h-full w-full rounded-[inherit] object-cover " + className} />;
  return <>{value || "🌑"}</>;
}
