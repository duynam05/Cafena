import { useState } from "react";
import ContactList from "../components/contacts/ContactList";
import ContactDetail from "../components/contacts/ContactDetail";
import {
  initialContacts,
  currentUser,
  statusLabels,
  timeNow,
} from "../data/contactsData";

function Contacts() {
  const [contacts, setContacts] = useState(initialContacts);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [selectedId, setSelectedId] = useState(initialContacts[0].id);

  // TÌM KIẾM VÀ LỌC
  const keyword = search.trim().toLowerCase();
  const filtered = contacts.filter(
    (c) =>
      `${c.name} ${c.subject} ${c.email} ${c.phone} ${c.message}`
        .toLowerCase()
        .includes(keyword) &&
      (status === "all" || c.status === status),
  );
  const selected = contacts.find((c) => c.id === selectedId);

  // CẬP NHẬT VÀ GHI LỊCH SỬ XỬ LÝ
  const save = (draft) => {
    const logs = [];
    if (draft.assignee !== selected.assignee) {
      logs.push(
        draft.assignee
          ? `${currentUser} phân công cho ${draft.assignee}`
          : `${currentUser} bỏ phân công`,
      );
    }
    if (draft.status !== selected.status)
      logs.push(
        `${currentUser} chuyển trạng thái sang "${statusLabels[draft.status]}"`,
      );
    if (draft.note !== selected.note)
      logs.push(`${currentUser} cập nhật ghi chú nội bộ`);

    const history = [
      ...selected.history,
      ...logs.map((text) => ({ time: timeNow(), text })),
    ];
    setContacts(
      contacts.map((c) =>
        c.id === selected.id ? { ...c, ...draft, history } : c,
      ),
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-semibold text-slate-500">
          NỘI DUNG & DỊCH VỤ
        </p>
        <h1 className="text-2xl font-bold">Yêu cầu liên hệ</h1>
      </div>

      <div className="grid gap-5 xl:grid-cols-[1fr_380px]">
        <ContactList
          contacts={filtered}
          selectedId={selectedId}
          onSelect={setSelectedId}
          search={search}
          onSearch={setSearch}
          status={status}
          onStatus={setStatus}
        />
        <ContactDetail key={selected.id} contact={selected} onSave={save} />
      </div>
    </div>
  );
}

export default Contacts;
