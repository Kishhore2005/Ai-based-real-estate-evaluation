import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, ScatterChart, Scatter, CartesianGrid, Legend } from "recharts";

// Error Boundary Component
class ChartErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Chart rendering error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="h-full flex items-center justify-center text-red-400 border border-red-400 rounded-lg p-4">
          Chart failed to load. Check console for errors.
        </div>
      );
    }
    return this.props.children;
  }
}

const RoiAnalysis = () => {
  const [properties, setProperties] = useState([]);
  const [topProperties, setTopProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userPreferences, setUserPreferences] = useState({
    maxPrice: 10000000,
    minRentalYield: 2,
    investmentYears: 5,
    appreciationRate: 8
  });

  const [roi, setRoi] = useState(0);
  const [rentalYield, setRentalYield] = useState(0);
  const [cashFlow, setCashFlow] = useState(0);

  useEffect(() => {
    loadProperties();
  }, []);

  useEffect(() => {
    if (properties.length > 0) {
      analyzeTopProperties();
    }
  }, [properties, userPreferences]);

  // Generate sample data for testing
  const generateSampleData = () => {
    const sampleProperties = Array.from({ length: 50 }, (_, i) => {
      const price = 5000000 + Math.random() * 10000000;
      const rentalYield = 2 + Math.random() * 8;
      const rentalIncome = (price * (rentalYield / 100)) / 12;
      
      return {
        id: i + 1,
        price: price,
        latitude: 19.0760 + (Math.random() - 0.5) * 2,
        longitude: 72.8777 + (Math.random() - 0.5) * 2,
        bedrooms: 2 + Math.floor(Math.random() * 4),
        bathrooms: 1 + Math.floor(Math.random() * 3),
        sqft: 1000 + Math.random() * 2000,
        yearBuilt: 1990 + Math.floor(Math.random() * 30),
        lotArea: 1000 + Math.random() * 3000,
        floors: 1 + Math.floor(Math.random() * 3),
        waterfront: Math.random() > 0.9 ? 1 : 0,
        views: Math.floor(Math.random() * 100),
        condition: 3 + Math.floor(Math.random() * 3),
        grade: 5 + Math.floor(Math.random() * 6),
        schoolsNearby: Math.floor(Math.random() * 20),
        airportDistance: 5 + Math.random() * 50,
        rentalIncome: rentalIncome,
        rentalYield: rentalYield
      };
    });
    
    setProperties(sampleProperties);
    setLoading(false);
  };

  const loadProperties = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Try to load the CSV data from public folder
      const response = await fetch('/House Price India.csv');
      
      if (!response.ok) {
        throw new Error(`CSV file not found (Status: ${response.status})`);
      }
      
      const csvText = await response.text();
      
      // Parse CSV
      const lines = csvText.split('\n');
      if (lines.length < 2) {
        throw new Error('CSV file is empty or invalid');
      }
      
      const headers = lines[0].split(',').map(header => header.trim());
      
      const parsedProperties = [];
      
      // Create mapping object for column indices
      const columnIndices = {
        id: headers.indexOf('id'),
        date: headers.indexOf('Date'),
        bedrooms: headers.indexOf('number of bedrooms'),
        bathrooms: headers.indexOf('number of bathrooms'),
        livingArea: headers.indexOf('living area'),
        lotArea: headers.indexOf('lot area'),
        floors: headers.indexOf('number of floors'),
        waterfront: headers.indexOf('waterfront present'),
        views: headers.indexOf('number of views'),
        condition: headers.indexOf('condition of the house'),
        grade: headers.indexOf('grade of the house'),
        areaHouse: headers.indexOf('Area of the house(excluding basement)'),
        areaBasement: headers.indexOf('Area of the basement'),
        builtYear: headers.indexOf('Built Year'),
        renovationYear: headers.indexOf('Renovation Year'),
        postalCode: headers.indexOf('Postal Code'),
        latitude: headers.indexOf('Lattitude'),
        longitude: headers.indexOf('Longitude'),
        livingAreaRenov: headers.indexOf('living_area_renov'),
        lotAreaRenov: headers.indexOf('lot_area_renov'),
        schoolsNearby: headers.indexOf('Number of schools nearby'),
        airportDistance: headers.indexOf('Distance from the airport'),
        price: headers.indexOf('Price')
      };
      
      // Process limited number of rows for performance
      const rowLimit = Math.min(500, lines.length - 1);
      let validProperties = 0;
      
      for (let i = 1; i <= rowLimit; i++) {
        if (!lines[i].trim()) continue;
        
        const values = lines[i].split(',').map(val => val.trim());
        if (values.length >= headers.length) {
          const price = parseFloat(values[columnIndices.price]) || 0;
          
          // Only include properties with valid price
          if (price > 0) {
            const property = {
              id: values[columnIndices.id] || i,
              price: price,
              latitude: parseFloat(values[columnIndices.latitude]) || 0,
              longitude: parseFloat(values[columnIndices.longitude]) || 0,
              bedrooms: parseInt(values[columnIndices.bedrooms]) || 0,
              bathrooms: parseFloat(values[columnIndices.bathrooms]) || 0,
              sqft: parseFloat(values[columnIndices.livingArea]) || 0,
              yearBuilt: parseInt(values[columnIndices.builtYear]) || 0,
              lotArea: parseFloat(values[columnIndices.lotArea]) || 0,
              floors: parseFloat(values[columnIndices.floors]) || 0,
              waterfront: parseInt(values[columnIndices.waterfront]) || 0,
              views: parseInt(values[columnIndices.views]) || 0,
              condition: parseInt(values[columnIndices.condition]) || 0,
              grade: parseInt(values[columnIndices.grade]) || 0,
              schoolsNearby: parseInt(values[columnIndices.schoolsNearby]) || 0,
              airportDistance: parseFloat(values[columnIndices.airportDistance]) || 0
            };
            
            // Calculate estimated rental income (0.5% of property value per month)
            property.rentalIncome = (property.price * 0.005);
            property.rentalYield = (property.rentalIncome * 12 / property.price) * 100;
            
            parsedProperties.push(property);
            validProperties++;
          }
        }
      }
      
      if (validProperties === 0) {
        throw new Error('No valid properties found in CSV');
      }
      
      console.log(`Loaded ${validProperties} properties from CSV`);
      setProperties(parsedProperties);
      setLoading(false);
      
    } catch (error) {
      console.error('Error loading properties:', error);
      setError(error.message);
      // Fallback to sample data
      console.log('Falling back to sample data...');
      generateSampleData();
    }
  };

  const analyzeTopProperties = () => {
    const filteredProperties = properties
      .filter(prop => prop.price <= userPreferences.maxPrice)
      .filter(prop => prop.rentalYield >= userPreferences.minRentalYield);

    if (filteredProperties.length === 0) {
      console.log('No properties match the current filters');
      setTopProperties([]);
      setRoi(0);
      setRentalYield(0);
      setCashFlow(0);
      return;
    }

    const analyzedProperties = filteredProperties
      .map(prop => {
        // Calculate ROI metrics
        const futureValue = prop.price * Math.pow(1 + userPreferences.appreciationRate / 100, userPreferences.investmentYears);
        const totalRentalIncome = prop.rentalIncome * 12 * userPreferences.investmentYears;
        const totalReturn = futureValue + totalRentalIncome - prop.price;
        const roiValue = (totalReturn / prop.price) * 100;
        
        // Enhanced scoring with additional features
        const propertyScore = 
          (prop.rentalYield * 0.3) + 
          (prop.grade * 0.2) + 
          (prop.views * 0.1) + 
          (prop.waterfront * 0.2) + 
          (prop.schoolsNearby * 0.1) + 
          (prop.airportDistance > 0 ? (1/prop.airportDistance * 0.1) : 0);
        
        // Estimate EMI (simplified: 8% interest, 20 years)
        const monthlyInterestRate = 0.08 / 12;
        const loanTermMonths = 20 * 12;
        const loanAmount = prop.price * 0.8; // 80% loan
        const emi = (loanAmount * monthlyInterestRate * Math.pow(1 + monthlyInterestRate, loanTermMonths)) / 
                   (Math.pow(1 + monthlyInterestRate, loanTermMonths) - 1);
        
        const monthlyCashFlow = prop.rentalIncome - emi;
        
        return {
          ...prop,
          roi: roiValue,
          futureValue,
          totalRentalIncome,
          monthlyCashFlow,
          emi,
          cmi: monthlyCashFlow,
          propertyScore
        };
      })
      .sort((a, b) => b.propertyScore - a.propertyScore)
      .slice(0, 10);

    setTopProperties(analyzedProperties);
    
    // Calculate averages for display
    if (analyzedProperties.length > 0) {
      const avgRoi = analyzedProperties.reduce((sum, prop) => sum + prop.roi, 0) / analyzedProperties.length;
      const avgRentalYield = analyzedProperties.reduce((sum, prop) => sum + prop.rentalYield, 0) / analyzedProperties.length;
      const avgCashFlow = analyzedProperties.reduce((sum, prop) => sum + prop.monthlyCashFlow, 0) / analyzedProperties.length;
      
      setRoi(avgRoi);
      setRentalYield(avgRentalYield);
      setCashFlow(avgCashFlow);
    }
  };

  const updateUserPreferences = (field, value) => {
    const numValue = Number(value);
    if (!isNaN(numValue)) {
      setUserPreferences(prev => ({
        ...prev,
        [field]: numValue
      }));
    }
  };

  // Chart data preparation with validation
  const roiChartData = topProperties.map(prop => ({
    name: `P${prop.id}`,
    ROI: parseFloat(prop.roi?.toFixed(2)) || 0,
    Price: (prop.price / 100000) || 0,
    'Rental Yield': parseFloat(prop.rentalYield?.toFixed(2)) || 0
  })).filter(item => !isNaN(item.ROI));

  const cmiChartData = topProperties.map(prop => ({
    name: `P${prop.id}`,
    'Monthly Cash Flow': Math.round(prop.cmi) || 0,
    EMI: Math.round(prop.emi) || 0,
    'Rental Income': Math.round(prop.rentalIncome) || 0
  })).filter(item => !isNaN(item['Monthly Cash Flow']));

  const scatterData = topProperties.map(prop => ({
    price: (prop.price / 100000) || 0,
    roi: prop.roi || 0,
    rentalYield: prop.rentalYield || 0,
    size: (prop.sqft / 100) || 1
  })).filter(item => !isNaN(item.price) && !isNaN(item.roi));

  return (
    <div className="min-h-screen bg-black p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="bg-gradient-to-br from-gray-900 to-black rounded-3xl shadow-2xl p-6 md:p-8 border border-yellow-500/20">
          {/* Header */}
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-yellow-400 p-3 rounded-xl">
              <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                <path d="M6 8a2 2 0 11-4 0 2 2 0 014 0zM16 18v-3a5.972 5.972 0 00-.75-2.906A3.005 3.005 0 0119 15v3h-3zM4.75 12.094A5.973 5.973 0 004 15v3H1v-3a3 3 0 013.75-2.906z" />
              </svg>
            </div>
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-yellow-400">ROI/CMI ANALYSIS</h1>
              {error && (
                <p className="text-red-400 text-sm mt-1">
                  CSV Error: {error} (Using sample data)
                </p>
              )}
            </div>
          </div>

          {/* USER PREFERENCES SECTION */}
          <div className="mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-6 text-center">Investment Preferences</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div>
                <label className="text-yellow-400 text-sm font-medium mb-2 block">Max Property Price (₹)</label>
                <input
                  type="number"
                  value={userPreferences.maxPrice}
                  onChange={(e) => updateUserPreferences("maxPrice", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300"
                  min="100000"
                  step="100000"
                />
              </div>
              
              <div>
                <label className="text-yellow-400 text-sm font-medium mb-2 block">Min Rental Yield (%)</label>
                <input
                  type="number"
                  value={userPreferences.minRentalYield}
                  onChange={(e) => updateUserPreferences("minRentalYield", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300"
                  min="0"
                  max="20"
                  step="0.1"
                />
              </div>
              
              <div>
                <label className="text-yellow-400 text-sm font-medium mb-2 block">Investment Period (Years)</label>
                <input
                  type="number"
                  value={userPreferences.investmentYears}
                  onChange={(e) => updateUserPreferences("investmentYears", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300"
                  min="1"
                  max="30"
                />
              </div>
              
              <div>
                <label className="text-yellow-400 text-sm font-medium mb-2 block">Appreciation Rate (%)</label>
                <input
                  type="number"
                  value={userPreferences.appreciationRate}
                  onChange={(e) => updateUserPreferences("appreciationRate", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg bg-black text-yellow-400 border-2 border-yellow-400 focus:outline-none focus:border-yellow-300"
                  min="0"
                  max="20"
                  step="0.1"
                />
              </div>
            </div>

            {/* AVERAGE RESULTS */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-8">
              <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl p-4 md:p-6 text-center">
                <p className="text-black text-xs md:text-sm mb-2 font-semibold">Average ROI (%):</p>
                <p className="text-black text-lg md:text-xl font-bold">{roi.toFixed(2)}%</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl p-4 md:p-6 text-center">
                <p className="text-black text-xs md:text-sm mb-2 font-semibold">Average Rental Yield (%):</p>
                <p className="text-black text-lg md:text-xl font-bold">{rentalYield.toFixed(2)}%</p>
              </div>
              <div className="bg-gradient-to-br from-yellow-400 to-yellow-500 rounded-2xl p-4 md:p-6 text-center">
                <p className="text-black text-xs md:text-sm mb-2 font-semibold">Average Monthly Cash Flow:</p>
                <p className="text-black text-lg md:text-xl font-bold">₹{Math.round(cashFlow).toLocaleString("en-IN")}</p>
              </div>
            </div>
          </div>

          {/* CHARTS SECTION */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
            {/* Left Panel - ROI Chart */}
            <div className="space-y-8">
              {/* ROI Comparison Chart */}
              <div className="bg-gray-800 rounded-2xl p-6 border border-yellow-500/30">
                <h4 className="text-yellow-400 text-lg font-bold mb-4 text-center">
                  Top Properties ROI Comparison
                  {loading && <span className="text-sm text-gray-400 ml-2">(Loading...)</span>}
                </h4>
                <ChartErrorBoundary>
                  {roiChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={roiChartData}>
                        <XAxis dataKey="name" stroke="#FCD34D" fontSize={12} />
                        <YAxis stroke="#FCD34D" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #F59E0B' }}
                        />
                        <Bar dataKey="ROI" fill="#10B981" name="ROI %" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-gray-400">
                      No data available for chart
                    </div>
                  )}
                </ChartErrorBoundary>
              </div>
            </div>

            {/* Right Panel - CMI Analysis */}
            <div className="space-y-8">
              {/* Cash Flow Analysis */}
              <div className="bg-gray-800 rounded-2xl p-6 border border-yellow-500/30">
                <h4 className="text-yellow-400 text-lg font-bold mb-4 text-center">
                  Cash Flow Analysis (CMI)
                  {loading && <span className="text-sm text-gray-400 ml-2">(Loading...)</span>}
                </h4>
                <ChartErrorBoundary>
                  {cmiChartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={300}>
                      <BarChart data={cmiChartData}>
                        <XAxis dataKey="name" stroke="#FCD34D" fontSize={12} />
                        <YAxis stroke="#FCD34D" fontSize={12} />
                        <Tooltip 
                          contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #F59E0B' }}
                        />
                        <Bar dataKey="Monthly Cash Flow" fill="#10B981" name="Monthly Cash Flow" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="Rental Income" fill="#F59E0B" name="Rental Income" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <div className="h-64 flex items-center justify-center text-gray-400">
                      No data available for chart
                    </div>
                  )}
                </ChartErrorBoundary>
              </div>
            </div>
          </div>

          {/* SCATTER PLOT */}
          <div className="mb-12 bg-gray-800 rounded-2xl p-6 border border-yellow-500/30">
            <h3 className="text-yellow-400 text-2xl font-bold mb-6 text-center">Price vs ROI Analysis</h3>
            <ChartErrorBoundary>
              {scatterData.length > 0 ? (
                <ResponsiveContainer width="100%" height={400}>
                  <ScatterChart data={scatterData}>
                    <CartesianGrid stroke="#374151" strokeDasharray="3 3" />
                    <XAxis 
                      type="number" 
                      dataKey="price" 
                      name="Price (Lakhs)" 
                      stroke="#FCD34D"
                      unit="L"
                      fontSize={12}
                    />
                    <YAxis 
                      type="number" 
                      dataKey="roi" 
                      name="ROI %" 
                      stroke="#FCD34D"
                      unit="%"
                      fontSize={12}
                    />
                    <Tooltip 
                      cursor={{ strokeDasharray: '3 3' }}
                      contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #F59E0B' }}
                    />
                    <Legend />
                    <Scatter 
                      name="Properties" 
                      data={scatterData} 
                      fill="#8B5CF6" 
                      shape="circle"
                    />
                  </ScatterChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-80 flex items-center justify-center text-gray-400">
                  No data available for scatter plot
                </div>
              )}
            </ChartErrorBoundary>
          </div>

          {/* TOP 10 PROPERTIES TABLE */}
          <div className="mt-12">
            <h2 className="text-2xl md:text-3xl font-bold text-yellow-400 mb-8 text-center">
              Top 10 Best Investment Properties
            </h2>
            
            {loading ? (
              <div className="text-center text-yellow-400 text-lg py-8">Loading properties...</div>
            ) : topProperties.length === 0 ? (
              <div className="text-center text-gray-400 text-lg py-8">
                No properties match your current filters. Try adjusting your preferences.
              </div>
            ) : (
              <div className="overflow-x-auto bg-gray-800 rounded-2xl border border-yellow-500/30">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase bg-gray-700 text-yellow-400">
                    <tr>
                      <th className="px-4 py-3">Property ID</th>
                      <th className="px-4 py-3">Price (₹)</th>
                      <th className="px-4 py-3">Size (Sqft)</th>
                      <th className="px-4 py-3">Bed/Bath</th>
                      <th className="px-4 py-3">Grade</th>
                      <th className="px-4 py-3">Rental Yield</th>
                      <th className="px-4 py-3">ROI %</th>
                      <th className="px-4 py-3">Monthly Cash Flow</th>
                      <th className="px-4 py-3">Future Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProperties.map((prop) => (
                      <tr key={prop.id} className="border-b border-gray-700 hover:bg-gray-750 transition-colors">
                        <td className="px-4 py-3 font-medium text-white">P{prop.id}</td>
                        <td className="px-4 py-3">₹{Math.round(prop.price).toLocaleString('en-IN')}</td>
                        <td className="px-4 py-3">{Math.round(prop.sqft)}</td>
                        <td className="px-4 py-3">{prop.bedrooms} / {prop.bathrooms}</td>
                        <td className="px-4 py-3">{prop.grade}</td>
                        <td className="px-4 py-3">{prop.rentalYield.toFixed(2)}%</td>
                        <td className="px-4 py-3 font-bold text-green-400">{prop.roi.toFixed(2)}%</td>
                        <td className="px-4 py-3">
                          <span className={prop.monthlyCashFlow >= 0 ? 'text-green-400 font-bold' : 'text-red-400 font-bold'}>
                            ₹{Math.round(prop.monthlyCashFlow).toLocaleString('en-IN')}
                          </span>
                        </td>
                        <td className="px-4 py-3">₹{Math.round(prop.futureValue).toLocaleString('en-IN')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Footer Info */}
          <div className="mt-8 text-center text-gray-400 text-sm">
            <p>Data Source: House Price India Dataset | Analysis based on current market assumptions</p>
            <p className="mt-2">Note: ROI calculations include property appreciation and rental income over investment period</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RoiAnalysis;