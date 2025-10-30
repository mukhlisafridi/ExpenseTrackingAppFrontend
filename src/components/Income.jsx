import React, { useEffect, useState } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { useAppContext } from "../context/context";
import { ArrowUpRight, Download, Plus, X, Trash2 } from "lucide-react";
import axios from "axios";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";

const Income = () => {
  const { internalActiveSection } = useAppContext();
  const [incomes, setIncomes] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [formData, setFormData] = useState({
    icon: "",
    source: "",
    amount: "",
    date: "",
  });

  // ✅ Fetch all income
  const fetchIncomes = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/income/get-income`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      console.log("Income Data:", res.data); // Debugging ke liye
      setIncomes(res.data.incomes || res.data || []);
    } catch (error) {
      console.error("Income Fetch Error:", error);
      toast.error("Failed to fetch income data");
    }
  };

  useEffect(() => {
    fetchIncomes();
  }, []);

  // ✅ Add new income
  const handleAddIncome = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      await axios.post(
        `${import.meta.env.VITE_BACKEND_URL}/income/add-income`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Income added successfully!");
      setFormData({ icon: "", source: "", amount: "", date: "" });
      setShowModal(false);
      fetchIncomes();
    } catch (error) {
      console.error("Add Income Error:", error);
      toast.error(error.response?.data?.message || "Failed to add income");
    }
  };

  // ✅ Delete income
  const handleDeleteIncome = async () => {
    try {
      const token = localStorage.getItem("token");
      await axios.delete(
        `${import.meta.env.VITE_BACKEND_URL}/income/delete-income/${deleteId}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success("Income deleted successfully!");
      setDeleteId(null);
      fetchIncomes();
    } catch (error) {
      console.error("Delete Error:", error);
      toast.error("Failed to delete income");
    }
  };

  // ✅ Download Excel
  const handleDownload = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        `${import.meta.env.VITE_BACKEND_URL}/income/download-excel`,
        {
          headers: { Authorization: `Bearer ${token}` },
          responseType: "blob",
        }
      );
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "income_details.xlsx");
      document.body.appendChild(link);
      link.click();
      toast.success("Excel file downloaded successfully!");
    } catch (error) {
      console.error("Download Error:", error);
      toast.error("Failed to download Excel file");
    }
  };

  const chartData = incomes.map((inc) => ({
    name: inc.source || "Income",
    Amount: inc.amount,
  }));

  return (
    <section
      className={`mb-20 flex-col ${
        internalActiveSection === "Income" ? "flex" : "hidden"
      }`}
    >
      {/* ===== Income Overview Chart ===== */}
      <div className="bg-white shadow-md overflow-hidden rounded-2xl m-8 p-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="font-semibold text-2xl text-gray-900">Income Overview</h1>
            <p className="text-gray-500 text-sm">
              Track your earnings and analyze your income trends.
            </p>
          </div>
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center cursor-pointer gap-2 px-4 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100 transition-colors font-medium text-sm"
          >
            <Plus size={16} />
            Add Income
          </button>
        </div>

        {incomes.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={chartData}>
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <YAxis 
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <Tooltip />
              <Bar dataKey="Amount" fill="#8884d8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-10">
            <p className="text-gray-500">No income data available for chart</p>
          </div>
        )}
      </div>

      {/* ===== Income List ===== */}
      <div className="flex-1 bg-white rounded-2xl m-8 p-5 shadow hover:shadow-md transition">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-lg">Income Sources</h3>
          <button
            onClick={handleDownload}
            className="text-sm text-gray-600 border border-gray-400 cursor-pointer px-2 rounded-md hover:border-purple-600 hover:text-purple-600 flex items-center transition-colors gap-1"
          >
            Download <Download size={16} />
          </button>
        </div>

        <ul className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {incomes.length > 0 ? (
            incomes.map((t) => (
              <li
                key={t._id}
                className="flex justify-between items-center hover:bg-gray-50 rounded-lg p-4 transition border border-gray-100"
              >
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{t.icon || "💰"}</span>
                  <div>
                    <p className="font-medium text-gray-800">{t.source}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(t.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <p className="text-green-600 bg-green-100 rounded-lg px-2 font-medium flex items-center gap-1">
                    +${t.amount?.toLocaleString() || '0'} <ArrowUpRight size={14} />
                  </p>
                  <button
                    onClick={() => setDeleteId(t._id)}
                    className="text-red-500 hover:bg-red-100 rounded-md p-1 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))
          ) : (
            <div className="col-span-2 text-center py-8">
              <p className="text-gray-500">No income records found</p>
              <button
                onClick={() => setShowModal(true)}
                className="mt-2 text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                Add your first income
              </button>
            </div>
          )}
        </ul>
      </div>

      {/* ===== Add Income Modal ===== */}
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
                Add New Income
              </h2>
              <form onSubmit={handleAddIncome} className="space-y-4">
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
                    placeholder="💰"
                    className="w-full border px-3 py-2 rounded-md focus:ring-2 focus:ring-purple-400 outline-none"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    Source *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.source}
                    onChange={(e) =>
                      setFormData({ ...formData, source: e.target.value })
                    }
                    placeholder="Salary, Freelance, etc."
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
                Confirm Delete Income?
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
                  onClick={handleDeleteIncome}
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

export default Income;