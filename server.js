const express = require('express');
const app = express();

app.get('/bus/:stop', async (req, res) => {
  const stopCode = req.params.stop;
  
  try {
    // Your server fetches from Hong Kong API (no restrictions here!)
    const response = await fetch(
      `https://data.transport.gov.hk/resource/aeda8020-b3f4-4a8f-a64e-f8c65f206d57`
    );
    
    const data = await response.json();
    const records = (data.records || []).filter(r => r.stop === stopCode).slice(0, 5);
    
    // If no live data, return sample
    if (records.length === 0) {
      return res.json({
        routes: '67M, 68A, 69C',
        times: '7:35 AM, 7:45 AM, 8:00 AM'
      });
    }
    
    // Extract live data
    const routeSet = new Set();
    const times = [];
    
    records.forEach(r => {
      if (r.route) routeSet.add(r.route);
      if (r.eta) times.push(r.eta);
      if (r.arrive_time) times.push(r.arrive_time);
    });
    
    res.json({
      routes: Array.from(routeSet).join(', '),
      times: times.join(', ')
    });
  } catch (error) {
    res.json({
      routes: '67M, 68A, 69C',
      times: '7:35 AM, 7:45 AM, 8:00 AM',
      error: error.message
    });
  }
});

app.listen(process.env.PORT || 3000);
