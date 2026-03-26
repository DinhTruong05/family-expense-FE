import { useEffect, useState } from "react";
import { transactionApi } from "../api/transactionApi";
import { categoryApi } from "../api/categoryApi";

export default function TransactionPage() {
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    amount: "",
    note: "",
    type: "EXPENSE",
    transactionDate: "",
    categoryId: "",
  });

  const loadData = async () => {
    try {
      const [transData, cateData] = await Promise.all([
        transactionApi.getAll(),
        categoryApi.getAll(),
      ]);
      setTransactions(transData);
      setCategories(cateData);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await transactionApi.create({
        ...form,
        amount: Number(form.amount),
        categoryId: Number(form.categoryId),
      });
      setForm({
        amount: "",
        note: "",
        type: "EXPENSE",
        transactionDate: "",
        categoryId: "",
      });
      loadData();
    } catch (error) {
      console.error(error);
      alert("Tạo giao dịch thất bại");
    }
  };

  const handleDelete = async (id) => {
    try {
      await transactionApi.delete(id);
      setTransactions((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      console.error(error);
      alert("Xóa thất bại");
    }
  };

  const filteredCategories = categories.filter((c) => c.type === form.type);

  return (
    <div>
      <h2>Quản lý thu chi</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="number"
          placeholder="Số tiền"
          value={form.amount}
          onChange={(e) => setForm({ ...form, amount: e.target.value })}
        />

        <input
          type="text"
          placeholder="Ghi chú"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
        />

        <select
          value={form.type}
          onChange={(e) =>
            setForm({ ...form, type: e.target.value, categoryId: "" })
          }
        >
          <option value="EXPENSE">Chi</option>
          <option value="INCOME">Thu</option>
        </select>

        <input
          type="date"
          value={form.transactionDate}
          onChange={(e) => setForm({ ...form, transactionDate: e.target.value })}
        />

        <select
          value={form.categoryId}
          onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
        >
          <option value="">-- Chọn category --</option>
          {filteredCategories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <button type="submit">Thêm giao dịch</button>
      </form>

      <hr />

      {transactions.map((item) => (
        <div key={item.id}>
          <b>{item.categoryName}</b> - {item.amount} - {item.type} - {item.transactionDate}
          <button onClick={() => handleDelete(item.id)}>Xóa</button>
        </div>
      ))}
    </div>
  );
}