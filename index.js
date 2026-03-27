require("dotenv").config();
const express = require("express");

const chatRoutes = require("./routes/chat.routes");
const resumeRoutes = require("./routes/resume.routes");

const { swaggerUi, swaggerSpec } = require("./utils/swagger");

const app = express();

app.use(express.json());

app.use("/api/chat", chatRoutes);
app.use("/api/resume", resumeRoutes);

// Swagger docs
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
  res.send("AI Resume Bot Running");
});

app.listen(3000, () => {
  console.log("Server running on port 3000");
  console.log("Swagger Docs: http://localhost:3000/api-docs");
});