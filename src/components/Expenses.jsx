import React, { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { ArrowDownRight, Download, Plus, X, Trash2 } from "lucide-react";
import { useAppContext } from "../context/context";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

const Expenses = () => {
  const { internalActiveSection } = useAppContext();
  const [expenses, setExpenses] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    icon: "",
    category: "",
    amount: "",
    date: "",
  });

  // ✅ Fetch all expenses
  const fetchExpenses = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/expense/get-expense`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Expenses Data:", res.data); // Debugging ke liye
      setExpenses(res.data.expenses || res.data || []);
    } catch (error) {
      console.error("Expense Fetch Error:", error);
      toast.error("Failed to fetch expense data");
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);

  // ✅ Add Expense
  const handleAddExpense = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/expense/add-expense`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Expense added successfully!");
      setFormData({ icon: "", category: "", amount: "", date: "" });
      setShowModal(false);
      fetchExpenses();
    } catch (error) {
      console.error("Add Expense Error:", error);
      toast.error(error.response?.data?.message || "Failed to add expense");
    }
  };

  // ✅ Delete Expense
  const handleDeleteExpense = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/expense/delete-expense/${deleteId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Expense deleted successfully!");
      setDeleteId(null);
      fetchExpenses();
    } catch (error) {
      console.error("Delete Error:", error);
      toast.error("Failed to delete expense");
    }
  };

  // ✅ Download Excel
  const handleDownload = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/expense/download-excel`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "expenses.xlsx");
      document.body.appendChild(link);
      link.click();
      toast.success("Excel downloaded successfully!");
    } catch (error) {
      console.error("Download Error:", error);
      toast.error("Failed to download Excel file");
    }
  };

  const chartData = expenses.map((exp) => ({
    date: new Date(exp.date).toLocaleDateString(),
    amount: exp.amount,
  }));

  return (
    <section
      className={`mb-20 flex-col ${
        internalActiveSection === "Expenses" ? "flex" : "hidden"
      }`}
    >
      {/* ===== Chart Section ===== */}
      <div className="w-full bg-gray-50 p-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-1">
                Expense Overview
              </h1>
              <p className="text-sm text-gray-500">
                Track your spending trends over time.
              </p>
            </div>
            <button
              onClick={() => setShowModal(true)}
              className="flex items-center cursor-pointer gap-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors font-medium text-sm"
            >
              <Plus size={16} />
              Add Expense
            </button>
          </div>

          {expenses.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <XAxis
                  dataKey="date"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#9ca3af", fontSize: 12 }}
                />
                <Tooltip />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#6366f1"
                  strokeWidth={2.5}
                  fill="url(#colorAmount)"
                />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="text-center py-10">
              <p className="text-gray-500">No expense data available for chart</p>
            </div>
          )}
        </div>
      </div>

      {/* ===== Expense List Section ===== */}
      <div className="flex-1 bg-white rounded-2xl m-8 p-5 shadow hover:shadow-md transition">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">All Expenses</h3>
          <div className="flex gap-2">
            <button
              onClick={handleDownload}
              className="text-sm text-gray-600 border border-gray-400 cursor-pointer px-2 rounded-md hover:border-purple-600 hover:text-purple-600 flex items-center transition-colors gap-1"
            >
              Download <Download size={16} />
            </button>
          </div>
        </div>
        
        {/* ✅ grid layout: 1 column mobile, 2 columns large */}
        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {expenses.length > 0 ? (
            expenses.map((exp) => (
              <li
                key={exp._id}
                className="flex justify-between items-center hover:bg-gray-50 rounded-lg p-4 transition border border-gray-100"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{exp.icon || "💸"}</span>
                  <div>
                    <p className="font-medium text-gray-800">{exp.category}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(exp.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-red-500 bg-red-100 rounded-lg px-2 font-medium flex items-center gap-1">
                    -${exp.amount?.toLocaleString() || '0'} <ArrowDownRight size={14} />
                  </p>
                  <button
                    onClick={() => setDeleteId(exp._id)}
                    className="text-red-500 hover:bg-red-100 rounded-md p-1 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))
          ) : (
            <div className="col-span-2 text-center py-8">
              <p className="text-gray-500">No expenses found</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-2 text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                Add your first expense
              </button>
            </div>
          )}
        </ul>
      </div>

      {/* ===== Add Expense Modal ===== */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex justify-center items-center bg-black/50 z-50"
          >
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="bg-white rounded-xl p-6 w-[90%] max-w-md shadow-lg relative"
            >
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-3 right-3 text-gray-500 hover:text-gray-700"
              >
                <X size={20} />
              </button>
              <h2 className="text-xl font-semibold mb-4 text-gray-800">
                Add New Expense
              </h2>
              <form onSubmit={handleAddExpense} className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Icon (optional)
                  </label>
                  <input
                    type="text"
                    value={formData.icon}
                    onChange={(e) =>
                      setFormData({ ...formData, icon: e.target.value })
                    }
                    placeholder="💸"
                    className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-purple-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Category *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    placeholder="Food, Rent, etc."
                    className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-purple-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Amount *
                  </label>
                  <input
                    type="number"
                    required
                    min="0"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    placeholder="Enter amount"
                    className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-purple-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-purple-400 outline-none"
                  />
                </div>

                <div className="flex justify-end gap-3 mt-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors"
                  >
                    Save
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}

        {/* ===== Delete Confirmation Modal ===== */}
        {deleteId && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 flex justify-center items-center bg-black/50 z-50"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.8 }}
              className="bg-white rounded-xl p-6 w-[90%] max-w-sm shadow-lg text-center"
            >
              <h3 className="text-lg font-semibold mb-3">
                Confirm Delete Expense?
              </h3>
              <p className="text-sm text-gray-600 mb-5">
                This action cannot be undone.
              </p>
              <div className="flex justify-center gap-3">
                <button
                  onClick={() => setDeleteId(null)}
                  className="px-4 py-2 rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteExpense}
                  className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

export default Expenses;