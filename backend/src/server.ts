import app from "./app.js";
 import 'dotenv/config'
import { env } from "./config/env.js";
import logger from "./shared/logger/logger.js";
const PORT = env.PORT ?? 3000;


app.listen(PORT, ()=>{
    logger.info({ module: "core", component: "server", port: PORT }, `Server listening at http://localhost:${PORT}`);
    
})