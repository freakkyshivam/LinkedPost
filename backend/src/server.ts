import app from "./app.js";
 import 'dotenv/config'
import { env } from "./config/env.js";
const PORT = env.PORT ?? 3000;


app.listen(PORT, ()=>{
    console.log(`Server listen at http://localhost:${PORT}`);
    
})