import React, { useEffect, useState } from 'react';
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { useNavigate } from 'react-router';
import './PreResult.css';

ChartJS.register(ArcElement, Tooltip, Legend);

function PreResult({ answeredQuestions = 0, markedForReview = 0, notAnswered = 0, visitedQuestions = 0 }) {
  const [chartData, setChartData] = useState(null);
  const navigate = useNavigate();
  const totalQuestions = 50;
  const notVisited = Math.max(0, totalQuestions - visitedQuestions);

  useEffect(() => {
    setChartData({
      labels: ["Answered", "Not Answered", "Marked", "Not Visited"],
      datasets: [
        {
          label: "Quiz Summary",
              data: [
                answeredQuestions,
                notAnswered,
                markedForReview,
                notVisited
              ],
              backgroundColor: ["#10B981", "#EF4444", "#F59E0B", "#9CA3AF"],
              borderColor: ["#10B981", "#EF4444", "#F59E0B", "#9CA3AF"],
          borderWidth: 2,
        },
      ],
    });
  }, [answeredQuestions, notAnswered, markedForReview, visitedQuestions]); // ✅ FIX: Dependency array added!

  const chartOptions = {
    maintainAspectRatio: false,
    responsive: true,
    plugins: {
      legend: {
        display: false
      },
      tooltip: { enabled: true }
    }
  };

  const handlenavigate = () => {
    navigate("/completed");
  };

  return (
    <div className="preresult-wrapper">
      <div className="preresult-card">
        <header className="preresult-card-header">
          <div>
            <h2>The Turing Test 2026 - Pre-Submission Summary</h2>
            <p className="subtitle">Review your answers before final submission</p>
          </div>
        </header>

        <div className="preresult-content preresult-body">
          <div className="left-col">
            <div className="chart-top-legend">Quiz Summary</div>
            {chartData && (
              <>
                <div className="chart-legend" aria-hidden>
                  {chartData.labels.map((label, idx) => (
                    <div key={label} className="legend-item">
                      <span className="legend-swatch" style={{backgroundColor: chartData.datasets[0].backgroundColor[idx]}}></span>
                      <span className="legend-label">{label}</span>
                    </div>
                  ))}
                </div>
                <div className="chart-wrap">
                  <Doughnut data={chartData} options={chartOptions} />
                  <div className="chart-center-badge">{totalQuestions} Total Qs</div>
                </div>
              </>
            )}
          </div>

          <div className="right-col">
            <div className="metrics-grid">
              <div className="metric-box answered">
                <div className="metric-title">Answered</div>
                <div className="metric-value">{answeredQuestions}</div>
              </div>
              <div className="metric-box not-answered">
                <div className="metric-title">Not Answered</div>
                <div className="metric-value">{notAnswered}</div>
              </div>
              <div className="metric-box marked">
                <div className="metric-title">Marked</div>
                <div className="metric-value">{markedForReview}</div>
              </div>
              <div className="metric-box not-visited">
                <div className="metric-title">Not Visited</div>
                <div className="metric-value">{notVisited}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="preresult-card-footer">
          <button className="primary-cta" onClick={handlenavigate}>Submit Test Final</button>
        </div>
      </div>
    </div>
  );
}

export default PreResult;