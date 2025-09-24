"use client";

import { useEffect, useState } from "react";
import { auth, logout, db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from "firebase/firestore";

export default function AdminPage() {
  const [user, setUser] = useState<any>(null);
  const [items, setItems] = useState<any[]>([]);
  const [newItem, setNewItem] = useState("");
  const [stock, setStock] = useState(1);

  useEffect(() => {
    const unsub = auth.onAuthStateChanged((u) => setUser(u));
    return () => unsub();
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, "items"), (snap) => {
      setItems(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  const addItem = async () => {
    if (!newItem) return;
    await addDoc(collection(db, "items"), {
      name: newItem,
      stock,
    });
    setNewItem("");
    setStock(1);
  };

  const updateStock = async (id: string, stock: number) => {
    await updateDoc(doc(db, "items", id), { stock });
  };

  const deleteItem = async (id: string) => {
    await deleteDoc(doc(db, "items", id));
  };

  if (!user) {
    return (
      <main className="min-h-screen flex items-center justify-center text-white">
        <p>กรุณาเข้าสู่ระบบก่อน</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-neutral-950 text-white font-sans">
      <header className="flex justify-between items-center px-6 py-4 border-b border-white/10 bg-black/40 backdrop-blur-md">
        <h1 className="text-xl font-bold text-pink-400">📦 Admin — จัดการสต็อก</h1>
        <button
          onClick={logout}
          className="text-sm px-3 py-1 rounded-lg border border-white/20 hover:bg-white/10 transition"
        >
          ออก
        </button>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
        {/* เพิ่มของใหม่ */}
        <section className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">เพิ่มอุปกรณ์ใหม่</h2>
          <div className="flex gap-3">
            <input
              value={newItem}
              onChange={(e) => setNewItem(e.target.value)}
              placeholder="ชื่ออุปกรณ์"
              className="flex-1 rounded-xl bg-neutral-900 border border-white/10 px-4 py-3 outline-none"
            />
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(Number(e.target.value))}
              min={1}
              className="w-24 rounded-xl bg-neutral-900 border border-white/10 px-4 py-3 outline-none"
            />
            <button
              onClick={addItem}
              className="px-4 py-2 bg-emerald-500 text-black font-semibold rounded-xl hover:opacity-90"
            >
              ➕ เพิ่ม
            </button>
          </div>
        </section>

        {/* รายการอุปกรณ์ */}
        <section className="bg-white/5 border border-white/10 rounded-2xl p-6 shadow-xl">
          <h2 className="text-lg font-semibold mb-4">รายการอุปกรณ์</h2>
          <ul className="space-y-3">
            {items.map((i) => (
              <li
                key={i.id}
                className="flex justify-between items-center bg-black/30 px-4 py-3 rounded-lg"
              >
                <span>{i.name}</span>
                <div className="flex items-center gap-3">
                  <input
                    type="number"
                    value={i.stock ?? 0}
                    onChange={(e) => updateStock(i.id, Number(e.target.value))}
                    className="w-20 rounded bg-neutral-900 border border-white/10 px-2 py-1"
                  />
                  <button
                    onClick={() => deleteItem(i.id)}
                    className="px-2 py-1 text-xs rounded bg-red-500 text-black hover:opacity-90"
                  >
                    ลบ
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}
