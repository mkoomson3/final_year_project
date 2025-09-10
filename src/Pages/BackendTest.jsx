import React, { useState, useEffect } from 'react';

const BackendTest = () => {
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch('/api/test')
      .then(response => response.json())
      .then(data => setMessage(data.message))
      .catch(error => setMessage('Error connecting to backend: ' + error.message));
  }, []);

  return (
    <div style={{ padding: '20px' }}>
      <h1>Backend Test Page</h1>
      <p>Message from backend: {message}</p>
    </div>
  );
};

export default BackendTest; 