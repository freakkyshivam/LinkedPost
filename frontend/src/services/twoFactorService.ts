 
import api from "./api";
 

const API_BASE = import.meta.env.VITE_API_BASE_URL || "http://localhost:3000";

export const twoFactorService = {

    async twoFactorSetupPage(){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/setup`,{},{withCredentials : true});  
        return data;
    },

    async verifyTwoFactor (token : string){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/setup/verify`,{
            token
        },{withCredentials : true})
        return data;
    },

    async verifyTwoFactorLogin (type : string, token : string){
        const {data} = await api.post(`${API_BASE}/api/v2/auth/2fa/login/verify`,{type, token},{withCredentials : true});
        console.log(data);
        
        return data;
    }
}