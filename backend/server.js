const express = require("express");
const mongoose = require("mongoose");
const multer = require("multer");
const fs = require("fs");
const csv = require("csv-parser");
const Item = require("./models/Item");
console.log("THIS IS MY SERVER FILE RUNNING");
const app = express();



// Middleware
app.use(express.json());


const cors = require("cors");
app.use(cors());
// MongoDB Connection
mongoose.connect("mongodb+srv://shravanshetty1210_db_user:inventory26@cluster0.phn5db0.mongodb.net/Inventory_management")
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.log(err));

// Multer setup
const upload = multer({ dest: "uploads/" });

// Test route
app.get("/", (req, res) => {
  res.send("Server is running");
});

console.log("Upload route registered");

app.post("/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }

  const results = [];

  fs.createReadStream(req.file.path)
    .pipe(csv())
    .on("data", (data) => {
      results.push({
        name: data.name,
        quantity: Number(data.quantity),
        price: Number(data.price),
        category: data.category,
      });
    })
    .on("end", async () => {
      try {
        for (const item of results) {
  await Item.updateOne(
    { name: item.name },   // match
    { $set: item },        // update
    { upsert: true }       // insert if not exists
  );
}
        // ✅ Delete uploaded file after processing
        fs.unlinkSync(req.file.path);

        res.json({ message: "Data uploaded successfully" });
      } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Database error" });
      }
    });
});

app.get("/low-stock", async (req, res) => {
  try {
    const items = await Item.find({ quantity: { $lt: 10 } });
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Error fetching low stock items" });
  }
});


app.get("/total-value", async (req, res) => {
  try {
    const items = await Item.find();

    let total = 0;
    items.forEach(item => {
      total += item.quantity * item.price;
    });

    res.json({ total });
  } catch (err) {
    res.status(500).json({ error: "Error calculating total value" });
  }
});

app.get("/category-distribution", async (req, res) => {
  try {
    const data = await Item.aggregate([
      {
        $group: {
          _id: "$category",
          totalQuantity: { $sum: "$quantity" }
        }
      }
    ]);

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Error fetching category distribution" });
  }
});

app.get("/search", async (req, res) => {
  try {
    const query = req.query.q;

    const items = await Item.find({
      name: { $regex: query, $options: "i" } // case-insensitive search
    });

    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Search failed" });
  }
});



app.get("/value-per-item", async (req, res) => {
  try {
    const items = await Item.find();

    const data = items.map(item => ({
      name: item.name,
      value: item.quantity * item.price
    }));

    res.json(data);
  } catch (err) {
    res.status(500).json({ error: "Error calculating values" });
  }
});




app.get("/top-items", async (req, res) => {
  try {
    const items = await Item.find().sort({ price: -1 }).limit(5);
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: "Error fetching top items" });
  }
});

app.get("/low-stock-count", async (req, res) => {
  try {
    const count = await Item.countDocuments({ quantity: { $lt: 10 } });
    res.json({ count });
  } catch (err) {
    res.status(500).json({ error: "Error counting low stock" });
  }
});
app.listen(5001, () => {
  console.log("Server running on port 5001");
});
