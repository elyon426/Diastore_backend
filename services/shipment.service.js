import {sql} from "../db.js";

export const addShipment = async ({full_name,country,state,address,postal_code,phone})=> {
   try{
    const res = await sql `
      INSERT INTO shipping_address 
      (full_name,country,state,address,postal_code,phone)
      VALUES (${full_name},${country},${state},${address},${postal_code},${phone})
      RETURNING*;
    `;
    return res[0];

   }
   catch(error){
    console.log("The error is :",error);
    throw error;
   }

}