import app from "./server.js";
import connectDB from "./database.js";

const start = async () => {
  try {
    await connectDB(); // Conecta a Mongo primero
    const port = app.get("port");
    app.listen(port, () => {
      console.log(`API lista en http://localhost:${port}`);
    });
  } catch (err) {
    console.error("No se pudo iniciar la app:", err?.message || err);
    process.exit(1);
  }
};

start();
