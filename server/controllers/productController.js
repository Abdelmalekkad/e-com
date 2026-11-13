import Product from '../models/Product.js';

/**
 * @desc   Get all products from MongoDB
 * @route  GET /api/products
 * @access Public
 */
export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve products from database',
    });
  }
};

/**
 * @desc   Get a single product by legacyId (e.g. auto-01)
 * @route  GET /api/products/:id
 * @access Public
 */
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findOne({ legacyId: id });

    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with ID '${id}'`,
      });
    }

    res.status(200).json({
      success: true,
      data: product,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve product from database',
    });
  }
};

/**
 * @desc   Create a new product
 * @route  POST /api/products
 * @access Public (Temporarily unprotected - will require JWT in Step 5)
 */
export const createProduct = async (req, res) => {
  try {
    const { legacyId, name, category, price, highlight, description, image, stock } = req.body;

    // 1. Basic validation for required fields
    if (!legacyId || !name || !category || price === undefined || !description || !image) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields: legacyId, name, category, price, description, image',
      });
    }

    // 2. Validate price and stock constraints
    if (Number(price) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a positive number',
      });
    }

    if (stock !== undefined && Number(stock) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock cannot be a negative number',
      });
    }

    // 3. Check for duplicate legacyId before creating
    const existingProduct = await Product.findOne({ legacyId });
    if (existingProduct) {
      return res.status(409).json({
        success: false,
        message: `Product with ID '${legacyId}' already exists`,
      });
    }

    // 4. Create and save new product
    const product = await Product.create({
      legacyId,
      name,
      category,
      price: Number(price),
      highlight: highlight || '',
      description,
      image,
      stock: stock !== undefined ? Number(stock) : 0,
    });

    res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    // Handle duplicate key error if caught by MongoDB unique index
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: `Product with ID '${req.body.legacyId}' already exists`,
      });
    }

    // Handle Mongoose schema validation errors (e.g. invalid category)
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to create product',
    });
  }
};

/**
 * @desc   Update a product by legacyId
 * @route  PUT /api/products/:id
 * @access Public (Temporarily unprotected - will require JWT in Step 5)
 */
export const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // 1. Check if product exists
    const product = await Product.findOne({ legacyId: id });
    if (!product) {
      return res.status(404).json({
        success: false,
        message: `Product not found with ID '${id}'`,
      });
    }

    // 2. Validate price and stock constraints if provided in update payload
    if (req.body.price !== undefined && Number(req.body.price) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Price must be a positive number',
      });
    }

    if (req.body.stock !== undefined && Number(req.body.stock) < 0) {
      return res.status(400).json({
        success: false,
        message: 'Stock cannot be a negative number',
      });
    }

    // 3. If updating legacyId, prevent duplicate collision
    if (req.body.legacyId && req.body.legacyId !== id) {
      const collision = await Product.findOne({ legacyId: req.body.legacyId });
      if (collision) {
        return res.status(409).json({
          success: false,
          message: `Product with ID '${req.body.legacyId}' already exists`,
        });
      }
    }

    // 4. Perform update and run schema validators
    const updatedProduct = await Product.findOneAndUpdate(
      { legacyId: id },
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: updatedProduct,
    });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((val) => val.message);
      return res.status(400).json({
        success: false,
        message: messages.join(', '),
      });
    }

    res.status(500).json({
      success: false,
      message: 'Failed to update product',
    });
  }
};

/**
 * @desc   Delete a product by legacyId
 * @route  DELETE /api/products/:id
 * @access Public (Temporarily unprotected - will require JWT in Step 5)
 */
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedProduct = await Product.findOneAndDelete({ legacyId: id });

    if (!deletedProduct) {
      return res.status(404).json({
        success: false,
        message: `Product not found with ID '${id}'`,
      });
    }

    res.status(200).json({
      success: true,
      message: `Product '${id}' deleted successfully`,
      data: deletedProduct,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Failed to delete product',
    });
  }
};

