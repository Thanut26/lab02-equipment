// หน้าจอ: DOM และ event (CP5–CP6)
// main.ts ไม่มีกฎของระบบเอง ทุกปุ่มเรียกฟังก์ชันใน borrowRules.ts
// ลำดับทุกครั้ง: event → กฎ → saveItems → render
import type { Equipment } from "../types";
import { loadItems, saveItems } from "../data/store";
import {
  MAX_BORROW,
  listAvailable,
  borrowItem,
  returnItem,
  addItem,
  removeItem,
} from "../domain/borrowRules";

// ผู้ยืมของแอปนี้
const USER_ID = "ก้อง";

// ---------- หา element ----------
const list = document.querySelector("#equipment-list");
const summary = document.querySelector("#summary");
const message = document.querySelector("#message");
const form = document.querySelector("#add-form");
const nameInput = document.querySelector("#new-name");
const searchInput = document.querySelector("#search");

if (!(list instanceof HTMLUListElement)) throw new Error('ไม่พบ <ul id="equipment-list">');
if (!(summary instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="summary">');
if (!(message instanceof HTMLParagraphElement)) throw new Error('ไม่พบ <p id="message">');
if (!(form instanceof HTMLFormElement)) throw new Error('ไม่พบ <form id="add-form">');
if (!(nameInput instanceof HTMLInputElement)) throw new Error('ไม่พบ <input id="new-name">');

// ---------- state ----------
let items: Equipment[] = loadItems();

// ---------- แสดงข้อความ ----------
const showMessage = (text: string, kind: "error" | "info" = "error"): void => {
  message.textContent = text;
  message.dataset.kind = kind;
  message.hidden = text === "";
};

// ---------- CP5 render ----------
const render = (current: readonly Equipment[]): void => {
  const availableCount = listAvailable(items).length;
  const myCount = items.filter((item) => item.borrowedBy === USER_ID).length;
  summary.textContent = `มีอุปกรณ์ ${items.length} รายการ · ว่าง ${availableCount} · ${USER_ID}ยืมอยู่ ${myCount}/${MAX_BORROW} ชิ้น`;

  list.replaceChildren();

  for (const item of current) {
    const li = document.createElement("li");

    const label = document.createElement("span");
    const statusText =
      item.status === "available" ? "ว่าง" : `${item.borrowedBy ?? "ไม่ระบุ"}ยืม`;
    label.textContent = `${item.name} · ${statusText}`;

    const toggleBtn = document.createElement("button");
    toggleBtn.type = "button";
    toggleBtn.dataset.id = String(item.id);
    if (item.status === "available") {
      toggleBtn.dataset.action = "borrow";
      toggleBtn.textContent = "ยืม";
    } else {
      toggleBtn.dataset.action = "return";
      toggleBtn.textContent = "คืน";
    }

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.dataset.id = String(item.id);
    removeBtn.dataset.action = "remove";
    removeBtn.textContent = "ลบ";

    li.append(label, toggleBtn, removeBtn);
    list.append(li);
  }
};

// กรองรายการตามช่องค้นหาแล้วส่งไป render
const renderFiltered = (): void => {
  const keyword =
    searchInput instanceof HTMLInputElement
      ? searchInput.value.trim().toLowerCase()
      : "";
  const shown =
    keyword === ""
      ? items
      : items.filter((item) => item.name.toLowerCase().includes(keyword));
  render(shown);
};

// ---------- CP6 event ----------
if (searchInput instanceof HTMLInputElement) {
  searchInput.addEventListener("input", () => {
    renderFiltered();
  });
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    items = addItem(items, nameInput.value);
    saveItems(items);
    renderFiltered();
    nameInput.value = "";
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

list.addEventListener("click", (event) => {
  const button = event.target;
  if (!(button instanceof HTMLButtonElement)) return;

  const id = Number(button.dataset.id);
  const action = button.dataset.action;

  try {
    if (action === "borrow") {
      items = borrowItem(items, id, USER_ID);
    } else if (action === "return") {
      items = returnItem(items, id);
    } else if (action === "remove") {
      items = removeItem(items, id);
    } else {
      return;
    }

    saveItems(items);
    renderFiltered();
    showMessage("");
  } catch (err) {
    showMessage(err instanceof Error ? err.message : "เกิดข้อผิดพลาด");
  }
});

renderFiltered();
showMessage(`ยืมในชื่อ ${USER_ID}`, "info");