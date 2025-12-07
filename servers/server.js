const express = require("express");
const cors = require("cors");
const medicineRoutes = require("./routes/medicineRoutes");
const billRoutes = require("./routes/billRoutes");
const authRoutes = require("./routes/authRoutes");


const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/medicine", medicineRoutes);


app.use("/api/bill", billRoutes);
app.use("/api/auth", authRoutes);



app.listen(5000, () => console.log("Server running on port 5000"));
