import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

const bankData = [
  { name: "HDFC Bank", url: "https://www.hdfcbank.com/", logo: "🏦" },
  { name: "SBI", url: "https://sbi.bank.in/web/personal-banking/loans/personal-loans", logo: "🏛️" },
  { name: "ICICI Bank", url: "https://www.icicibank.com/personal-banking/loans/home-loan", logo: "🏢" },
  { name: "Axis Bank", url: "https://www.axisbank.com/retail/loans/home-loan", logo: "🏪" },
  { name: "Indian Bank", url: "https://www.indianbank.in/", logo: "🏦" },
  { name: "Kotak Bank", url: "https://www.kotak.com/", logo: "🏢" },
];

const EmiCalculator = () => {
  const [principal, setPrincipal] = useState(3503436);
  const [rate, setRate] = useState(16.56);
  const [years, setYears] = useState(1);
  const [emi, setEmi] = useState(0);
  const [totalInterest, setTotalInterest] = useState(0);
  const [totalPayment, setTotalPayment] = useState(0);

  useEffect(() => {
    calculateEMI();
  }, [principal, rate, years]);

  const calculateEMI = () => {
    const r = rate / (12 * 100);
    const n = years * 12;
    const emiValue = (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    const totalPay = emiValue * n;
    const interest = totalPay - principal;

    setEmi(emiValue);
    setTotalInterest(interest);
    setTotalPayment(totalPay);
  };

  const handleBankClick = (url) => {
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const chartData = [
    { name: "Principal Amount", value: principal },
    { name: "Total Interest", value: totalInterest },
  ];

  const COLORS = ["#FCD34D", "#1F2937"];

  const principalPercent = ((principal / totalPayment) * 100).toFixed(2);
  const interestPercent = ((totalInterest / totalPayment) * 100).toFixed(2);

  return (
    <div className="min-h-screen bg-black p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-gray-900 to-black rounded-3xl shadow-2xl p-6 md:p-8 border border-yellow-500/20">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-yellow-400 p-3 rounded-xl">
              <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
                <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
                <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
              </svg>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-yellow-400">EMI CALCULATOR</h1>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12">
            {/* Left Panel - Inputs */}
            <div className="space-y-6 md:space-y-8">
              {/* Principal Loan Amount */}
              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3 gap-2">
                  <label className="text-yellow-400 text-base md:text-lg font-medium">
                    Principal Loan Amount <span className="text-red-500">*</span>:
                  </label>
                  <input
                    type="number"
                    value={principal}
                    onChange={(e) => setPrincipal(Number(e.target.value) || 0)}
                    className="w-full sm:w-32 px-3 py-2 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300"
                  />
                </div>
                <input
                  type="range"
                  min="100000"
                  max="10000000"
                  step="10000"
                  value={principal}
                  onChange={(e) => setPrincipal(Number(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>

              {/* Interest Rate */}
              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3 gap-2">
                  <label className="text-yellow-400 text-base md:text-lg font-medium">
                    Interest Rate (% p.a) <span className="text-red-500">*</span>:
                  </label>
                  <input
                    type="number"
                    value={rate}
                    onChange={(e) => setRate(Number(e.target.value) || 0)}
                    className="w-full sm:w-32 px-3 py-2 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300"
                  />
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="0.1"
                  value={rate}
                  onChange={(e) => setRate(Number(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>

              {/* Loan Term */}
              <div>
                <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-3 gap-2">
                  <label className="text-yellow-400 text-base md:text-lg font-medium">
                    Loan Term (Years) <span className="text-red-500">*</span>:
                  </label>
                  <input
                    type="number"
                    value={years}
                    onChange={(e) => setYears(Number(e.target.value) || 1)}
                    className="w-full sm:w-32 px-3 py-2 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300"
                  />
                </div>
                <input
                  type="range"
                  min="1"
                  max="30"
                  step="1"
                  value={years}
                  onChange={(e) => setYears(Number(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>

              {/* Results */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
                <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl p-4 md:p-6 text-center">
                  <p className="text-black text-xs md:text-sm mb-2 font-semibold">Monthly Payment (EMI):</p>
                  <p className="text-black text-lg md:text-xl font-bold">Rs. {Math.round(emi).toLocaleString("en-IN")}</p>
                </div>
                <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl p-4 md:p-6 text-center">
                  <p className="text-black text-xs md:text-sm mb-2 font-semibold">Total Interest:</p>
                  <p className="text-black text-lg md:text-xl font-bold">Rs. {Math.round(totalInterest).toLocaleString("en-IN")}</p>
                </div>
                <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl p-4 md:p-6 text-center">
                  <p className="text-black text-xs md:text-sm mb-2 font-semibold">Total Repayment:</p>
                  <p className="text-black text-lg md:text-xl font-bold">Rs. {Math.round(totalPayment).toLocaleString("en-IN")}</p>
                </div>
              </div>
            </div>

            {/* Right Panel - Charts and Analytics */}
            <div className="flex flex-col items-center justify-center">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={120}
                    paddingAngle={2}
                    dataKey="value"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index]} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>

              <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-8 mt-6">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-400 rounded"></div>
                  <span className="text-yellow-400 font-medium text-sm">Principal ({principalPercent}%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-800 rounded"></div>
                  <span className="text-yellow-400 font-medium text-sm">Interest ({interestPercent}%)</span>
                </div>
              </div>

              <div className="mt-6 text-center">
                <h3 className="text-yellow-400 text-xl md:text-2xl font-bold mb-2">Total Repayment</h3>
                <p className="text-gray-400 text-xs md:text-sm">Total Repayment = Principal Amount + Total Interest</p>
              </div>
            </div>
          </div>

          {/* Banks Section */}
          <div className="mt-12">
            <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-8 text-center">Explore Loan Options</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
              {bankData.map((bank) => (
                <button
                  key={bank.name}
                  onClick={() => handleBankClick(bank.url)}
                  className="group bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl p-4 md:p-6 text-center hover:from-yellow-400 hover:to-yellow-500 transition-all duration-300 shadow-lg hover:shadow-yellow-500/50 border border-yellow-500/20 hover:border-yellow-400 hover:scale-105 cursor-pointer"
                >
                  <div className="text-4xl md:text-5xl mb-3">{bank.logo}</div>
                  <p className="text-yellow-400 font-bold text-xs md:text-sm group-hover:text-black transition-colors">
                    {bank.name}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <style>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #FCD34D;
          cursor: pointer;
          border: 3px solid black;
        }
        .slider::-moz-range-thumb {
          width: 20px;
          height: 20px;
          border-radius: 50%;
          background: #FCD34D;
          cursor: pointer;
          border: 3px solid black;
        }
      `}</style>
    </div>
  );
};

export default EmiCalculator;