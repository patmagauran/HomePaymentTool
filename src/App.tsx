import { useState } from 'react';
import { Line } from 'react-chartjs-2';
import { Chart as ChartJS } from 'chart.js/auto'; 
import './App.css';

function App() {
  const [rows, setRows] = useState(5);
  const [columns, setColumns] = useState(5);
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);
  const [hoveredColumn, setHoveredColumn] = useState<number | null>(null);

  // Generate table dynamically
  const generateTable = () => {
    const table = [];
    for (let i = 0; i <= rows; i++) {
      const row = [];
      for (let j = 0; j <= columns; j++) {
        if (i === 0 && j === 0) {
          row.push(<th key={`${i}-${j}`} className="fixed-corner"></th>);
        } else if (i === 0) {
          row.push(
            <th
              key={`${i}-${j}`}
              className={`fixed-header ${hoveredColumn === j ? 'highlight' : ''}`}
            >
              Col {j}
            </th>
          );
        } else if (j === 0) {
          row.push(
            <td
              key={`${i}-${j}`}
              className={`fixed-column ${hoveredRow === i ? 'highlight' : ''}`}
            >
              Row {i}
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
            >
              {`(${i}, ${j})`}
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
    if (hoveredRow === null || hoveredColumn === null) {
      return {
        labels: [],
        datasets: [],
      };
    }

    const labels = Array.from({ length: columns }, (_, i) => `Col ${i + 1}`);
    const data = Array.from({ length: columns }, (_, i) => hoveredRow * i + hoveredColumn);

    return {
      labels,
      datasets: [
        {
          label: `Row ${hoveredRow}, Col ${hoveredColumn}`,
          data,
          borderColor: '#0fd5c8',
          backgroundColor: 'rgb(214, 214, 214)',
          fill: true,
        },
      ],
    };
  };

  return (
    <div className="app">
      {/* Inputs */}
      <div className="inputs">
        <label>
          Rows:
          <input
            type="number"
            value={rows}
            onChange={(e) => setRows(Number(e.target.value))}
            min="1"
          />
        </label>
        <label>
          Columns:
          <input
            type="number"
            value={columns}
            onChange={(e) => setColumns(Number(e.target.value))}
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
        <Line data={generateChartData()} />
      </div>
    </div>
  );
}

export default App;