import React, { useEffect, useState } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip,
  Legend,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
  Bar,
} from "recharts";
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  HandCoins, 
  WalletMinimal, 
  CreditCard 
} from "lucide-react";
import { useAppContext } from "../context/context";
import toast from "react-hot-toast";

const Dashboard = ({ showPage }) => {
  const { internalActiveSection } = useAppContext();

  const [dashboard, setDashboard] = useState({
    totalBalance: 0,
    totalIncome: 0,
    totalExpenses: 0,
    last30DaysExpenses: { total: 0, transactions: [] },
    last60DaysIncome: { total: 0, transactions: [] },
    recentTransactions: [],
  });

  const [loading, setLoading] = useState(true);

  // ✅ Real-time data fetch
  const fetchDashboardData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(`${import.meta.env.VITE_BACKEND_URL}/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      console.log("Dashboard API Response:", res.data); // Debugging ke liye
      
      // Backend response ko properly set karo
      setDashboard({
        totalBalance: res.data.totalBalance || 0,
        totalIncome: res.data.totalIncome || 0,
        totalExpenses: res.data.totalExpenses || 0,
        last30DaysExpenses: {
          total: res.data.last30DaysExpenses?.total || 0,
          transactions: res.data.last30DaysExpenses?.transactions || []
        },
        last60DaysIncome: {
          total: res.data.last60DaysIncome?.total || 0,
          transactions: res.data.last60DaysIncome?.transactions || []
        },
        recentTransactions: res.data.recentTransactions || []
      });
      
    } catch (error) {
      console.error("Dashboard Fetch Error:", error);
      toast.error("Dashboard data fetch nahi ho saka");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Har 5 second baad auto update
  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Chart Data Preparation with fallbacks
  const financialOverviewData = [
    { 
      name: "Total Balance", 
      value: dashboard.totalBalance || 0, 
      color: "#6B46C1" 
    },
    { 
      name: "Total Expenses", 
      value: dashboard.totalExpenses || 0, 
      color: "#EF4444" 
    },
    { 
      name: "Total Income", 
      value: dashboard.totalIncome || 0, 
      color: "#F97316" 
    },
  ];

  const last30DaysExpensesData = (dashboard.last30DaysExpenses?.transactions || []).map((t) => ({
    name: t.title || t.category || t.source || "Expense",
    Amount: t.amount || 0,
  }));

  const last60DaysIncomeData = (dashboard.last60DaysIncome?.transactions || []).map((t) => ({
    name: t.title || t.category || t.source || "Income",
    value: t.amount || 0,
    color: "#6B46C1",
  }));

  const recentTransactions = dashboard.recentTransactions || [];

  // Loading state
  if (loading) {
    return (
      <div className={`w-full min-h-screen flex items-center justify-center bg-gray-50 ${internalActiveSection === "Dashboard" ? "block" : "hidden"}`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`w-full min-h-screen flex flex-col bg-gray-50 ${internalActiveSection === "Dashboard" ? "block" : "hidden"}`}>
      <div className="flex-1 flex flex-col">
        <main className="p-6 max-sm:px-2 flex flex-col gap-6">
          
          {/* ====== TOP STATS CARDS ====== */}
          <div className="flex flex-wrap gap-4">
            <div className="flex-1 min-w-[250px] bg-white rounded-2xl p-5 shadow hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-purple-600 text-white rounded-xl">
                  <CreditCard />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Total Balance</p>
                  <h2 className="text-xl font-semibold">${dashboard.totalBalance?.toLocaleString() || '0'}</h2>
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-[250px] bg-white rounded-2xl p-5 shadow hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-orange-500 text-white rounded-xl">
                  <WalletMinimal />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Total Income</p>
                  <h2 className="text-xl font-semibold">${dashboard.totalIncome?.toLocaleString() || '0'}</h2>
                </div>
              </div>
            </div>

            <div className="flex-1 min-w-[250px] bg-white rounded-2xl p-5 shadow hover:shadow-md transition">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-red-500 text-white rounded-xl">
                  <HandCoins />
                </div>
                <div>
                  <p className="text-gray-500 text-sm">Total Expenses</p>
                  <h2 className="text-xl font-semibold">${dashboard.totalExpenses?.toLocaleString() || '0'}</h2>
                </div>
              </div>
            </div>
          </div>

          {/* ====== RECENT TRANSACTIONS & FINANCIAL OVERVIEW ====== */}
          <div className="flex flex-col lg:flex-row gap-6">
            
            {/* Recent Transactions */}
            <div className="flex-1 bg-white rounded-2xl p-5 shadow hover:shadow-md transition">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">Recent Transactions</h3>
                <button className="text-sm text-gray-600 hover:text-purple-600 flex items-center gap-1">
                  See All <ArrowUpRight size={16} />
                </button>
              </div>
              <ul className="space-y-4">
                {recentTransactions.length > 0 ? (
                  recentTransactions.map((t, i) => (
                    <li
                      key={i}
                      className="flex justify-between items-center hover:bg-gray-50 rounded-lg p-2 transition border border-gray-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">
                          {t.type === "income" ? "💰" : "💸"}
                        </span>
                        <div>
                          <p className="font-medium text-gray-800">
                            {t.title || t.category || t.source || "Transaction"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {t.date ? new Date(t.date).toLocaleDateString() : 'No date'}
                          </p>
                        </div>
                      </div>
                      <div>
                        {t.type === "income" ? (
                          <p className="text-green-600 bg-green-100 rounded-lg px-2 font-medium flex items-center gap-1">
                            +${t.amount?.toLocaleString() || '0'} <ArrowUpRight size={14} />
                          </p>
                        ) : (
                          <p className="text-red-500 bg-red-100 rounded-lg px-2 font-medium flex items-center gap-1">
                            -${t.amount?.toLocaleString() || '0'} <ArrowDownRight size={14} />
                          </p>
                        )}
                      </div>
                    </li>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 text-sm">Koi recent transactions nahi hai</p>
                  </div>
                )}
              </ul>
            </div>

            {/* Financial Overview Pie Chart */}
            <div className="flex-1 bg-white rounded-2xl p-5 shadow hover:shadow-md transition flex flex-col items-center justify-center">
              <h1 className="font-semibold text-lg mb-4">Financial Overview</h1>
              {financialOverviewData.some(item => item.value > 0) ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={financialOverviewData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {financialOverviewData.map((v, i) => (
                        <Cell key={i} fill={v.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-10">
                  <p className="text-gray-500">No financial data available</p>
                </div>
              )}
              <p className="text-center mt-2 text-gray-600 font-medium">
                Total Balance: <span className="text-black">${dashboard.totalBalance?.toLocaleString() || '0'}</span>
              </p>
            </div>
          </div>

          {/* ====== EXPENSES SECTION ====== */}
          <div className="flex flex-col lg:flex-row gap-6">
            
            {/* Expenses List */}
            <div className="flex-1 bg-white rounded-2xl p-5 shadow hover:shadow-md transition">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">Recent Expenses</h3>
                <button className="text-sm text-gray-600 hover:text-purple-600 flex items-center gap-1">
                  See All <ArrowUpRight size={16} />
                </button>
              </div>
              <ul className="space-y-4">
                {dashboard.last30DaysExpenses?.transactions?.length > 0 ? (
                  dashboard.last30DaysExpenses.transactions.slice(0, 5).map((t, i) => (
                    <li
                      key={i}
                      className="flex justify-between items-center hover:bg-gray-50 rounded-lg p-2 transition border border-gray-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">💸</span>
                        <div>
                          <p className="font-medium text-gray-800">
                            {t.title || t.category || t.source || "Expense"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {t.date ? new Date(t.date).toLocaleDateString() : 'No date'}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-red-500 bg-red-100 rounded-lg px-2 font-medium flex items-center gap-1">
                          -${t.amount?.toLocaleString() || '0'} <ArrowDownRight size={14} />
                        </p>
                      </div>
                    </li>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 text-sm">Koi expenses nahi hai</p>
                  </div>
                )}
              </ul>
            </div>

            {/* Last 30 Days Expenses Bar Chart */}
            <div className="flex-1 bg-white rounded-2xl p-5 shadow hover:shadow-md transition flex flex-col items-center justify-center">
              <h1 className="text-start font-semibold text-lg mb-4">Last 30 Days Expenses</h1>
              {last30DaysExpensesData.length > 0 ? (
                <BarChart
                  width={600}
                  height={250}
                  data={last30DaysExpensesData}
                  margin={{
                    top: 20,
                    right: 0,
                    left: 0,
                    bottom: 5,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const data = payload[0].payload;
                        return (
                          <div className="bg-white p-2 border border-gray-200 rounded-md shadow-sm text-sm">
                            <p className="font-semibold text-gray-800">{data.name}</p>
                            <p className="text-gray-600">Amount: ${data.Amount}</p>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="Amount" fill="#8884d8" />
                </BarChart>
              ) : (
                <div className="text-center py-10">
                  <p className="text-gray-500">No expense data for last 30 days</p>
                </div>
              )}
            </div>
          </div>

          {/* ====== INCOME SECTION ====== */}
          <div className="flex flex-col lg:flex-row gap-6">
            
            {/* Last 60 Days Income Pie Chart */}
            <div className="flex-1 bg-white rounded-2xl p-5 shadow hover:shadow-md transition flex flex-col items-center justify-center">
              <h1 className="font-semibold text-lg mb-4">Last 60 Days Income</h1>
              {last60DaysIncomeData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={last60DaysIncomeData}
                      cx="50%"
                      cy="50%"
                      innerRadius={70}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {last60DaysIncomeData.map((v, i) => (
                        <Cell key={i} fill={v.color || "#6B46C1"} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="text-center py-10">
                  <p className="text-gray-500">No income data for last 60 days</p>
                </div>
              )}
            </div>

            {/* Income List */}
            <div className="flex-1 bg-white rounded-2xl p-5 shadow hover:shadow-md transition">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-lg">Recent Income</h3>
                <button className="text-sm text-gray-600 hover:text-purple-600 flex items-center gap-1">
                  See All <ArrowUpRight size={16} />
                </button>
              </div>
              <ul className="space-y-4">
                {dashboard.last60DaysIncome?.transactions?.length > 0 ? (
                  dashboard.last60DaysIncome.transactions.slice(0, 5).map((t, i) => (
                    <li
                      key={i}
                      className="flex justify-between items-center hover:bg-gray-50 rounded-lg p-2 transition border border-gray-100"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">💰</span>
                        <div>
                          <p className="font-medium text-gray-800">
                            {t.title || t.category || t.source || "Income"}
                          </p>
                          <p className="text-sm text-gray-500">
                            {t.date ? new Date(t.date).toLocaleDateString() : 'No date'}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-green-600 bg-green-100 rounded-lg px-2 font-medium flex items-center gap-1">
                          +${t.amount?.toLocaleString() || '0'} <ArrowUpRight size={14} />
                        </p>
                      </div>
                    </li>
                  ))
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-500 text-sm">Koi income nahi hai</p>
                  </div>
                )}
              </ul>
            </div>
          </div>

        </main>
      </div>
    </div>
  );
};

export default Dashboard;