import React, { useState, useRef } from "react";
import { useDispatch } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import axios from "axios";
import { FaCamera, FaUpload, FaTimes, FaCheck, FaShoppingCart, FaDownload, FaShare, FaArrowLeft, FaMagic, FaRedo } from "react-icons/fa";
import "./VisualTryOn.css";

const VisualTryOn = ({ product, isOpen, onClose }) => {
  const [selectedImage, setSelectedImage] = useState(null); // camera base64 or file
  const [processedImage, setProcessedImage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState(null); // 'camera' or 'upload'
  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('Default');
  const [notification, setNotification] = useState('');
  const [isDemo, setIsDemo] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const dispatch = useDispatch();

  // Start camera stream with better error handling
  const startCamera = async () => {
    try {
      // Check if camera is available
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setNotification('Camera not supported on this device');
        setTimeout(() => setNotification(''), 4000);
        return;
      }

      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 },
          height: { ideal: 480 },
          facingMode: 'user'
        } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setMode("camera");
        setNotification('Camera ready! Position yourself and click capture');
        setTimeout(() => setNotification(''), 3000);
      }
    } catch (err) {
      console.error('Camera error:', err);
      let errorMessage = 'Camera access failed. ';
      
      switch (err.name) {
        case 'NotAllowedError':
        case 'PermissionDeniedError':
          errorMessage += 'Please allow camera access and try again.';
          break;
        case 'NotFoundError':
        case 'DevicesNotFoundError':
          errorMessage += 'No camera found on this device.';
          break;
        case 'NotReadableError':
        case 'TrackStartError':
          errorMessage += 'Camera is being used by another application.';
          break;
        case 'OverconstrainedError':
        case 'ConstraintNotSatisfiedError':
          errorMessage += 'Camera constraints not supported.';
          break;
        default:
          errorMessage += 'Please try uploading a photo instead.';
      }
      
      setNotification(errorMessage);
      setTimeout(() => setNotification(''), 6000);
    }
  };

  // Capture image from camera
  const captureImage = () => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    
    if (!video || !canvas) {
      setNotification('Camera not ready. Please try again.');
      setTimeout(() => setNotification(''), 3000);
      return;
    }
    
    // Wait for video to be ready
    if (video.videoWidth === 0 || video.videoHeight === 0) {
      setNotification('Camera still loading. Please wait a moment.');
      setTimeout(() => setNotification(''), 3000);
      return;
    }
    
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/png");
    setSelectedImage(dataUrl);
    setMode("preview");
    
    setNotification('Photo captured successfully!');
    setTimeout(() => setNotification(''), 3000);

    // Stop camera
    const stream = video.srcObject;
    if (stream) {
      const tracks = stream.getTracks();
      tracks.forEach((track) => track.stop());
    }
  };

  // Handle file upload
  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setSelectedImage(event.target.result);
        setMode("preview");
        setNotification('Photo uploaded successfully!');
        setTimeout(() => setNotification(''), 3000);
      };
      reader.readAsDataURL(file);
    }
  };
  
  // Reset to start over
  const resetToStart = () => {
    setSelectedImage(null);
    setProcessedImage(null);
    setMode(null);
    setIsDemo(false);
    setNotification('');
    
    // Stop any active camera stream
    if (videoRef.current?.srcObject) {
      const stream = videoRef.current.srcObject;
      const tracks = stream.getTracks();
      tracks.forEach(track => track.stop());
    }
  };

  // Send data to backend
  const handleTryOn = async () => {
    console.log("Try On button clicked");
  console.log("selectedImage:", selectedImage);
  console.log("mode:", mode);
  console.log("product.image:", product?.image);
    if (!selectedImage || !mode) {
      alert("Please capture or upload an image first.");
      return;
    }

    setLoading(true);
    setProcessedImage(null);

    try {
      let payload;
      let config = {};

      if (mode === "preview" && selectedImage.startsWith('data:image')) {
        // Send Base64 as JSON (from camera capture)
        payload = {
          userImage: selectedImage,
          dressImage: product.image, // e.g. "1_men.avif"
        };
        config = { headers: { "Content-Type": "application/json" } };
      } else {
        // Send as FormData for file uploads
        payload = new FormData();
        if (selectedImage.startsWith('data:image')) {
          // Convert base64 to blob for FormData
          const response = await fetch(selectedImage);
          const blob = await response.blob();
          payload.append("userImage", blob, "captured-image.png");
        } else {
          payload.append("userImage", selectedImage);
        }
        payload.append("dressImage", product.image);
        // Don't set Content-Type for FormData - let browser set it with boundary
      }

      const res = await axios.post("/api/tryon", payload, {
        ...config,
        timeout: 5000, // 5 second timeout for demo mode
        withCredentials: false
      });

      if (res.data?.resultImageUrl) {
        setProcessedImage(res.data.resultImageUrl);
        setIsDemo(res.data.isDemo || false);
        if (res.data.isDemo) {
          setNotification('Demo mode: Showing sample result');
          setTimeout(() => setNotification(''), 3000);
        }
      } else {
        throw new Error("No result image returned from server");
      }
    } catch (err) {
      console.error("Try-on error:", err);
      console.error("Error details:", {
        message: err.message,
        response: err.response?.data,
        status: err.response?.status,
        selectedImage: selectedImage ? "Present" : "Missing",
        mode: mode,
        productImage: product?.image
      });
      
      let errorMessage = "Virtual try-on failed. ";
      if (err.response?.status === 404) {
        errorMessage += "API endpoint not found. Please check if the server is running.";
      } else if (err.response?.status === 500) {
        errorMessage += "Server error. Please try again.";
      } else if (err.code === 'ECONNREFUSED' || err.code === 'NETWORK_ERROR' || !err.response) {
        errorMessage += "Cannot connect to server. Please check if the backend is running on port 3001.";
      } else if (err.code === 'TIMEOUT' || err.code === 'ECONNABORTED') {
        errorMessage += "Request timed out. Please try again.";
      } else {
        errorMessage += err.response?.data?.error || err.message || "Please try again.";
      }
      
      setNotification(errorMessage);
      setTimeout(() => setNotification(''), 6000);
    }

    setLoading(false);
  };

  // Add to cart functionality
  const handleAddToCart = () => {
    try {
      dispatch(addToCart({ 
        product: {
          ...product,
          _id: product._id || product.id,
          selectedSize,
          selectedColor
        }, 
        quantity: 1 
      }));
      
      setNotification(`${product.name} added to cart!`);
      setTimeout(() => setNotification(''), 3000);
    } catch (error) {
      console.error('Error adding to cart:', error);
      setNotification('Failed to add to cart');
      setTimeout(() => setNotification(''), 3000);
    }
  };

  // Download result image
  const handleDownload = () => {
    if (processedImage) {
      const link = document.createElement('a');
      link.href = processedImage;
      link.download = `tryon-result-${Date.now()}.jpg`;
      link.click();
    }
  };

  // Share functionality
  const handleShare = async () => {
    if (navigator.share && processedImage) {
      try {
        await navigator.share({
          title: 'Virtual Try-On Result',
          text: `Check out how I look in this ${product.name}!`,
          url: processedImage
        });
      } catch (error) {
        // Fallback: copy to clipboard
        navigator.clipboard.writeText(processedImage);
        setNotification('Link copied to clipboard!');
        setTimeout(() => setNotification(''), 3000);
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(processedImage);
      setNotification('Link copied to clipboard!');
      setTimeout(() => setNotification(''), 3000);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="tryon-overlay">
      <div className="tryon-modal">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="tryon-close-btn"
        >
          <FaTimes />
        </button>

        {/* Notification */}
        {notification && (
          <div className="tryon-notification">
            {notification}
          </div>
        )}

        <h2 className="tryon-title">Virtual Try-On</h2>
        <p className="tryon-subtitle">Try on {product?.name}</p>

        {/* Step 1: Choose Image */}
        {!selectedImage && !processedImage && (
          <div className="tryon-step">
            <h3>Step 1: Choose Your Photo</h3>
            <div className="tryon-instructions">
              <p>📸 Take a photo or upload an existing one to try on the dress virtually</p>
            </div>
            <div className="tryon-buttons">
              <button
                onClick={startCamera}
                className="tryon-btn tryon-btn-camera"
                title="Use your device camera"
              >
                <FaCamera /> Use Camera
              </button>
              <label className="tryon-btn tryon-btn-upload" title="Upload from your device">
                <FaUpload /> Upload Photo
                <input type="file" accept="image/*" className="tryon-file-input" onChange={handleUpload} />
              </label>
            </div>
            <div className="tryon-tips">
              <h4>📋 Tips for best results:</h4>
              <ul>
                <li>Stand straight facing the camera</li>
                <li>Ensure good lighting</li>
                <li>Wear fitted clothing</li>
                <li>Keep arms slightly away from body</li>
              </ul>
            </div>
          </div>
        )}

        {/* Step 2: Camera Preview */}
        {mode === "camera" && !selectedImage && (
          <div className="tryon-step">
            <h3>Step 2: Position Yourself</h3>
            <div className="tryon-camera-guide">
              <p>Position yourself in the frame and click capture when ready</p>
            </div>
            <div className="tryon-camera-container">
              <video ref={videoRef} autoPlay playsInline className="tryon-video" />
              <canvas ref={canvasRef} className="tryon-canvas-hidden" />
              <div className="camera-overlay">
                <div className="camera-guide-frame"></div>
              </div>
            </div>
            <div className="tryon-camera-actions">
              <button
                onClick={captureImage}
                className="tryon-btn tryon-btn-capture"
              >
                <FaCheck /> Capture Photo
              </button>
              <button
                onClick={() => {
                  // Stop camera and go back
                  if (videoRef.current?.srcObject) {
                    const stream = videoRef.current.srcObject;
                    const tracks = stream.getTracks();
                    tracks.forEach(track => track.stop());
                  }
                  setMode(null);
                }}
                className="tryon-btn tryon-btn-cancel"
              >
                <FaTimes /> Cancel
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Preview Selected Image */}
        {selectedImage && !processedImage && (
          <div className="tryon-step">
            <h3>Step 3: Customize & Try On</h3>
            <div className="tryon-preview-container">
              <img
                src={selectedImage}
                alt="Selected"
                className="tryon-preview-image"
              />
            </div>
            <div className="tryon-photo-actions">
              <button
                onClick={resetToStart}
                className="tryon-btn tryon-btn-secondary"
                title="Choose a different photo"
              >
                <FaArrowLeft /> Change Photo
              </button>
            </div>
            
            <div className="tryon-options">
              <div className="tryon-option-group">
                <label>Size:</label>
                <select
                  value={selectedSize}
                  onChange={(e) => setSelectedSize(e.target.value)}
                  className="tryon-select"
                >
                  <option value="XS">XS</option>
                  <option value="S">S</option>
                  <option value="M">M</option>
                  <option value="L">L</option>
                  <option value="XL">XL</option>
                </select>
              </div>
              <div className="tryon-option-group">
                <label>Color:</label>
                <select
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="tryon-select"
                >
                  <option value="Default">Default</option>
                  <option value="Red">Red</option>
                  <option value="Blue">Blue</option>
                  <option value="Black">Black</option>
                  <option value="White">White</option>
                </select>
              </div>
            </div>

            <div className="tryon-action-buttons">
              <button
                onClick={handleTryOn}
                className="tryon-btn tryon-btn-primary"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <div className="tryon-spinner"></div> Processing...
                  </>
                ) : (
                  <>
                    <FaMagic /> Try On Dress
                  </>
                )}
              </button>
            </div>
          </div>
        )}

        {/* Step 4: Try-On Result */}
        {processedImage && (
          <div className="tryon-step">
            <h3>Your Virtual Try-On Result</h3>
            {isDemo && (
              <div className="tryon-demo-notice">
                🎭 Demo Mode: This is a sample result for demonstration
              </div>
            )}
            <div className="tryon-result-container">
              <img
                src={processedImage}
                alt="Try-on result"
                className="tryon-result-image"
              />
            </div>
            
            <div className="tryon-result-actions">
              <button
                onClick={handleAddToCart}
                className="tryon-btn tryon-btn-cart"
              >
                <FaShoppingCart /> Add to Cart ({selectedSize})
              </button>
              <button
                onClick={handleDownload}
                className="tryon-btn tryon-btn-download"
              >
                <FaDownload /> Download
              </button>
              <button
                onClick={handleShare}
                className="tryon-btn tryon-btn-share"
              >
                <FaShare /> Share
              </button>
            </div>
            
            <button
              onClick={resetToStart}
              className="tryon-btn tryon-btn-retry"
            >
              <FaRedo /> Try Another Photo
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisualTryOn;
