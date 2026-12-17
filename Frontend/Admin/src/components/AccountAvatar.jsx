export default function AccountAvatar({ user }) {
  const accountName = user.fullName?.trim() || user.email || "";
  const words = accountName.split(/\s+/);
  const initials = (words.length > 1
    ? words.slice(0, 2).map((word) => Array.from(word)[0]).join("")
    : Array.from(accountName.split("@")[0]).slice(0, 2).join("")
  ).toLocaleUpperCase("vi-VN");

  return (
    <span role="img" aria-label={`Tài khoản ${accountName}`}
      className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">
      {initials}
    </span>
  );
}
