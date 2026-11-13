import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    legacyId: {
      type: String,
      required: [true, 'Product legacy ID is required'],
      unique: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Product category is required'],
      trim: true,
      enum: {
        values: ['Sécurité', 'Intérieur', 'Électronique', 'Éclairage', 'Nettoyage'],
        message: '{VALUE} is not a valid category',
      },
    },
    price: {
      type: Number,
      required: [true, 'Product price is required'],
      min: [0, 'Price must be a positive number'],
    },
    highlight: {
      type: String,
      trim: true,
      default: '',
    },
    description: {
      type: String,
      required: [true, 'Product description is required'],
      trim: true,
    },
    image: {
      type: String,
      required: [true, 'Product image path is required'],
      trim: true,
    },
    stock: {
      type: Number,
      required: [true, 'Product stock is required'],
      min: [0, 'Stock cannot be negative'],
      default: 0,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (doc, ret) => {
        // Expose 'id' as legacyId so existing frontend components and Redux cart continue to work seamlessly
        ret.id = ret.legacyId;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform: (doc, ret) => {
        ret.id = ret.legacyId;
        return ret;
      },
    },
  }
);

const Product = mongoose.model('Product', productSchema);

export default Product;

