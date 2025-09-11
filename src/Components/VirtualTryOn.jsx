import React, { useState, useRef } from 'react';
import axios from 'axios';
import { toast } from 'react-toastify';
import { API_URL } from '../config';
import './VirtualTryOn.css';

const VirtualTryOn = ({ product }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [modelImage, setModelImage] = useState(null);
  const [modelPreview, setModelPreview] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [jobId, setJobId] = useState(null);
  const [settings, setSettings] = useState({
    garmentType: 'Top',
    repaintHands: false,
    repaintFeet: false,
    repaintOtherGarment: true,
    modelType: 'SD_V1'
  });

  const fileInputRef = useRef(null);

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        toast.error('File size must be less than 5MB');
        return;
      }
      
      if (!file.type.startsWith('image/')) {
        toast.error('Please select an image file');
        return;
      }

      setModelImage(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        setModelPreview(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTryOn = async () => {
    if (!modelImage) {
      toast.error('Please select your photo first');
      return;
    }

    if (!product?.image_url) {
      toast.error('Product image not available');
      return;
    }

    setLoading(true);
    setResult(null);
    setJobId(null);

    try {
      // Download product image and convert to blob
      const productImageResponse = await fetch(product.image_url);
      if (!productImageResponse.ok) {
        throw new Error('Failed to download product image');
      }
      
      const productImageBlob = await productImageResponse.blob();
      
      // Create a File object from the blob
      const productImageFile = new File([productImageBlob], 'product.jpg', { 
        type: productImageBlob.type || 'image/jpeg' 
      });

      const formData = new FormData();
      formData.append('image_model_file', modelImage);
      formData.append('image_garment_file', productImageFile);
      formData.append('garment_type', settings.garmentType);
      formData.append('repaint_hands', settings.repaintHands);
      formData.append('repaint_feet', settings.repaintFeet);
      formData.append('repaint_other_garment', settings.repaintOtherGarment);
      formData.append('model_type', settings.modelType);

      const response = await axios.post(
        `${API_URL}/tryon/generate`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        }
      );

      if (response.data.success) {
        setJobId(response.data.job_id);
        toast.success('Virtual try-on started! This may take a few moments...');
        
        // Start polling for results
        pollForResult(response.data.job_id);
      } else {
        throw new Error(response.data.message || 'Failed to start virtual try-on');
      }
    } catch (error) {
      console.error('Virtual try-on error:', error);
      toast.error(error.response?.data?.message || error.message || 'Failed to start virtual try-on');
      setLoading(false);
    }
  };

  const pollForResult = async (jobId) => {
    const maxAttempts = 20; // 20 attempts * 10 seconds = 3.3 minutes max
    let attempts = 0;
    let waitTime = 10000; // Start with 10 seconds

    const poll = async () => {
      try {
        attempts++;
        
        const response = await axios.get(`${API_URL}/tryon/status/${jobId}`);
        
        if (response.data.status === 'completed') {
          setResult(response.data.result);
          setLoading(false);
          toast.success('Virtual try-on completed!');
          return;
        } else if (response.data.status === 'failed') {
          throw new Error('Virtual try-on failed');
        } else if (attempts >= maxAttempts) {
          throw new Error('Virtual try-on timed out');
        } else {
          // Gradually increase wait time to avoid rate limits
          waitTime = Math.min(waitTime + 2000, 20000); // Cap at 20 seconds
          setTimeout(poll, waitTime);
        }
      } catch (error) {
        console.error('Polling error:', error);
        
        // Handle rate limit errors
        if (error.response?.status === 429) {
          const retryAfter = error.response.data?.retry_after || 30;
          toast.warning(`Rate limit reached. Retrying in ${retryAfter} seconds...`);
          setTimeout(poll, retryAfter * 1000);
          return;
        }
        
        toast.error(error.message || 'Failed to get try-on results');
        setLoading(false);
      }
    };

    poll();
  };

  const handleDownload = () => {
    if (result?.image_url) {
      const link = document.createElement('a');
      link.href = result.image_url;
      link.download = `virtual-tryon-${product.name}.jpg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const resetTryOn = () => {
    setModelImage(null);
    setModelPreview('');
    setResult(null);
    setJobId(null);
    setLoading(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="try-on-trigger"
      >
        👗 Virtual Try-On
      </button>
    );
  }

  return (
    <div className="virtual-tryon-modal">
      <div className="modal-overlay" onClick={() => setIsOpen(false)} />
      
      <div className="modal-content">
        <div className="modal-header">
          <h2>Virtual Try-On</h2>
          <button 
            onClick={() => setIsOpen(false)}
            className="close-btn"
          >
            ×
          </button>
        </div>

        <div className="tryon-content">
          <div className="images-section">
            <div className="image-upload">
              <h3>Your Photo</h3>
              {modelPreview ? (
                <div className="image-preview">
                  <img src={modelPreview} alt="Your photo" />
                  <button 
                    onClick={resetTryOn}
                    className="change-photo-btn"
                  >
                    Change Photo
                  </button>
                </div>
              ) : (
                <div className="upload-area">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                  />
                  <div 
                    className="upload-placeholder"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="upload-icon">📷</div>
                    <p>Click to upload your photo</p>
                    <small>JPG, PNG up to 5MB</small>
                  </div>
                </div>
              )}
            </div>

            <div className="product-image">
              <h3>Product</h3>
              <div className="image-preview">
                <img 
                  src={product?.image_url || '/images/placeholder.svg'} 
                  alt={product?.name || 'Product'} 
                />
              </div>
            </div>

            {result && (
              <div className="result-image">
                <h3>Try-On Result</h3>
                <div className="image-preview">
                  <img src={result.image_url} alt="Try-on result" />
                  <button 
                    onClick={handleDownload}
                    className="download-btn"
                  >
                    Download Result
                  </button>
                </div>
              </div>
            )}
          </div>

          <div className="settings-section">
            <h3>Try-On Settings</h3>
            
            <div className="setting-group">
              <label>Garment Type:</label>
              <select
                value={settings.garmentType}
                onChange={(e) => setSettings(prev => ({ ...prev, garmentType: e.target.value }))}
                disabled={loading}
              >
                <option value="Top">Top</option>
                <option value="Bottom">Bottom</option>
                <option value="Full body">Full body</option>
              </select>
            </div>

            <div className="setting-group">
              <label>AI Model Quality:</label>
              <select
                value={settings.modelType}
                onChange={(e) => setSettings(prev => ({ ...prev, modelType: e.target.value }))}
                disabled={loading}
              >
                <option value="SD_V1">Standard (Faster)</option>
                <option value="SD_V2">Enhanced</option>
                <option value="SD_V3">Premium</option>
                <option value="HD">HD (Slower)</option>
              </select>
            </div>

            <div className="checkbox-group">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.repaintHands}
                  onChange={(e) => setSettings(prev => ({ ...prev, repaintHands: e.target.checked }))}
                  disabled={loading}
                />
                Generate hands when covered
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  checked={settings.repaintFeet}
                  onChange={(e) => setSettings(prev => ({ ...prev, repaintFeet: e.target.checked }))}
                  disabled={loading}
                />
                Generate matching shoes
              </label>

              {(settings.garmentType === 'Top' || settings.garmentType === 'Bottom') && (
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={settings.repaintOtherGarment}
                    onChange={(e) => setSettings(prev => ({ ...prev, repaintOtherGarment: e.target.checked }))}
                    disabled={loading}
                  />
                  Generate matching outfit
                </label>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Generating your virtual try-on...</p>
              {jobId && <small>Job ID: {jobId}</small>}
            </div>
          ) : (
            <div className="action-buttons">
              <button 
                onClick={() => setIsOpen(false)}
                className="cancel-btn"
              >
                Close
              </button>
              <button 
                onClick={handleTryOn}
                disabled={!modelImage}
                className="tryon-btn"
              >
                Try It On
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default VirtualTryOn;
