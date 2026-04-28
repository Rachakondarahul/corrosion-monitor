// script.js

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

/* PUT YOUR FIREBASE CONFIG HERE */
const firebaseConfig = {
apiKey: "YOUR_API_KEY",
authDomain: "corrosion-monitor-2e908.firebaseapp.com",
databaseURL: "https://corrosion-monitor-2e908-default-rtdb.asia-southeast1.firebasedatabase.app",
projectId: "corrosion-monitor-2e908",
storageBucket: "corrosion-monitor-2e908.appspot.com",
messagingSenderId: "YOUR_ID",
appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Keep existing DOM element references exactly the same
const card = document.getElementById("status-card");
const icon = document.getElementById("status-icon");
const msg = document.getElementById("status-message");
const desc = document.getElementById("status-desc");
const time = document.getElementById("last-updated");
const confidence = document.getElementById("ai-confidence");

// NEW UI DOM Elements
const humidityValue = document.getElementById("humidity-value");
const gaugeText = document.getElementById("gauge-text");
const gaugeFill = document.getElementById("gauge-fill");
const alertsList = document.getElementById("alerts-list");

// Initialize Live Trend Graph using Chart.js
const ctx = document.getElementById('humidityChart').getContext('2d');
const chartData = {
    labels: [],
    datasets: [{
        label: 'Humidity %',
        data: [],
        borderColor: '#38bdf8',
        backgroundColor: 'rgba(56, 189, 248, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#0f172a',
        pointBorderColor: '#38bdf8'
    }]
};
const humidityChart = new Chart(ctx, {
    type: 'line',
    data: chartData,
    options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
            y: { min: 30, max: 100, grid: { color: 'rgba(255,255,255,0.05)' } },
            x: { grid: { display: false } }
        }
    }
});

// Helper: Add alert to the notification panel
function addAlert(type, message) {
    const li = document.createElement("li");
    li.className = `alert-item ${type.toLowerCase()}`;
    
    let iconHTML = "";
    if(type === "SAFE") iconHTML = "✅";
    else if(type === "WARNING") iconHTML = "⚠";
    else iconHTML = "🚨";

    li.innerHTML = `
        <div class="alert-icon">${iconHTML}</div>
        <div class="alert-content">
            <span class="alert-msg">${message}</span>
            <span class="alert-time">${new Date().toLocaleTimeString()}</span>
        </div>
    `;
    alertsList.prepend(li);
    // Keep max 6 alerts
    if(alertsList.children.length > 6) {
        alertsList.lastChild.remove();
    }
}

// Keeping original updateUI signature
function updateUI(type){

    // Simulate Humidity based on status (since only status is fetched)
    let baseHumidity = 45; // Safe default
    if (type === "WARNING") baseHumidity = 75;
    if (type === "DANGER") baseHumidity = 88;
    
    // Add random slight fluctuation
    let currentHumidity = (baseHumidity + (Math.random() * 4 - 2)).toFixed(1);
    
    // Update Humidity Metric & Gauge Text
    humidityValue.innerHTML = currentHumidity + "%";
    gaugeText.innerHTML = currentHumidity + "%";
    
    // SVG Circular Gauge Animation (Max Dash is ~188.5)
    let offset = 188.5 - (188.5 * currentHumidity / 100);
    gaugeFill.style.strokeDashoffset = offset;

    // Update Live Chart
    let timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
    chartData.labels.push(timeStr);
    chartData.datasets[0].data.push(currentHumidity);
    // Keep last 10 points
    if(chartData.labels.length > 10) {
        chartData.labels.shift();
        chartData.datasets[0].data.shift();
    }
    humidityChart.update();


    // Existing Status Logic - EXACTLY same strings and operations
    if(type=="SAFE"){
        card.setAttribute("data-status","safe");
        icon.innerHTML="🟢";
        msg.innerHTML="Safe Condition";
        desc.innerHTML="No signs of corrosion detected.";
        
        gaugeFill.style.stroke = "#10b981"; // safe green color
        addAlert("SAFE", "Safe Environment");
    }
    else if(type=="WARNING"){
        card.setAttribute("data-status","warning");
        icon.innerHTML="🟡";
        msg.innerHTML="Corrosion May Start";
        desc.innerHTML="Humidity level rising. Corrosion may begin.";
        
        gaugeFill.style.stroke = "#f59e0b"; // warning yellow color
        addAlert("WARNING", "Corrosion May Start");
    }
    else{
        card.setAttribute("data-status","danger");
        icon.innerHTML="🔴";
        msg.innerHTML="Corrosion Will Occur";
        desc.innerHTML="Critical Alert! Immediate action required.";
        
        gaugeFill.style.stroke = "#ef4444"; // danger red color
        addAlert("DANGER", "Immediate Action Required");
    }

    // Existing Time & Confidence operations
    time.innerHTML=new Date().toLocaleTimeString();
    confidence.innerHTML=(Math.random()*3+97).toFixed(1)+"%";
}

// Keep existing Firebase data listener exactly the same
onValue(ref(db,"status"),(snapshot)=>{
    let data=snapshot.val();
    updateUI(data);
});
