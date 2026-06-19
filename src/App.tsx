import { useState } from 'react';
import { Line } from 'react-chartjs-2';
import zoomPlugin from 'chartjs-plugin-zoom';
import { Chart as ChartJS } from 'chart.js/auto'; 
ChartJS.register(zoomPlugin);
import './App.css';

function App() {

  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredColumn, setHoveredColumn] = useState<number | null>(null);
  const [selectedRow, setSelectedRow] = useState<number | null>(null);
  const [selectedColumn, setSelectedColumn] = useState<number | null>(null);

  const [propertyTaxes, setPropertyTaxes] = useState(3000);
  const [HOA, setHOA] = useState(0);
  const [closingCosts, setClosing] = useState(18000);
  const [interestRate, setInterest] = useState(6.5);
  const [salePriceGap, setPriceGap] = useState(2500);
  const [downPaymentGap, setDownPaymentGap] = useState(2500);
  const USFormatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  });
  // Generate table dynamically
  const generateTable = () => {
    const table = [];
    const rows = Math.floor(400000 / downPaymentGap); // Rows now represent down payments
    const columns = Math.floor(400000 / salePriceGap); // Columns now represent sale prices
  
    for (let i = 0; i <= rows; i++) {
      const row = [];
      const totalMonths = 30 * 12; // 30 years in months
      
      for (let j = 0; j <= columns; j++) {
        const loanAmount = (j * salePriceGap) - (i * downPaymentGap) 
      const monthlyInterestRate = interestRate / 100 / 12; // Monthly interest rate
      const monthlyPropertyTax = propertyTaxes / 12; // Monthly property tax
  
      // Calculate fixed monthly payment (PITI - Principal, Interest, Taxes, Insurance)
      const monthlyPayment =
        (loanAmount * monthlyInterestRate) /
          (1 - Math.pow(1 + monthlyInterestRate, -totalMonths)) +
        monthlyPropertyTax + HOA;
        if (i === 0 && j === 0) {
          row.push(<th key={`${i}-${j}`} className="fixed-corner"></th>);
        } else if (i === 0) {
          row.push(
            <th
              key={`${i}-${j}`}
              className={`fixed-header ${hoveredColumn === j ? 'highlight' : ''}`}
            >
              Sale Price {USFormatter.format(j * salePriceGap)}
            </th>
          );
        } else if (j === 0) {
          row.push(
            <td
              key={`${i}-${j}`}
              className={`fixed-column ${hoveredRow === i ? 'highlight' : ''}`}
            >
              Down Payment {USFormatter.format(i * downPaymentGap)}
            </td>
          );
        } else {
          row.push(
            <td
              key={`${i}-${j}`}
              onMouseEnter={() => {
                setHoveredRow(i);
                setHoveredColumn(j);
              }}
              onMouseLeave={() => {
                setHoveredRow(null);
                setHoveredColumn(null);
              }}
              onClick={() => {
                setSelectedRow(i);
                setSelectedColumn(j);
              }}
              className={`${
                selectedRow === i && selectedColumn === j ? 'selected' : ''
              }`}
            >
              {USFormatter.format(monthlyPayment)}
            </td>
          );
        }
      }
      table.push(<tr key={i}>{row}</tr>);
    }
    return table;
  };
  // Generate chart data based on the hovered cell
  const generateChartData = () => {
    if (selectedRow === null || selectedColumn === null) {
      return {
        labels: [],
        datasets: [],
      };
    }
    //Generate labels for each month from the current month to 30 years in the future
    const data = []; 

    const currentDate = new Date();
    const totalMonths = 30 * 12; // 30 years in months
    const loanAmount = (selectedColumn * salePriceGap) - (selectedRow * downPaymentGap) 
    const monthlyInterestRate = interestRate / 100 / 12; // Monthly interest rate
    const monthlyPropertyTax = propertyTaxes / 12; // Monthly property tax

    // Calculate fixed monthly payment (PITI - Principal, Interest, Taxes, Insurance)
    const monthlyPayment =
      (loanAmount * monthlyInterestRate) /
        (1 - Math.pow(1 + monthlyInterestRate, -totalMonths)) +
      monthlyPropertyTax + HOA;

    let loanRemaining = loanAmount;
    let principalPaid = 0;
    let interestAndTaxPaid = closingCosts;
    let totalPaid = closingCosts;
    const loanRemainingArr = [];

    const principalPaidArr = [];
    const interestAndTaxPaidArr = [];
    const totalPaidArr = [];
    const labels = [];

    for (let i = 0; i < totalMonths; i++) {
      const currentInterest = loanRemaining * monthlyInterestRate; // Interest for the current month
      const currentPrincipal = monthlyPayment - currentInterest - monthlyPropertyTax - HOA; // Principal for the current month

      // Update loan remaining
      loanRemaining -= currentPrincipal;
      loanRemainingArr.push(loanRemaining);

      principalPaid += (currentPrincipal);
      interestAndTaxPaid += (currentInterest + monthlyPropertyTax + HOA);
      totalPaid += (currentPrincipal + currentInterest + monthlyPropertyTax + HOA);
      // Push values into arrays
      principalPaidArr.push(principalPaid);
      interestAndTaxPaidArr.push(interestAndTaxPaid);
      totalPaidArr.push(totalPaid);

      // Generate labels for each month
      const year = currentDate.getFullYear();
      const month = currentDate.getMonth();
      labels.push(
        new Date(year, month + i).toLocaleString('default', { month: 'short', year: 'numeric' })
      );
    }

    return {
      labels,
      datasets: [
        {
          label: `loanRemaining`,
          data: loanRemainingArr,
          borderColor: '#0fd5c8',
          fill: false,
        },
        {
          label: `Principal Paid`,
          data: principalPaidArr,
          borderColor:'#e27c22',
          fill: false,
        },
        {
          label: `Interest and Tax`,
          data: interestAndTaxPaidArr,
          borderColor:'#d50f93',
          fill: false,
        },
        {
          label: `Total Paid`,
          data: totalPaidArr,
          borderColor:'#62e80f',
          fill: false,
        },
      ],
    };
  };
  const options = {
    responsive: true,
    maintainAspectRatio: false, // Allows the chart to fill the container's height
    plugins: {
      legend: {
        position: 'top',
      },
      // 4. Configure the zoom plugin settings
      zoom: {
        zoom: {
          wheel: {
            enabled: true, // Enable zooming with the mouse wheel
          },
          pinch: {
            enabled: true, // Enable zooming with pinch gestures on touch screens
          },
          mode: 'x', // Zoom direction: 'x', 'y', or 'xy'
        },
        pan: {
          enabled: true, // Enable panning
          mode: 'x', // Pan direction: 'x', 'y', or 'xy'
        },
      },
    }
  };
  return (
    <div className="app">
      {/* Inputs */}
      <div className="inputs">
        <label>
          Property Taxes:
          <input
            type="number"
            value={propertyTaxes}
            onChange={(e) => setPropertyTaxes(Number(e.target.value))}
            min="1"
          />
        </label>
        <label>
          HOA:
          <input
            type="number"
            value={HOA}
            onChange={(e) => setHOA(Number(e.target.value))}
            min="1"
          />
        </label>
        <label>
          Closing Costs:
          <input
            type="number"
            value={closingCosts}
            onChange={(e) => setClosing(Number(e.target.value))}
            min="1"
          />
        </label>
        <label>
          Interest Rate:
          <input
            type="number"
            value={interestRate}
            onChange={(e) => setInterest(Number(e.target.value))}
            min="1"
          />
        </label>
        <label>
          Sale Price Spacing:
          <input
            type="number"
            value={salePriceGap}
            onChange={(e) => setPriceGap(Number(e.target.value))}
            min="1"
          />
        </label>
        <label>
          Down Payment Spacing:
          <input
            type="number"
            value={downPaymentGap}
            onChange={(e) => setDownPaymentGap(Number(e.target.value))}
            min="1"
          />
        </label>        
       
      </div>

      {/* Scrollable Table */}
      <div className="table-container">
        <table>
          <tbody>{generateTable()}</tbody>
        </table>
      </div>

      {/* Line Chart */}
      <div className="chart-container">
        <div style={{ position: 'relative', height: '600px', width: '100%' }}>
          <Line data={generateChartData()} options={options} />
        </div>
      </div>
    </div>
  );
}

export default App;