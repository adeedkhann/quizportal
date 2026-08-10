import React, { useEffect, useState } from 'react';
import { Doughnut } from "react-chartjs-2";
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { useNavigate } from 'react-router';

ChartJS.register(ArcElement, Tooltip, Legend);

function PreResult({ answeredQuestions = 0, markedForReview = 0, notAnswered = 0, visitedQuestions = 0 }) {
  const [chartData, setChartData] = useState(null);
  const navigate = useNavigate();
  const totalQuestions = 50;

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
            Math.max(0, totalQuestions - visitedQuestions)
          ],
          backgroundColor: ["#36A2EB", "#FF6384", "#FFCE56", "#8AFF33"],
          borderColor: ["#36A2EB", "#FF6384", "#FFCE56", "#8AFF33"],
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
        position: 'top',
        labels: {
          boxWidth: 12,
          padding: 12,
          font: { size: 13 }
        }
      },
      tooltip: { enabled: true }
    }
  };

  const handlenavigate = () => {
    navigate("/completed");
  };

  return (
    <div className="preresult">
      <div className="preresult-inner">
        <div className="preresult-left">
          {chartData && (
              <div className="chart-container">
              <Doughnut 
                data={chartData} 
                options={chartOptions} 
              />
            </div>
          )}
        </div>

        <div className="preresult-right">
          <div className="summary">
            <h4>Summary</h4>
            <div className="summary-grid">
              <div className="summary-item answered-summary">
                <strong>Answered</strong>
                <span>{answeredQuestions}</span>
              </div>
              <div className="summary-item not-answered-summary">
                <strong>Not Answered</strong>
                <span>{notAnswered}</span>
              </div>
              <div className="summary-item marked-summary">
                <strong>Marked</strong>
                <span>{markedForReview}</span>
              </div>
              <div className="summary-item not-visited-summary">
                <strong>Not Visited</strong>
                <span>{Math.max(0, totalQuestions - visitedQuestions)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="preresult-footer">
        <button className='submit-btn2' onClick={handlenavigate}>Submit</button>
      </div>
    </div>
  );
}

export default PreResult;