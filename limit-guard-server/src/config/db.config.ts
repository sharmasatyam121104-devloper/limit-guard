import mongoose from "mongoose";

const connectDB = async()=>{
    try {
        const DB_URL = process.env.DB_URL
        const DB_NAME = process.env.DB_NAME
        if(!DB_URL){
            throw new Error("DB_URL env variable missing.")
        }
        if(!DB_NAME){
            throw new Error("DB_NAME env variable missing.")
        }

        // Use dbName option instead of string concatenation so full Atlas
        // connection strings (mongodb+srv://...?retryWrites=true&w=majority)
        // keep their query params intact.
        await mongoose.connect(DB_URL, { dbName: DB_NAME })

        console.log(`Database connected`);
    } 
    catch (error) {
        const message = error instanceof Error ? error.message : String(error)
        console.error(`Error in DB connection - ${message}`)
        process.exit(1)
    }
}


export default connectDB