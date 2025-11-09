// Simple Express + Mongoose backend scaffold for AmzigStore-DE
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
require('dotenv').config();
const app = express();
app.use(cors());
app.use(bodyParser.json());

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/amzigstore';
const PORT = process.env.PORT || 5000;

mongoose.connect(MONGODB_URI, {useNewUrlParser:true, useUnifiedTopology:true})
  .then(()=> console.log('MongoDB connected'))
  .catch(err=> console.error('MongoDB connection error:', err));

// Models
const productSchema = new mongoose.Schema({
  sku:String, name:String, description:String, price:Number, currency:{type:String, default:'DZD'},
  images:[String], stock:{type:Number, default:0}, categories:[String], createdAt:Date, updatedAt:Date
});
const orderSchema = new mongoose.Schema({
  orderId:String, customer:Object, items:Array, total:Number, status:{type:String, default:'new'}, createdAt:Date, updatedAt:Date
});
const Product = mongoose.model('Product', productSchema);
const Order = mongoose.model('Order', orderSchema);

// Seed a sample product if none exists
app.get('/api/seed', async (req, res)=>{
  const count = await Product.countDocuments();
  if(count === 0){
    const p = new Product({
      sku:'SKU-001', name:'كريم تجميلي طبيعي', description:'كريم ترطيب وتنعيم اليدين والوجه، طبيعي 100% ومناسب لكل أنواع البشرة.',
      price:1500, images:['https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=1000&q=80'], stock:50, categories:['تجميل'], createdAt:new Date(), updatedAt:new Date()
    });
    await p.save();
    return res.json({seeded: true, product: p});
  }
  res.json({seeded:false, count});
});

app.get('/api/products', async (req, res)=>{
  const products = await Product.find();
  res.json(products);
});

app.post('/api/orders', async (req, res)=>{
  const {customer, items, total} = req.body;
  const order = new Order({
    orderId: 'ODR-' + Math.floor(Math.random()*900000+100000),
    customer, items, total, status:'new', createdAt:new Date(), updatedAt:new Date()
  });
  await order.save();
  res.json({ok:true, order});
});

// Simple webhook endpoint for bot (placeholder)
app.post('/api/bot/webhook', (req, res)=>{
  // Twilio will POST here - implement parsing & response logic when integrating Twilio
  console.log('bot webhook received:', req.body);
  res.sendStatus(200);
});

app.listen(PORT, ()=> console.log('Server running on port', PORT));
