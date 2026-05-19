import React, { useEffect, useState } from 'react';
import { Pie, Line } from 'react-chartjs-2';
import axios from 'axios';
import AuthService from '../services/AuthService';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
} from 'chart.js';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, PointElement, LineElement, Title);

const StudentAnalytics = () => {
  const [chartData, setChartData] = useState(null);
  const user = AuthService.getCurrentUser();

  useEffect(() => {
    // FIX: Only run if user and accessToken exist to avoid 401 error
    if (user && user.accessToken) {
      axios.get(`https://skillforge-backend-6jrp.onrender.com/api/quizzes/student/${user.id}/details`, {
        headers: { 
          // Ensure Bearer token is passed correctly
          Authorization: `Bearer ${user.accessToken}` 
        },
      })
      .then(res => {
        if (res.data) {
          processData(res.data);
        }
      })
      .catch(err => {
        console.error("Error fetching analytics data:", err);
      });
    }
  }, []); // Depend on user.id to re-run if user changes

  const processData = (assignments) => {
    // Logic for Pie Chart: Group by Course/Topic
    const topics = {};
    assignments.forEach(a => {
      const title = a.quiz?.title || "Unknown";
      // Summing projected and manual scores for each unique quiz title
      topics[title] = (a.projectedScore || 0) + (a.manualScore || 0);
    });

    // Logic for Line Graph: Progression over time
    const scores = assignments.map(a => (a.projectedScore || 0) + (a.manualScore || 0));
    const labels = assignments.map((_, index) => `Attempt ${index + 1}`);

    setChartData({
      pie: {
        labels: Object.keys(topics),
        datasets: [{
          data: Object.values(topics),
          backgroundColor: ['#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', '#9966FF'],
        }]
      },
      line: {
        labels: labels,
        datasets: [{
          label: 'Skill Progression',
          data: scores,
          fill: false,
          borderColor: '#4bc0c0',
          tension: 0.1
        }]
      }
    });
  };

  // If data is still loading or empty, show a message
  if (!chartData) return <div className="text-center mt-5">Loading Analytics...</div>;

  return (
    <div className="container mt-4">
      <h2 className="mb-4">📊 Performance Analytics</h2>
      <div className="row">
        <div className="col-md-6 mb-4">
          <div className="card shadow p-3">
            <h5 className="text-center">Topic-wise Performance</h5>
            <Pie data={chartData.pie} />
          </div>
        </div>
        <div className="col-md-6 mb-4">
          <div className="card shadow p-3">
            <h5 className="text-center">Skill Progression Trend</h5>
            <Line data={chartData.line} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAnalytics;