import { statusLabels, statusStyles } from "../../data/contactsData";

function ContactList({
  contacts,
  selectedId,
  onSelect,
  search,
  onSearch,
  status,
  onStatus,
}) {
  const box = "rounded-lg border border-slate-200 bg-slate-50 px-3 py-2";

  return (
    <section className="h-fit overflow-hidden rounded-xl border border-slate-200 bg-white">
      <div className="flex gap-3 p-5">
        <input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Tìm người gửi hoặc nội dung..."
          className={`${box} min-w-0 flex-1`}
        />
        <select
          value={status}
          onChange={(e) => onStatus(e.target.value)}
          className={box}
        >
          <option value="all">Tất cả trạng thái</option>
          {Object.entries(statusLabels).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </div>
      <div className="divide-y divide-slate-200 border-t border-slate-200">
        {contacts.map((c) => (
          <button
            key={c.id}
            onClick={() => onSelect(c.id)}
            className={`flex w-full items-start justify-between gap-3 p-5 text-left ${c.id === selectedId ? "bg-emerald-50" : "hover:bg-slate-50"}`}
          >
            <div>
              <p className={c.status === "new" ? "font-semibold" : ""}>
                {c.name} — {c.subject}
              </p>
              <p className="mt-1 text-slate-500">
                {c.email} · {c.phone} · {c.receivedAt}
              </p>
            </div>
            <span
              className={`whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${statusStyles[c.status]}`}
            >
              {statusLabels[c.status]}
            </span>
          </button>
        ))}
      </div>
      {!contacts.length && (
        <p className="p-8 text-center text-slate-500">
          Không có yêu cầu phù hợp.
        </p>
      )}
    </section>
  );
}

export default ContactList;
