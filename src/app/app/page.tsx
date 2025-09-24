"use client";

import { useEffect, useState } from "react";
import TargetCursor from "@/components/TargetCursor";
import StarBorder from "@/components/StarBorder";
import { auth, logout, db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  onSnapshot,
  updateDoc,
  doc,
  increment,
} from "firebase/firestore";

export default function UserPage() {
  const [user, setUser] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [borrows, setBorrows] = useState<any[]>([]);
  const [selectedItem, setSelectedItem] = useState("");
  const [qty, setQty] = useState(1);
  const [due, setDue] = useState("");

  // auth state
  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => setUser(u));
    return () => unsub();
  }, []);

  // listen items
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "items"), (snap) => {
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // listen borrows
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "borrows"), (snap) => {
      setBorrows(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const handleBorrow = async () => {
    if (!user) return alert("กรุณาเข้าสู่ระบบก่อน");
    if (!selectedItem || qty < 1 || !due) return alert("กรอกข้อมูลให้ครบ");

    const item = items.find((i) => i.id === selectedItem);
    if (!item || item.stock < qty) return alert("สต็อกไม่พอ");

    await addDoc(collection(db, "borrows"), {
      itemId: item.id,
      itemName: item.name,
      qty,
      borrowerUid: user.uid,
      borrowerName: user.displayName,
      due,
      status: "BORROWED",
    });

    await updateDoc(doc(db, "items", item.id), {
      stock: increment(-qty),
    });

    setQty(1);
    setDue("");
  };

  const handleReturn = async (borrow: any) => {
    await updateDoc(doc(db, "borrows", borrow.id), {
      status: "RETURNED",
    });

    await updateDoc(doc(db, "items", borrow.itemId), {
      stock: increment(borrow.qty),
    });
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white font-sans">
  <TargetCursor spinDuration={2} hideDefaultCursor={true} />

  {/* Header */}
  <header className="flex flex-col sm:flex-row sm:justify-between sm:items-center px-4 sm:px-6 py-4 border-b border-white/10 bg-black/40 backdrop-blur-md gap-2">
    <h1 className="text-lg sm:text-xl font-bold flex items-center gap-2">
      <span className="text-pink-400">🎒 EduLend</span>
      <span className="opacity-70 font-normal">ระบบยืมของ</span>
    </h1>
    {user && (
      <div className="flex items-center gap-3">
        <span className="text-sm opacity-80 truncate max-w-[120px] sm:max-w-none">
          {user.displayName}
        </span>
        <button
          onClick={logout}
          className="cursor-target text-sm px-3 py-1 rounded-lg border border-white/20 hover:bg-white/10 transition"
        >
          ออก
        </button>
      </div>
    )}
  </header>

  <div className="mx-auto max-w-6xl px-4 sm:px-6 py-6 grid gap-6 lg:grid-cols-3">
    {/* Borrow form */}
    <section className="lg:col-span-2 bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl">
      <h2 className="text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
        <span className="text-emerald-400">📄</span> ทำรายการยืม
      </h2>

      <div className="grid gap-3 sm:gap-4">
        <select
          className="cursor-target w-full rounded-xl bg-neutral-900 border border-white/10 px-3 sm:px-4 py-2 sm:py-3 text-sm sm:text-base outline-none focus:ring-2 focus:ring-emerald-400"
          value={selectedItem}
          onChange={(e) => setSelectedItem(e.target.value)}
        >
          <option value="">— เลือกอุปกรณ์ —</option>
          {items.map((i) => (
            <option key={i.id} value={i.id}>
              {i.name} (คงเหลือ {i.stock})
            </option>
          ))}
        </select>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
          <input
            type="number"
            min={1}
            value={qty}
            onChange={(e) => setQty(Number(e.target.value))}
            className="cursor-target w-full rounded-xl bg-neutral-900 border border-white/10 px-3 sm:px-4 py-2 sm:py-3 outline-none focus:ring-2 focus:ring-emerald-400 text-sm sm:text-base"
          />
          <input
            type="date"
            value={due}
            onChange={(e) => setDue(e.target.value)}
            className="cursor-target w-full rounded-xl bg-neutral-900 border border-white/10 px-3 sm:px-4 py-2 sm:py-3 outline-none focus:ring-2 focus:ring-emerald-400 text-sm sm:text-base"
          />
        </div>

        <StarBorder>
          <button
            onClick={handleBorrow}
            className="cursor-target w-full rounded-xl font-semibold py-2 sm:py-3 text-sm sm:text-base"
          >
            ➕ ยืมของ
          </button>
        </StarBorder>
      </div>
    </section>

    {/* Items */}
    <section className="bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl">
      <h2 className="text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
        <span className="text-amber-400">📦</span> รายการอุปกรณ์
      </h2>
      <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base">
        {items.map((i) => (
          <li
            key={i.id}
            className="flex justify-between items-center bg-black/30 px-3 sm:px-4 py-2 sm:py-3 rounded-lg hover:bg-black/50 transition"
          >
            <span>
              {i.name}{" "}
              <span className="text-xs sm:text-sm opacity-60">({i.stock})</span>
            </span>
          </li>
        ))}
      </ul>
    </section>

    {/* Borrows */}
    <section className="lg:col-span-3 bg-white/5 border border-white/10 rounded-2xl p-4 sm:p-6 shadow-xl">
      <h2 className="text-base sm:text-lg font-semibold mb-4 flex items-center gap-2">
        <span className="text-pink-400">🧾</span> รายการยืม
      </h2>
      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm border-collapse">
          <thead>
            <tr className="text-left border-b border-white/10 text-gray-300">
              <th className="py-2 px-2">ผู้ยืม</th>
              <th className="py-2 px-2">อุปกรณ์</th>
              <th className="py-2 px-2">จำนวน</th>
              <th className="py-2 px-2">คืน</th>
              <th className="py-2 px-2">สถานะ</th>
              <th className="py-2 px-2 text-right">จัดการ</th>
            </tr>
          </thead>
          <tbody>
            {borrows.map((b) => (
              <tr
                key={b.id}
                className="border-b border-white/10 hover:bg-black/40 transition"
              >
                <td className="py-2 px-2">{b.borrowerName}</td>
                <td className="py-2 px-2">{b.itemName}</td>
                <td className="py-2 px-2">{b.qty}</td>
                <td className="py-2 px-2">{b.due}</td>
                <td className="py-2 px-2">
                  <span
                    className={`px-2 py-0.5 rounded text-xs sm:text-xs font-medium ${
                      b.status === "BORROWED"
                        ? "bg-amber-400 text-black"
                        : "bg-emerald-400 text-black"
                    }`}
                  >
                    {b.status === "BORROWED" ? "ยืมอยู่" : "คืนแล้ว"}
                  </span>
                </td>
                <td className="py-2 px-2 text-right">
                  {b.status === "BORROWED" && (
                    <StarBorder>
                      <button className="cursor-target px-2 sm:px-3 py-1 text-xs sm:text-sm rounded font-medium">
                        คืน
                      </button>
                    </StarBorder>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  </div>
</main>
  );
}
