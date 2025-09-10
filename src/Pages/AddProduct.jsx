import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './AddProduct.css';

const AddProduct = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    stock: '',
    brand: '',
    specifications: '',
    shippingInfo: '',
    returnPolicy: '',
    status: 'draft'
  });
  const [errors, setErrors] = useState({});

  const categories = [
    'Electronics',
    'Fashion',
    'Home & Kitchen',
    'Sports',
    'Books',
    'Beauty',
    'Toys',
    'Automotive',
    'Health',
    'Garden'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }

    // Real-time validation
    if (name === 'name' && value) {
      if (value.length < 3 || value.length > 100) {
        setErrors(prev => ({
          ...prev,
          name: 'Product name must be between 3 and 100 characters'
        }));
      } else if (!/^[a-zA-Z0-9\s\-_]+$/.test(value)) {
        setErrors(prev => ({
          ...prev,
          name: 'Product name can only contain letters, numbers, spaces, hyphens and underscores'
        }));
      }
    }

    if (name === 'description' && value) {
      if (value.length < 10 || value.length > 2000) {
        setErrors(prev => ({
          ...prev,
          description: 'Description must be between 10 and 2000 characters'
        }));
      }
    }

    if (name === 'price' && value) {
      const price = parseFloat(value);
      if (isNaN(price) || price <= 0) {
        setErrors(prev => ({
          ...prev,
          price: 'Price must be a positive number'
        }));
      } else if (price > 1000000) {
        setErrors(prev => ({
          ...prev,
          price: 'Price cannot exceed 1,000,000'
        }));
      }
    }

    if (name === 'stock' && value) {
      const stock = parseInt(value);
      if (isNaN(stock) || stock < 0) {
        setErrors(prev => ({
          ...prev,
          stock: 'Stock must be a positive number'
        }));
      } else if (stock > 10000) {
        setErrors(prev => ({
          ...prev,
          stock: 'Stock cannot exceed 10,000'
        }));
      }
    }

    if (name === 'brand' && value) {
      if (value.length < 2 || value.length > 50) {
        setErrors(prev => ({
          ...prev,
          brand: 'Brand name must be between 2 and 50 characters'
        }));
      }
    }

    if (name === 'specifications' && value) {
      if (value.length > 1000) {
        setErrors(prev => ({
          ...prev,
          specifications: 'Specifications cannot exceed 1000 characters'
        }));
      }
    }

    if (name === 'shippingInfo' && value) {
      if (value.length > 500) {
        setErrors(prev => ({
          ...prev,
          shippingInfo: 'Shipping information cannot exceed 500 characters'
        }));
      }
    }

    if (name === 'returnPolicy' && value) {
      if (value.length > 500) {
        setErrors(prev => ({
          ...prev,
          returnPolicy: 'Return policy cannot exceed 500 characters'
        }));
      }
    }
  };

  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files);
    const newErrors = {};
    const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    const maxSize = 5 * 1024 * 1024; // 5MB

    // Validate each file
    files.forEach((file, index) => {
      if (!validTypes.includes(file.type)) {
        newErrors[`image${index}`] = 'Invalid file type. Only JPEG, PNG, GIF and WebP images are allowed';
      }
      if (file.size > maxSize) {
        newErrors[`image${index}`] = 'File size too large. Maximum size is 5MB';
      }
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(prev => ({ ...prev, ...newErrors }));
      return;
    }

    const newImages = files.map(file => ({
      file,
      preview: URL.createObjectURL(file)
    }));

    if (images.length + newImages.length > 10) {
      setErrors(prev => ({
        ...prev,
        images: 'Maximum 10 images allowed'
      }));
      return;
    }

    setImages(prev => [...prev, ...newImages]);
  };

  const removeImage = (index) => {
    setImages(prev => {
      const newImages = [...prev];
      URL.revokeObjectURL(newImages[index].preview);
      newImages.splice(index, 1);
      return newImages;
    });
  };

  const validateForm = () => {
    const newErrors = {};
    
    // Name validation
    if (!formData.name.trim()) {
        newErrors.name = 'Product name is required';
    } else if (formData.name.length < 3 || formData.name.length > 100) {
        newErrors.name = 'Product name must be between 3 and 100 characters';
    } else if (!/^[a-zA-Z0-9\s\-_]+$/.test(formData.name)) {
        newErrors.name = 'Product name can only contain letters, numbers, spaces, hyphens and underscores';
    }

    // Description validation
    if (!formData.description.trim()) {
        newErrors.description = 'Description is required';
    } else if (formData.description.length < 10 || formData.description.length > 2000) {
        newErrors.description = 'Description must be between 10 and 2000 characters';
    }

    // Price validation
    if (!formData.price) {
        newErrors.price = 'Price is required';
    } else {
        const price = parseFloat(formData.price);
        if (isNaN(price) || price <= 0) {
            newErrors.price = 'Price must be a positive number';
        } else if (price > 1000000) {
            newErrors.price = 'Price cannot exceed 1,000,000';
        }
    }

    // Category validation
    if (!formData.category) {
        newErrors.category = 'Category is required';
    } else if (!['mens', 'womens', 'kids'].includes(formData.category)) {
        newErrors.category = 'Please select a valid category';
    }

    // Stock validation
    if (!formData.stock) {
        newErrors.stock = 'Stock quantity is required';
    } else {
        const stock = parseInt(formData.stock);
        if (isNaN(stock) || stock < 0) {
            newErrors.stock = 'Stock must be a positive number';
        } else if (stock > 10000) {
            newErrors.stock = 'Stock cannot exceed 10,000';
        }
    }

    // Brand validation
    if (formData.brand && (formData.brand.length < 2 || formData.brand.length > 50)) {
        newErrors.brand = 'Brand name must be between 2 and 50 characters';
    }

    // Specifications validation
    if (formData.specifications && formData.specifications.length > 1000) {
        newErrors.specifications = 'Specifications cannot exceed 1000 characters';
    }

    // Shipping info validation
    if (formData.shippingInfo && formData.shippingInfo.length > 500) {
        newErrors.shippingInfo = 'Shipping information cannot exceed 500 characters';
    }

    // Return policy validation
    if (formData.returnPolicy && formData.returnPolicy.length > 500) {
        newErrors.returnPolicy = 'Return policy cannot exceed 500 characters';
    }

    // Image validation
    if (images.length === 0) {
        newErrors.images = 'At least one product image is required';
    } else if (images.length > 10) {
        newErrors.images = 'Maximum 10 images allowed';
    } else {
        // Validate each image
        images.forEach((image, index) => {
            const file = image.file;
            const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
            const maxSize = 5 * 1024 * 1024; // 5MB

            if (!validTypes.includes(file.type)) {
                newErrors[`image${index}`] = 'Invalid file type. Only JPEG, PNG, GIF and WebP images are allowed';
            }
            if (file.size > maxSize) {
                newErrors[`image${index}`] = 'File size too large. Maximum size is 5MB';
            }
        });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    try {
      // Create FormData object for multipart/form-data
      const productData = new FormData();
      
      // Append all form fields
      Object.keys(formData).forEach(key => {
        productData.append(key, formData[key]);
      });
      
      // Append images
      images.forEach((image, index) => {
        productData.append(`image${index}`, image.file);
      });

      // TODO: Replace with actual API call
      // const response = await axios.post('/api/products', productData);
      console.log('Product data to be sent:', {
        ...formData,
        images: images.map(img => img.file.name)
      });

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      navigate('/seller/products');
    } catch (error) {
      console.error('Error adding product:', error);
      setErrors(prev => ({
        ...prev,
        submit: 'Failed to add product. Please try again.'
      }));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="add-product">
      <div className="form-header">
        <h1>Add New Product</h1>
        <button 
          className="cancel-btn"
          onClick={() => navigate('/seller/products')}
        >
          Cancel
        </button>
      </div>

      <form onSubmit={handleSubmit} className="product-form">
        <div className="form-grid">
          {/* Basic Information */}
          <div className="form-section">
            <h2>Basic Information</h2>
            
            <div className="form-group">
              <label htmlFor="name">Product Name *</label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter product name"
                className={errors.name ? 'error' : ''}
              />
              {errors.name && <span className="error-message">{errors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter product description"
                rows="4"
                className={errors.description ? 'error' : ''}
              />
              {errors.description && <span className="error-message">{errors.description}</span>}
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="price">Price ($) *</label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="0.00"
                  step="0.01"
                  min="0"
                  className={errors.price ? 'error' : ''}
                />
                {errors.price && <span className="error-message">{errors.price}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="stock">Stock Quantity *</label>
                <input
                  type="number"
                  id="stock"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  placeholder="0"
                  min="0"
                  className={errors.stock ? 'error' : ''}
                />
                {errors.stock && <span className="error-message">{errors.stock}</span>}
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="category">Category *</label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={errors.category ? 'error' : ''}
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && <span className="error-message">{errors.category}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="brand">Brand</label>
                <input
                  type="text"
                  id="brand"
                  name="brand"
                  value={formData.brand}
                  onChange={handleChange}
                  placeholder="Enter brand name"
                />
              </div>
            </div>
          </div>

          {/* Images Section */}
          <div className="form-section">
            <h2>Product Images</h2>
            <div className="image-upload-section">
              <div className="image-upload-area">
                <input
                  type="file"
                  id="images"
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="image-input"
                />
                <label htmlFor="images" className="upload-label">
                  <i className="fas fa-cloud-upload-alt"></i>
                  <span>Click to upload images</span>
                  <small>or drag and drop</small>
                </label>
              </div>
              {errors.images && <span className="error-message">{errors.images}</span>}
              
              <div className="image-preview-grid">
                {images.map((image, index) => (
                  <div key={index} className="image-preview">
                    <img src={image.preview} alt={`Preview ${index + 1}`} />
                    <button
                      type="button"
                      className="remove-image"
                      onClick={() => removeImage(index)}
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Additional Information */}
          <div className="form-section">
            <h2>Additional Information</h2>
            
            <div className="form-group">
              <label htmlFor="specifications">Specifications</label>
              <textarea
                id="specifications"
                name="specifications"
                value={formData.specifications}
                onChange={handleChange}
                placeholder="Enter product specifications"
                rows="4"
              />
            </div>

            <div className="form-group">
              <label htmlFor="shippingInfo">Shipping Information</label>
              <textarea
                id="shippingInfo"
                name="shippingInfo"
                value={formData.shippingInfo}
                onChange={handleChange}
                placeholder="Enter shipping details"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label htmlFor="returnPolicy">Return Policy</label>
              <textarea
                id="returnPolicy"
                name="returnPolicy"
                value={formData.returnPolicy}
                onChange={handleChange}
                placeholder="Enter return policy details"
                rows="3"
              />
            </div>

            <div className="form-group">
              <label htmlFor="status">Product Status</label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="draft">Draft</option>
                <option value="active">Active</option>
              </select>
            </div>
          </div>
        </div>

        {errors.submit && (
          <div className="submit-error">
            {errors.submit}
          </div>
        )}

        <div className="form-actions">
          <button
            type="button"
            className="cancel-btn"
            onClick={() => navigate('/seller/products')}
          >
            Cancel
          </button>
          <button
            type="submit"
            className="submit-btn"
            disabled={loading}
          >
            {loading ? (
              <>
                <i className="fas fa-spinner fa-spin"></i>
                Adding Product...
              </>
            ) : (
              'Add Product'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddProduct; 