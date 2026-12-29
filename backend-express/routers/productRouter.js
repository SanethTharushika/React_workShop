import express from 'express';
import { validate } from '../middlewares/validate.js';
import { productInventorySchema } from '../validation/productSchemas.js'; 
import { createProduct } from '../controllers/productController.js';
import { getAllProducts } from '../controllers/productController.js';
import { deleteProduct } from '../controllers/productController.js';
import { updateProduct } from '../controllers/productController.js';
import { getProductById } from '../controllers/productController.js';
import { searchProducts } from '../controllers/productController.js';


const productRouter = express.Router();

productRouter.post("/", validate(productInventorySchema), createProduct);

productRouter.get("/", getAllProducts);

productRouter.get("/search/:query", searchProducts);

productRouter.get("/:productId", getProductById);

productRouter.delete("/:productId", deleteProduct);

productRouter.put("/:productId", updateProduct);

export default productRouter;
