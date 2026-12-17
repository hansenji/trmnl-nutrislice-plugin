const fs = require('fs');
const path = require('path');

// Manually load .env if it exists
try {
  const envPath = path.resolve(__dirname, '../.env');
  if (fs.existsSync(envPath)) {
    const envConfig = fs.readFileSync(envPath, 'utf8');
    envConfig.split('\n').forEach(line => {
      const parts = line.split('=');
      if (parts.length === 2) {
        process.env[parts[0].trim()] = parts[1].trim();
      }
    });
  }
} catch (e) {
  console.log('No .env file found, using system variables');
}

const handler = require('../api/menu.js');

const req = {
  query: {} // Test with empty query to trigger fallbacks/env variables
};

const res = {
  status: function(code) {
    this.statusCode = code;
    return this;
  },
  json: function(data) {
    console.log('Result Status:', this.statusCode || 200);
    console.log('Result Payload:', JSON.stringify(data, null, 2));
    return this;
  },
  setHeader: function(name, value) {
    return this;
  }
};

console.log('Running test with configured environment variables...');
console.log('NUTRISLICE_DISTRICT =', process.env.NUTRISLICE_DISTRICT);
console.log('NUTRISLICE_SCHOOL_ID =', process.env.NUTRISLICE_SCHOOL_ID);
console.log('MEAL_TYPE =', process.env.MEAL_TYPE);
console.log('----------------------------------------------------');

handler(req, res).catch(err => console.error('Error running function:', err));
