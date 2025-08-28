import mongoose from "mongoose";

mongoose.set("strictQuery", true);

const connectDB = async () => {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI no está definido en .env");

  try {
    await mongoose.connect(uri); // Mongoose 6/7: no requiere opciones extra
    const { host, port, name } = mongoose.connection;
    console.log(`MongoDB conectado: ${host}:${port}/${name}`);
  } catch (error) {
    console.error("Error de conexión a MongoDB:", error.message);
    throw error;
  }
};

// Cierre ordenado
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  console.log("Conexión MongoDB cerrada por SIGINT");
  process.exit(0);
});

export default connectDB;